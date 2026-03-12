// User types
export interface User {
  id: string;
  email: string;
  name: string;
  password_hash: string;
  created_at: Date;
  updated_at: Date;
}

export interface UserWithoutPassword {
  id: string;
  email: string;
  name: string;
  created_at: Date;
  updated_at: Date;
}

// Document types
export interface Document {
  id: string;
  title: string;
  content: string;
  owner_id: string;
  created_at: Date;
  updated_at: Date;
}

// Permission types
export type Role = 'owner' | 'editor' | 'viewer';

export interface DocumentPermission {
  id: string;
  document_id: string;
  user_id: string;
  role: Role;
  created_at: Date;
}

// Chat types
export interface ChatMessage {
  id: string;
  document_id: string;
  user_id: string;
  message: string;
  file_url?: string;
  file_type?: string;
  created_at: Date;
}

// Document state types
export interface DocumentState {
  id: string;
  document_id: string;
  version: number;
  state: any; // JSONB data
  updated_at: Date;
}

// Socket event types
export interface DocumentUpdate {
  documentId: string;
  content: string;
  version: number;
  userId: string;
  timestamp: Date;
}

export interface PresenceUpdate {
  documentId: string;
  userId: string;
  userName: string;
  action: 'joined' | 'left';
  timestamp: Date;
}

export interface CursorUpdate {
  documentId: string;
  userId: string;
  userName: string;
  position: {
    line: number;
    column: number;
  };
  timestamp: Date;
}

// API Request/Response types
export interface AuthRequest {
  email: string;
  password: string;
  name?: string;
}

export interface ShareDocumentRequest {
  documentId: string;
  email: string;
  role: Role;
}

export interface UpdateDocumentRequest {
  title?: string;
  content?: string;
}

export interface UploadFileRequest {
  documentId: string;
  file: any; // Express.Multer.File
}

// Error types
export interface ApiError extends Error {
  statusCode: number;
  code?: string;
}