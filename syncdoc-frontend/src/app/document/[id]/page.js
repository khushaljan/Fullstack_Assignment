'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { useAuth } from '../../../context/AuthContext';
import { useSocket } from '../../../context/SocketContext';
import dynamic from 'next/dynamic';
import { 
  ArrowLeftIcon, 
  ShareIcon, 
  ChatBubbleLeftRightIcon,
  SparklesIcon,
  EyeIcon,
  PencilIcon
} from '@heroicons/react/24/outline';

const ReactQuill = dynamic(() => import('react-quill'), { ssr: false });
import 'react-quill/dist/quill.snow.css';

export default function DocumentPage() {
  const router = useRouter();
  const params = useParams();
  const { user, token } = useAuth();
  const { socket, isConnected, joinDocument, leaveDocument, sendDocumentUpdate, sendMessage } = useSocket();
  
  const [document, setDocument] = useState(null);
  const [content, setContent] = useState('');
  const [title, setTitle] = useState('');
  const [loading, setLoading] = useState(true);
  const [showChat, setShowChat] = useState(false);
  const [chatMessage, setChatMessage] = useState('');
  const [chatMessages, setChatMessages] = useState([]);
  const [presence, setPresence] = useState([]);
  const [cursors, setCursors] = useState({});
  const [isEditing, setIsEditing] = useState(false);
  const [version, setVersion] = useState(1);

  const quillRef = useRef(null);
  const documentId = params.id;

  useEffect(() => {
    if (!token) {
      router.push('/login');
      return;
    }
    fetchDocument();
  }, [token, router, documentId]);

  useEffect(() => {
    if (document && socket) {
      joinDocument(documentId, user._id, user.name);
      
      // Set up socket listeners
      socket.on('document-updated', handleDocumentUpdate);
      socket.on('message-received', handleNewMessage);
      socket.on('user-joined', handleUserJoined);
      socket.on('user-left', handleUserLeft);
      socket.on('cursor-updated', handleCursorUpdate);

      return () => {
        socket.off('document-updated', handleDocumentUpdate);
        socket.off('message-received', handleNewMessage);
        socket.off('user-joined', handleUserJoined);
        socket.off('user-left', handleUserLeft);
        socket.off('cursor-updated', handleCursorUpdate);
        leaveDocument(documentId);
      };
    }
  }, [document, socket, documentId, user]);

  const fetchDocument = async () => {
    try {
      const response = await fetch(`/api/documents/${documentId}`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      const data = await response.json();
      if (response.ok) {
        setDocument(data.document);
        setContent(data.document.content || '');
        setTitle(data.document.title || 'Untitled Document');
        setVersion(data.document.version || 1);
      } else {
        alert(data.error || 'Failed to load document');
        router.push('/dashboard');
      }
    } catch (error) {
      console.error('Failed to fetch document:', error);
      router.push('/dashboard');
    } finally {
      setLoading(false);
    }
  };

  const handleDocumentUpdate = (data) => {
    if (data.documentId === documentId && data.userId !== user._id) {
      setContent(data.content);
      setVersion(data.version);
    }
  };

  const handleContentChange = (value) => {
    setContent(value);
    setVersion(v => v + 1);
    
    // Send update to server
    sendDocumentUpdate(documentId, value, version + 1, user._id, user.name);
  };

  const handleTitleChange = async () => {
    if (!title.trim() || title === document.title) return;

    try {
      const response = await fetch(`/api/documents/${documentId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ title })
      });

      if (response.ok) {
        const data = await response.json();
        setDocument(data.document);
      } else {
        const error = await response.json();
        alert(error.error || 'Failed to update title');
      }
    } catch (error) {
      console.error('Failed to update title:', error);
    }
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!chatMessage.trim()) return;

    try {
      const response = await fetch('/api/chat/send', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          documentId,
          message: chatMessage,
          userId: user._id
        })
      });

      if (response.ok) {
        setChatMessage('');
        // Message will be received via socket
      }
    } catch (error) {
      console.error('Failed to send message:', error);
    }
  };

  const handleUserJoined = (data) => {
    setPresence(prev => [...prev, data]);
  };

  const handleUserLeft = (data) => {
    setPresence(prev => prev.filter(p => p.userId !== data.userId));
  };

  const handleCursorUpdate = (data) => {
    setCursors(prev => ({
      ...prev,
      [data.userId]: data
    }));
  };

  const handleGeminiAction = (action) => {
    // This would integrate with Google Gemini API
    console.log(`Gemini action: ${action}`);
    // Implementation would go here
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  if (!document) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900">Document not found</h1>
          <button
            onClick={() => router.push('/dashboard')}
            className="mt-4 inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700"
          >
            <ArrowLeftIcon className="h-4 w-4 mr-2" />
            Back to Dashboard
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div className="flex items-center space-x-4">
              <button
                onClick={() => router.push('/dashboard')}
                className="inline-flex items-center px-3 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50"
              >
                <ArrowLeftIcon className="h-4 w-4 mr-2" />
                Back to Dashboard
              </button>
              <div>
                <h1 className="text-xl font-semibold text-gray-900">{title}</h1>
                <p className="text-sm text-gray-600">Document ID: {documentId}</p>
              </div>
            </div>
            
            <div className="flex items-center space-x-4">
              {/* Presence indicator */}
              <div className="flex items-center space-x-2">
                <div className="flex -space-x-2">
                  {presence.map((user, index) => (
                    <div
                      key={user.userId}
                      className="w-8 h-8 bg-blue-500 rounded-full border-2 border-white flex items-center justify-center text-white text-xs font-medium"
                      style={{ zIndex: 10 - index }}
                      title={user.userName}
                    >
                      {user.userName.charAt(0)}
                    </div>
                  ))}
                </div>
                <span className="text-sm text-gray-600">{presence.length} online</span>
              </div>

              {/* Actions */}
              <div className="flex space-x-2">
                <button className="inline-flex items-center px-3 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50">
                  <ShareIcon className="h-4 w-4 mr-2" />
                  Share
                </button>
                <button
                  onClick={() => setShowChat(!showChat)}
                  className="inline-flex items-center px-3 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50"
                >
                  <ChatBubbleLeftRightIcon className="h-4 w-4 mr-2" />
                  Chat
                </button>
                <button className="inline-flex items-center px-3 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50">
                  <SparklesIcon className="h-4 w-4 mr-2" />
                  AI
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Editor */}
          <div className="lg:col-span-3">
            <div className="bg-white rounded-lg shadow">
              {/* Title Editor */}
              <div className="border-b border-gray-200 p-4">
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  onBlur={handleTitleChange}
                  className="w-full text-2xl font-bold text-gray-900 bg-transparent border-none outline-none"
                  disabled={document.userRole === 'viewer'}
                />
              </div>
              
              {/* Editor */}
              <div className="p-4">
                <ReactQuill
                  ref={quillRef}
                  value={content}
                  onChange={handleContentChange}
                  readOnly={document.userRole === 'viewer'}
                  theme="snow"
                  className="h-96"
                />
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="lg:col-span-1">
            <div className="space-y-6">
              {/* Chat */}
              {showChat && (
                <div className="bg-white rounded-lg shadow">
                  <div className="p-4 border-b border-gray-200">
                    <h3 className="text-lg font-medium text-gray-900">Chat</h3>
                  </div>
                  <div className="p-4 h-64 overflow-y-auto">
                    {chatMessages.map((msg, index) => (
                      <div key={index} className="mb-4">
                        <div className="flex items-center space-x-2 mb-1">
                          <span className="text-sm font-medium text-gray-900">{msg.userName}</span>
                          <span className="text-xs text-gray-500">{new Date(msg.timestamp).toLocaleTimeString()}</span>
                        </div>
                        <p className="text-sm text-gray-700">{msg.message}</p>
                      </div>
                    ))}
                  </div>
                  <div className="p-4 border-t border-gray-200">
                    <form onSubmit={handleSendMessage} className="flex space-x-2">
                      <input
                        type="text"
                        value={chatMessage}
                        onChange={(e) => setChatMessage(e.target.value)}
                        placeholder="Type a message..."
                        className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      />
                      <button
                        type="submit"
                        className="px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700"
                      >
                        Send
                      </button>
                    </form>
                  </div>
                </div>
              )}

              {/* Document Info */}
              <div className="bg-white rounded-lg shadow">
                <div className="p-4 border-b border-gray-200">
                  <h3 className="text-lg font-medium text-gray-900">Document Info</h3>
                </div>
                <div className="p-4 space-y-4">
                  <div>
                    <span className="text-sm text-gray-600">Role</span>
                    <span className={`ml-2 px-2 py-1 text-xs rounded-full ${
                      document.userRole === 'owner' ? 'bg-green-100 text-green-800' :
                      document.userRole === 'editor' ? 'bg-blue-100 text-blue-800' :
                      'bg-gray-100 text-gray-800'
                    }`}>
                      {document.userRole}
                    </span>
                  </div>
                  <div>
                    <span className="text-sm text-gray-600">Version</span>
                    <span className="ml-2 text-sm text-gray-900">{version}</span>
                  </div>
                  <div>
                    <span className="text-sm text-gray-600">Last updated</span>
                    <span className="ml-2 text-sm text-gray-900">
                      {new Date(document.updatedAt).toLocaleString()}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}