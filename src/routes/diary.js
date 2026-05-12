const express = require('express');
const router  = express.Router();
const {
  createEntry,
  getMyEntries,
  getEntry,
  updateEntry,
  deleteEntry,
} = require('../controllers/diaryController');
const { protect, isStudent } = require('../middleware/auth');

// POST   /api/diary       — create entry
router.post('/', protect, isStudent, createEntry);

// GET    /api/diary/my    — get all my entries
router.get('/my', protect, isStudent, getMyEntries);

// GET    /api/diary/:id   — get single entry
router.get('/:id', protect, isStudent, getEntry);

// PUT    /api/diary/:id   — update entry
router.put('/:id', protect, isStudent, updateEntry);

// DELETE /api/diary/:id   — delete entry
router.delete('/:id', protect, isStudent, deleteEntry);

module.exports = router;
