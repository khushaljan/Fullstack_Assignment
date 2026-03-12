# SyncDoc - AI-Powered Collaborative Workspace

A real-time, collaborative document workspace built with modern technologies. Think of it as a simplified Notion or Google Docs with AI integration, real-time collaboration, and robust security.

## 🎯 Project Overview

SyncDoc is a full-stack application that allows multiple users to collaborate on documents in real-time. It features:

- **Real-time Collaboration**: Multiple users can edit documents simultaneously
- **Role-Based Access Control (RBAC)**: Owner, Editor, and Viewer permissions
- **Live Presence & Cursors**: See who's online and where they're editing
- **Real-time Chat**: Communicate with team members
- **AI Integration**: Google Gemini API for document insights
- **File Sharing**: Upload and share files in chat
- **Responsive Design**: Works on desktop and tablet

## 🏗️ Technical Architecture

### Backend (Node.js)
- **Framework**: Express.js
- **Database**: MongoDB with Mongoose ODM
- **Real-time**: Socket.IO for WebSocket communication
- **Authentication**: JWT with bcrypt password hashing
- **Validation**: Express middleware for input validation
- **Security**: Role-based access control with 403 error handling

### Frontend (Next.js)
- **Framework**: Next.js 14 with App Router
- **UI**: React with Tailwind CSS
- **State Management**: React Context API
- **Real-time**: Socket.IO client
- **Rich Text Editor**: React Quill
- **Icons**: Heroicons

## 🚀 Features Implemented

### ✅ Core Features
- [x] User Authentication (Register/Login)
- [x] Dashboard with Document Management
- [x] Real-time Collaborative Editor
- [x] Role-Based Access Control (Owner/Editor/Viewer)
- [x] Document Sharing System
- [x] Real-time Chat with Message History
- [x] Live Presence Indicators
- [x] MongoDB Database Schema
- [x] Socket.IO Real-time Communication
- [x] Responsive UI Design

### 🔄 Partially Implemented
- [ ] Google Gemini AI Integration (API endpoints ready)
- [ ] File Upload & Cloud Storage (structure ready)
- [ ] Conflict Resolution for Simultaneous Edits
- [ ] Cursor Position Tracking
- [ ] Advanced Document Permissions

### 📋 Project Structure

```
SyncDoc/
├── syncdoc-backend/          # Backend API
│   ├── src/
│   │   ├── models/          # MongoDB models
│   │   ├── routes/          # API endpoints
│   │   ├── middleware/      # Authentication & validation
│   │   ├── utils/           # Database & utilities
│   │   └── types/           # TypeScript type definitions
│   ├── package.json
│   └── README.md
├── syncdoc-frontend/        # Frontend application
│   ├── src/
│   │   ├── app/            # Next.js pages
│   │   ├── context/        # React Context providers
│   │   └── components/     # Reusable components
│   ├── package.json
│   └── README.md
└── README.md               # This file
```

## 🛠️ Installation & Setup

### Prerequisites
- Node.js (v18 or higher)
- MongoDB (local or cloud)
- npm or yarn

### Backend Setup
```bash
cd syncdoc-backend

# Install dependencies
npm install

# Set up environment variables
cp .env.example .env

# Update .env with your configuration:
# DATABASE_URL=mongodb://localhost:27017/syncdoc
# JWT_SECRET=your-super-secret-jwt-key
# JWT_EXPIRES_IN=7d

# Start development server
npm run dev
```

### Frontend Setup
```bash
cd syncdoc-frontend

# Install dependencies
npm install

# Set up environment variables
echo "NEXT_PUBLIC_API_URL=http://localhost:5000" > .env.local

# Start development server
npm run dev
```

### Database Setup
1. Install MongoDB locally or use MongoDB Atlas
2. Update `DATABASE_URL` in `.env` file
3. The application will automatically create collections on first run

## 🔧 API Endpoints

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

## 🔐 Security Features

