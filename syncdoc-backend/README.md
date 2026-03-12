# SyncDoc Backend

Real-time collaborative document workspace backend API built with Node.js, Express, MongoDB, and Socket.IO.

## Features

- **Authentication & RBAC**: JWT-based authentication with role-based access control
- **Real-time Collaboration**: WebSocket-based real-time document editing
- **Document Management**: Create, edit, delete, and share documents
- **Chat System**: Real-time chat with file sharing capabilities
- **Presence Tracking**: See who's currently viewing/editing documents
- **Cursor Tracking**: Live cursor positions for collaborative editing

## Tech Stack

- **Backend**: Node.js, Express
- **Database**: MongoDB with Mongoose ODM
- **Real-time**: Socket.IO
- **Authentication**: JWT, bcryptjs
- **Validation**: Express middleware

## Installation

1. Clone the repository
2. Install dependencies:
   ```bash
   npm install
   ```
3. Set up environment variables (copy `.env.example` to `.env` and update values)
4. Start the server:
   ```bash
   npm run dev
   ```

## API Endpoints

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `GET /api/auth/me` - Get current user

### Documents
- `GET /api/documents` - Get all documents for user
- `POST /api/documents` - Create new document
- `GET /api/documents/:id` - Get document by ID
- `PUT /api/documents/:id` - Update document
- `DELETE /api/documents/:id` - Delete document

### Document Permissions
- `POST /api/documents/:id/share` - Share document with user
- `GET /api/documents/:id/permissions` - Get document permissions
- `PUT /api/documents/:id/permissions/:userId` - Update user permission
- `DELETE /api/documents/:id/permissions/:userId` - Remove user from document

## Database Schema

### Users
- `email` (unique)
- `passwordHash`
- `name`
- `createdAt`, `updatedAt`

### Documents
- `title`
- `content`
- `ownerId` (reference to User)
- `createdAt`, `updatedAt`

### DocumentPermissions
- `documentId` (reference to Document)
- `userId` (reference to User)
- `role` (owner, editor, viewer)
- `createdAt`

### ChatMessages
- `documentId` (reference to Document)
- `userId` (reference to User)
- `message`
- `fileUrl`, `fileType`
- `createdAt`

## Socket Events

### Client to Server
- `join-document` - Join a document room
- `leave-document` - Leave a document room
- `document-update` - Send document changes
- `cursor-update` - Send cursor position
- `send-message` - Send chat message

### Server to Client
- `user-joined` - Notify when user joins
- `user-left` - Notify when user leaves
- `document-updated` - Broadcast document changes
- `cursor-updated` - Broadcast cursor positions
- `message-received` - Broadcast chat messages

## Security

- JWT tokens for authentication
- Role-based access control (RBAC)
- 403 Forbidden errors for unauthorized access
- Password hashing with bcrypt

## Development

- **Development Server**: `npm run dev` (with nodemon)
- **Build**: `npm run build` (TypeScript compilation)
- **Start**: `npm start` (production)

## Environment Variables

```env
NODE_ENV=development
PORT=5000
DATABASE_URL=mongodb://localhost:27017/syncdoc
JWT_SECRET=your-super-secret-jwt-key
JWT_EXPIRES_IN=7d
CORS_ORIGIN=http://localhost:3000
SOCKET_CORS_ORIGIN=http://localhost:3000
```

## License

MIT License