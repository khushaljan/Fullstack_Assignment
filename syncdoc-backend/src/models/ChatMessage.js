import mongoose from 'mongoose';

const chatMessageSchema = new mongoose.Schema({
  documentId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Document',
    required: true
  },
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  message: {
    type: String,
    required: true
  },
  fileUrl: {
    type: String
  },
  fileType: {
    type: String
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

chatMessageSchema.index({ documentId: 1 });
chatMessageSchema.index({ userId: 1 });

export default mongoose.model('ChatMessage', chatMessageSchema);