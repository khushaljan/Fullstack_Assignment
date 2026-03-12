import { Router, Request, Response } from 'express';
import { authenticateToken, checkDocumentPermission } from '../middleware/auth';
import Document from '../models/Document';
import DocumentPermission from '../models/DocumentPermission';
import ChatMessage from '../models/ChatMessage';

const router = Router();

// Get all documents for current user
router.get('/', authenticateToken, async (req, res) => {
  try {
    const userId = req.user._id;
    
    const permissions = await DocumentPermission.find({ userId })
      .populate('documentId')
      .sort({ 'documentId.updatedAt': -1 });

    const documents = permissions.map(p => ({
      ...p.documentId._doc,
      userRole: p.role
    }));

    res.json({ documents });
  } catch (error) {
    console.error('Get documents error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Create new document
router.post('/', authenticateToken, async (req, res) => {
  try {
    const userId = req.user._id;
    const { title = 'Untitled Document' } = req.body;

    const document = new Document({
      title,
      ownerId: userId
    });

    await document.save();

    // Add owner permission
    const permission = new DocumentPermission({
      documentId: document._id,
      userId,
      role: 'owner'
    });

    await permission.save();

    res.status(201).json({ document });
  } catch (error) {
    console.error('Create document error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get document by ID
router.get('/:documentId', authenticateToken, checkDocumentPermission('viewer'), async (req, res) => {
  try {
    const { documentId } = req.params;
    
    const document = await Document.findById(documentId);
    
    if (!document) {
      return res.status(404).json({ error: 'Document not found' });
    }

    // Get user role
    const permission = await DocumentPermission.findOne({
      documentId,
      userId: req.user._id
    });

    const documentWithRole = {
      ...document._doc,
      userRole: permission?.role
    };

    res.json({ document: documentWithRole });
  } catch (error) {
    console.error('Get document error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Update document
router.put('/:documentId', authenticateToken, checkDocumentPermission('editor'), async (req, res) => {
  try {
    const { documentId } = req.params;
    const { title, content } = req.body;

    const updates = {};
    if (title !== undefined) updates.title = title;
    if (content !== undefined) updates.content = content;

    const document = await Document.findByIdAndUpdate(
      documentId,
      updates,
      { new: true }
    );

    if (!document) {
      return res.status(404).json({ error: 'Document not found' });
    }

    res.json({ document });
  } catch (error) {
    console.error('Update document error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Delete document (owner only)
router.delete('/:documentId', authenticateToken, checkDocumentPermission('editor'), async (req, res) => {
  try {
    const { documentId } = req.params;
    
    // Check if user is owner
    const permission = await DocumentPermission.findOne({
      documentId,
      userId: req.user._id
    });

    if (!permission || permission.role !== 'owner') {
      return res.status(403).json({ error: 'Only owners can delete documents' });
    }

    await Document.findByIdAndDelete(documentId);
    await DocumentPermission.deleteMany({ documentId });
    await ChatMessage.deleteMany({ documentId });

    res.json({ message: 'Document deleted successfully' });
  } catch (error) {
    console.error('Delete document error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Share document with user
router.post('/:documentId/share', authenticateToken, checkDocumentPermission('editor'), async (req, res) => {
  try {
    const { documentId } = req.params;
    const { email, role } = req.body;

    if (!email || !role) {
      return res.status(400).json({ error: 'Email and role are required' });
    }

    // Check if user is owner
    const permission = await DocumentPermission.findOne({
      documentId,
      userId: req.user._id
    });

    if (!permission || permission.role !== 'owner') {
      return res.status(403).json({ error: 'Only owners can share documents' });
    }

    // Get user to share with
    const user = await User.findOne({ email });
    
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Check if already shared
    const existingPermission = await DocumentPermission.findOne({
      documentId,
      userId: user._id
    });

    if (existingPermission) {
      return res.status(400).json({ error: 'Document already shared with this user' });
    }

    // Add permission
    const newPermission = new DocumentPermission({
      documentId,
      userId: user._id,
      role
    });

    await newPermission.save();

    res.json({ message: 'Document shared successfully' });
  } catch (error) {
    console.error('Share document error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get document permissions
router.get('/:documentId/permissions', authenticateToken, checkDocumentPermission('viewer'), async (req, res) => {
  try {
    const { documentId } = req.params;
    
    const permissions = await DocumentPermission.find({ documentId })
      .populate('userId', 'email name');

    res.json({ permissions });
  } catch (error) {
    console.error('Get permissions error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Update user permission
router.put('/:documentId/permissions/:userId', authenticateToken, checkDocumentPermission('editor'), async (req, res) => {
  try {
    const { documentId, userId } = req.params;
    const { role } = req.body;

    // Check if user is owner
    const permission = await DocumentPermission.findOne({
      documentId,
      userId: req.user._id
    });

    if (!permission || permission.role !== 'owner') {
      return res.status(403).json({ error: 'Only owners can modify permissions' });
    }

    // Update permission
    const updatedPermission = await DocumentPermission.findOneAndUpdate(
      { documentId, userId },
      { role },
      { new: true }
    );

    if (!updatedPermission) {
      return res.status(404).json({ error: 'Permission not found' });
    }

    res.json({ permission: updatedPermission });
  } catch (error) {
    console.error('Update permission error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Remove user from document
router.delete('/:documentId/permissions/:userId', authenticateToken, checkDocumentPermission('editor'), async (req, res) => {
  try {
    const { documentId, userId } = req.params;

    // Check if user is owner
    const permission = await DocumentPermission.findOne({
      documentId,
      userId: req.user._id
    });

    if (!permission || permission.role !== 'owner') {
      return res.status(403).json({ error: 'Only owners can remove users' });
    }

    // Don't allow removing the owner
    const userPermission = await DocumentPermission.findOne({
      documentId,
      userId
    });

    if (!userPermission) {
      return res.status(404).json({ error: 'User not found in document' });
    }

    if (userPermission.role === 'owner') {
      return res.status(400).json({ error: 'Cannot remove document owner' });
    }

    await DocumentPermission.deleteOne({ documentId, userId });

    res.json({ message: 'User removed from document successfully' });
  } catch (error) {
    console.error('Remove user error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;