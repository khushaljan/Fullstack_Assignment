import mongoose from 'mongoose';

const documentPermissionSchema = new mongoose.Schema({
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
  role: {
    type: String,
    enum: ['owner', 'editor', 'viewer'],
    required: true
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

documentPermissionSchema.index({ documentId: 1, userId: 1 }, { unique: true });

export default mongoose.model('DocumentPermission', documentPermissionSchema);