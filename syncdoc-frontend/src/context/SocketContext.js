'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';
import { io } from 'socket.io-client';

const SocketContext = createContext();

export const useSocket = () => {
  const context = useContext(SocketContext);
  if (!context) {
    throw new Error('useSocket must be used within a SocketProvider');
  }
  return context;
};

export const SocketProvider = ({ children }) => {
  const [socket, setSocket] = useState(null);
  const [isConnected, setIsConnected] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      const newSocket = io(process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000', {
        auth: {
          token
        }
      });

      newSocket.on('connect', () => {
        setIsConnected(true);
        console.log('Socket connected');
      });

      newSocket.on('disconnect', () => {
        setIsConnected(false);
        console.log('Socket disconnected');
      });

      setSocket(newSocket);

      return () => {
        newSocket.close();
      };
    }
  }, []);

  const joinDocument = (documentId, userId, userName) => {
    if (socket) {
      socket.emit('join-document', { documentId, userId, userName });
    }
  };

  const leaveDocument = (documentId) => {
    if (socket) {
      socket.emit('leave-document', { documentId });
    }
  };

  const sendDocumentUpdate = (documentId, content, version, userId, userName) => {
    if (socket) {
      socket.emit('document-update', { documentId, content, version, userId, userName });
    }
  };

  const sendCursorUpdate = (documentId, userId, userName, position) => {
    if (socket) {
      socket.emit('cursor-update', { documentId, userId, userName, position });
    }
  };

  const sendMessage = (documentId, userId, message, fileUrl, fileType) => {
    if (socket) {
      socket.emit('send-message', { documentId, userId, message, fileUrl, fileType });
    }
  };

  const value = {
    socket,
    isConnected,
    joinDocument,
    leaveDocument,
    sendDocumentUpdate,
    sendCursorUpdate,
    sendMessage
  };

  return (
    <SocketContext.Provider value={value}>
      {children}
    </SocketContext.Provider>
  );
};