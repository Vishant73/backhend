const express = require('express');
const Document = require('../models/document'); // Fixed case sensitivity issue
const { verifyToken } = require('../middleware/auth');
const router = express.Router();

// Get all documents for the logged-in user
router.get('/', verifyToken, async (req, res) => {
    try {
        //const documents = await Document.find({ owner: req.user.id });
        const documents = await Document.find({});
        res.json(documents);
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
});

// Get a single document by ID
router.get('/:id', verifyToken, async (req, res) => {
    try {
        const document = await Document.findById(req.params.id);
        if (!document) {
            return res.status(404).json({ message: 'Document not found' });
        }
        // if (document.owner.toString() !== req.user.id) {
        //     return res.status(403).json({ message: 'Not authorized' });
        // }
        res.json(document);
    } catch (error) {
        console.error('Error fetching document:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

// Create a new document
router.post('/', verifyToken, async (req, res) => {
    const { title, content } = req.body;
    try {
        const newDocument = await Document.create({
            title,
            content,
            owner: req.user.id,
        });
        res.json(newDocument);
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
});

// Update a document
router.put('/:id', verifyToken, async (req, res) => {
    const { title, content } = req.body;
    try {
        const updatedDocument = await Document.findByIdAndUpdate(
            req.params.id,
            { title, content },
            { new: true }
        );
        res.json(updatedDocument);
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
});

// Delete a document
router.delete('/:id', verifyToken, async (req, res) => {
    try {
        await Document.findByIdAndDelete(req.params.id);
        res.json({ message: 'Document deleted' });
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
});

// Add a collaborator to a document
router.post('/:id/collaborators', verifyToken, async (req, res) => {
    const { collaboratorId } = req.body;
    try {
        const document = await Document.findById(req.params.id);
        if (!document) {
            return res.status(404).json({ message: 'Document not found' });
        }
        if (!document.owner.equals(req.user.id)) {
            return res.status(403).json({ message: 'Not authorized' });
        }
        if (document.collaborators.includes(collaboratorId)) {
            return res.status(400).json({ message: 'Collaborator already added' });
        }
        document.collaborators.push(collaboratorId);
        await document.save();
        res.json({ message: 'Collaborator added', document });
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
});

// Remove a collaborator from a document
router.delete('/:id/collaborators/:collaboratorId', verifyToken, async (req, res) => {
    try {
        const document = await Document.findById(req.params.id);
        if (!document) {
            return res.status(404).json({ message: 'Document not found' });
        }
        if (!document.owner.equals(req.user.id)) {
            return res.status(403).json({ message: 'Not authorized' });
        }
        document.collaborators = document.collaborators.filter(
            (id) => id.toString() !== req.params.collaboratorId
        );
        await document.save();
        res.json({ message: 'Collaborator removed', document });
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
});

module.exports = router;