- **JWT Authentication**: Secure token-based authentication
- **Password Hashing**: bcrypt with salt rounds
- **Role-Based Access Control**: Strict permission checking
- **403 Forbidden Errors**: Proper error handling for unauthorized access
- **Input Validation**: Server-side validation for all inputs
- **CORS Protection**: Configurable CORS settings

## 🎨 UI/UX Features

- **Modern Design**: Clean, professional interface
- **Responsive Layout**: Works on desktop and tablet
- **Real-time Updates**: Instant updates without page refresh
- **Optimistic Updates**: UI reflects changes immediately
- **Loading States**: Proper loading indicators
- **Error Handling**: User-friendly error messages

## 🔄 Real-time Features

- **Live Document Editing**: Multiple users can edit simultaneously
- **Presence Indicators**: See who's currently online
- **Real-time Chat**: Instant messaging with message history
- **Cursor Tracking**: Live cursor positions (structure ready)
- **Document Updates**: Instant synchronization across clients

## 🤖 AI Integration (Ready for Implementation)

The backend includes structure for Google Gemini API integration:
- API endpoints ready for AI insights
- Document content analysis
- Grammar and tone correction
- Document summarization
- Streaming token-by-token responses

## 📁 File Storage (Ready for Implementation)

Structure ready for cloud storage integration:
- AWS S3, Cloudinary, or Supabase Storage
- File upload endpoints
- Secure file handling
- File sharing in chat

## 🧪 Testing

The application includes:
- RESTful API endpoints
- Socket.IO event handling
- Database models and relationships
- Authentication and authorization
- Error handling and validation

## 🚀 Deployment

### Backend Deployment
1. Set up MongoDB (Atlas recommended for production)
2. Configure environment variables
3. Deploy to any Node.js hosting platform (Heroku, Vercel, AWS, etc.)
4. Ensure WebSocket support is enabled

### Frontend Deployment
1. Update `NEXT_PUBLIC_API_URL` to point to your backend
2. Deploy to Vercel, Netlify, or any static hosting
3. Configure environment variables in your hosting platform

## 📊 Database Schema

### Users Collection
```javascript
{
  _id: ObjectId,
  email: String (unique),
  passwordHash: String,
  name: String,
  createdAt: Date,
  updatedAt: Date
}
```

### Documents Collection
```javascript
{
  _id: ObjectId,
  title: String,
  content: String,
  ownerId: ObjectId (ref: User),
  createdAt: Date,
  updatedAt: Date
}
```

### DocumentPermissions Collection
```javascript
{
  _id: ObjectId,
  documentId: ObjectId (ref: Document),
  userId: ObjectId (ref: User),
  role: String (owner/editor/viewer),
  createdAt: Date
}
```

### ChatMessages Collection
```javascript
{
  _id: ObjectId,
  documentId: ObjectId (ref: Document),
  userId: ObjectId (ref: User),
  message: String,
  fileUrl: String,
  fileType: String,
  createdAt: Date
}
```

## 🎯 TODO List

### High Priority
- [ ] Implement Google Gemini AI integration
- [ ] Add file upload and cloud storage
- [ ] Implement conflict resolution for simultaneous edits
- [ ] Add cursor position tracking
- [ ] Add comprehensive testing

### Medium Priority
- [ ] Add document templates
- [ ] Implement version history
- [ ] Add document search functionality
- [ ] Implement notifications system
- [ ] Add keyboard shortcuts

### Low Priority
- [ ] Dark mode toggle
- [ ] Document export (PDF, DOCX)
- [ ] Advanced formatting options
- [ ] Comment system
- [ ] Document analytics

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests for your changes
5. Submit a pull request

## 📄 License

MIT License - see LICENSE file for details

## 🙏 Acknowledgments

- Built with modern web technologies
- Inspired by Notion, Google Docs, and other collaborative tools
- Designed for educational and demonstration purposes

## 📞 Contact

For questions or support, please open an issue in the repository.

---

**Note**: This project was created as a full-stack engineering assignment and demonstrates modern web development practices, real-time communication, and collaborative features.