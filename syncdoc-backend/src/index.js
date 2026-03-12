import express from 'express';
import cors from 'cors';
import http from 'http';
import { Server } from 'socket.io';
import dotenv from 'dotenv';
import { connectDB } from './utils/db';
import authRoutes from './routes/auth';
import documentRoutes from './routes/documents';

dotenv.config();

// Connect to MongoDB
connectDB();

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: process.env.SOCKET_CORS_ORIGIN || "http://localhost:3000",
    methods: ["GET", "POST"],
    credentials: true
  }
});

const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors({
  origin: process.env.CORS_ORIGIN || "http://localhost:3000",
  credentials: true
}));
app.use(express.json());

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/documents', documentRoutes);

// Socket.IO connection handling
io.on('connection', (socket) => {
  console.log('User connected:', socket.id);

  // Join document room
  socket.on('join-document', async (data) => {
    const { documentId, userId, userName } = data;
    
    socket.join(documentId);
    
    // Notify others in the room about new user
    socket.to(documentId).emit('user-joined', {
      userId,
      userName,
      timestamp: new Date()
    });

    // Send current presence list
    const room = io.sockets.adapter.rooms.get(documentId);
    const usersInRoom = room ? Array.from(room) : [];
    
    socket.emit('presence-update', {
      documentId,
      users: usersInRoom.map(id => {
        const userSocket = io.sockets.sockets.get(id);
        return userSocket?.data?.user || { id, name: 'Unknown' };
      })
    });
  });

  // Leave document room
  socket.on('leave-document', (data) => {
    const { documentId } = data;
    socket.leave(documentId);
    
    socket.to(documentId).emit('user-left', {
      userId: socket.id,
      timestamp: new Date()
    });
  });

  // Document updates
  socket.on('document-update', async (data) => {
    const { documentId, content, version, userId, userName } = data;

    try {
      // Update document in database
      const Document = (await import('./models/Document.js')).default;
      const document = await Document.findByIdAndUpdate(
        documentId,
        { content, updatedAt: new Date() },
        { new: true }
      );

      if (document) {
        // Broadcast to all other users in the room
        socket.to(documentId).emit('document-updated', {
          documentId,
          content,
          version,
          userId,
          userName,
          timestamp: new Date()
        });
      }
    } catch (error) {
      console.error('Document update error:', error);
      socket.emit('document-update-error', { error: 'Failed to update document' });
    }
  });

  // Cursor position updates
  socket.on('cursor-update', (data) => {
    const { documentId, userId, userName, position } = data;
    
    // Broadcast cursor position to others in the room
    socket.to(documentId).emit('cursor-updated', {
      documentId,
      userId,
      userName,
      position,
      timestamp: new Date()
    });
  });

  // Chat messages
  socket.on('send-message', async (data) => {
    const { documentId, userId, message, fileUrl, fileType } = data;

    try {
      // Save message to database
      const ChatMessage = (await import('./models/ChatMessage.js')).default;
      const chatMessage = new ChatMessage({
        documentId,
        userId,
        message,
        fileUrl,
        fileType
      });

      await chatMessage.save();

      // Broadcast to all users in the room
      io.to(documentId).emit('message-received', {
        ...chatMessage._doc,
        timestamp: chatMessage.createdAt
      });
    } catch (error) {
      console.error('Chat message error:', error);
      socket.emit('message-error', { error: 'Failed to send message' });
    }
  });

  socket.on('disconnect', () => {
    console.log('User disconnected:', socket.id);
  });
});

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Start server
server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
  console.log(`Socket.IO server running on port ${PORT}`);
});

export default server;