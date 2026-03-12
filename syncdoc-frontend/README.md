# SyncDoc Frontend

Real-time collaborative document workspace frontend built with Next.js, React, and Tailwind CSS.

## Features

- **Authentication**: Login and registration with JWT tokens
- **Dashboard**: Document management with create, edit, delete, and share functionality
- **Real-time Editor**: Rich text editor with collaborative editing
- **Live Presence**: See who's currently viewing/editing documents
- **Real-time Chat**: Chat functionality with message history
- **Role-based UI**: Different interfaces based on user permissions (owner, editor, viewer)
- **Responsive Design**: Works on desktop and tablet screens

## Tech Stack

- **Frontend**: Next.js 14 with App Router
- **UI Framework**: React with Tailwind CSS
- **State Management**: React Context API
- **Real-time**: Socket.IO client
- **Rich Text Editor**: React Quill
- **Icons**: Heroicons
- **HTTP Client**: Axios

## Installation

1. Clone the repository
2. Install dependencies:
   ```bash
   npm install
   ```
3. Set up environment variables (create `.env.local`):
   ```env
   NEXT_PUBLIC_API_URL=http://localhost:5000
   ```
4. Start the development server:
   ```bash
   npm run dev
   ```

## Project Structure

```
src/
├── app/                    # Next.js App Router pages
│   ├── layout.js          # Root layout with providers
│   ├── login/             # Authentication pages
│   ├── dashboard/         # Document management
│   └── document/[id]/     # Document editor
├── context/               # React Context providers
│   ├── AuthContext.js     # Authentication state
│   └── SocketContext.js   # Socket.IO connection
└── components/            # Reusable components
```

## Pages

### Login Page (`/login`)
- User registration and login
- Form validation and error handling
- Redirects to dashboard after successful authentication

### Dashboard (`/dashboard`)
- List all documents for the current user
- Create new documents
- Delete documents (owners only)
- View document permissions
- Navigate to document editor

### Document Editor (`/document/[id]`)
- Real-time collaborative editing with React Quill
- Live presence indicators showing online users
- Real-time chat functionality
- Document information and metadata
- Role-based permissions (view-only for viewers)

## Context Providers

### AuthContext
Manages user authentication state:
- Login/logout functionality
- Token storage and validation
- User information
- Authentication status

### SocketContext
Manages WebSocket connections:
- Socket.IO client setup
- Document room management
- Real-time event handling
- Connection status

## Environment Variables

```env
NEXT_PUBLIC_API_URL=http://localhost:5000
```

## Styling

- **Tailwind CSS**: Utility-first CSS framework
- **Responsive Design**: Mobile-first approach with responsive breakpoints
- **Modern UI**: Clean, professional design with subtle animations
- **Accessibility**: Semantic HTML and ARIA labels

## Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)

## License

MIT License