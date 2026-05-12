const DiaryEntry = require('../models/DiaryEntry');

// ─────────────────────────────────────────────────────────────
// @desc    Create a new diary entry
// @route   POST /api/diary
// @access  Private (Student)
// ─────────────────────────────────────────────────────────────
const createEntry = async (req, res) => {
  try {
    const { content } = req.body;

    if (!content || content.trim() === '') {
      return res.status(400).json({ message: 'Diary content cannot be empty' });
    }

    const entry = await DiaryEntry.create({
      student: req.user._id,
      content: content.trim(),
    });

    res.status(201).json(entry);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ─────────────────────────────────────────────────────────────
// @desc    Get all diary entries for the logged-in student
// @route   GET /api/diary/my
// @access  Private (Student)
// ─────────────────────────────────────────────────────────────
const getMyEntries = async (req, res) => {
  try {
    const entries = await DiaryEntry.find({ student: req.user._id })
      .sort({ createdAt: -1 });
    res.json(entries);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ─────────────────────────────────────────────────────────────
// @desc    Get a single diary entry by ID
// @route   GET /api/diary/:id
// @access  Private (Student - owner only)
// ─────────────────────────────────────────────────────────────
const getEntry = async (req, res) => {
  try {
    const entry = await DiaryEntry.findById(req.params.id);
    if (!entry) return res.status(404).json({ message: 'Entry not found' });

    if (entry.student.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to view this entry' });
    }

    res.json(entry);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ─────────────────────────────────────────────────────────────
// @desc    Update a diary entry
// @route   PUT /api/diary/:id
// @access  Private (Student - owner only)
// ─────────────────────────────────────────────────────────────
const updateEntry = async (req, res) => {
  try {
    const entry = await DiaryEntry.findById(req.params.id);
    if (!entry) return res.status(404).json({ message: 'Entry not found' });

    if (entry.student.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    entry.content = req.body.content || entry.content;
    await entry.save();
    res.json(entry);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ─────────────────────────────────────────────────────────────
// @desc    Delete a diary entry
// @route   DELETE /api/diary/:id
// @access  Private (Student - owner only)
// ─────────────────────────────────────────────────────────────
const deleteEntry = async (req, res) => {
  try {
    const entry = await DiaryEntry.findById(req.params.id);
    if (!entry) return res.status(404).json({ message: 'Entry not found' });

    if (entry.student.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    await entry.deleteOne();
    res.json({ message: 'Diary entry deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { createEntry, getMyEntries, getEntry, updateEntry, deleteEntry };
