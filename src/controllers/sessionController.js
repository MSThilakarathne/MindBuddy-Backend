const Session = require('../models/Session');
const User    = require('../models/User');

// ─────────────────────────────────────────────────────────────
// @desc    Student books a session with their assigned counselor
// @route   POST /api/sessions
// @access  Private (Student)
// ─────────────────────────────────────────────────────────────
const bookSession = async (req, res) => {
  try {
    const { counselorId, date } = req.body;

    if (!counselorId || !date) {
      return res.status(400).json({ message: 'Counselor ID and date are required' });
    }

    const counselor = await User.findById(counselorId);
    if (!counselor || counselor.role !== 'counselor') {
      return res.status(404).json({ message: 'Counselor not found' });
    }

    const session = await Session.create({
      student:  req.user._id,
      counselor: counselorId,
      date:     new Date(date),
    });

    await session.populate('counselor', 'name email');
    await session.populate('student', 'name degree');

    res.status(201).json(session);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ─────────────────────────────────────────────────────────────
// @desc    Get logged-in student's sessions
// @route   GET /api/sessions/my
// @access  Private (Student)
// ─────────────────────────────────────────────────────────────
const getMySessions = async (req, res) => {
  try {
    const sessions = await Session.find({ student: req.user._id })
      .populate('counselor', 'name email')
      .sort({ date: -1 });
    res.json(sessions);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ─────────────────────────────────────────────────────────────
// @desc    Get all sessions for the logged-in counselor
// @route   GET /api/sessions/counselor
// @access  Private (Counselor)
// ─────────────────────────────────────────────────────────────
const getCounselorSessions = async (req, res) => {
  try {
    const sessions = await Session.find({ counselor: req.user._id })
      .populate('student', 'name degree')
      .sort({ date: -1 });
    res.json(sessions);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ─────────────────────────────────────────────────────────────
// @desc    Update session status (counselor marks complete/cancel)
// @route   PUT /api/sessions/:id
// @access  Private (Counselor, Admin)
// ─────────────────────────────────────────────────────────────
const updateSessionStatus = async (req, res) => {
  try {
    const { status, notes } = req.body;

    const session = await Session.findById(req.params.id);
    if (!session) return res.status(404).json({ message: 'Session not found' });

    if (status)  session.status = status;
    if (notes)   session.notes  = notes;
    await session.save();

    await session.populate('student', 'name degree');
    await session.populate('counselor', 'name');
    res.json(session);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ─────────────────────────────────────────────────────────────
// @desc    Delete a session
// @route   DELETE /api/sessions/:id
// @access  Private (Student - upcoming only, or Admin)
// ─────────────────────────────────────────────────────────────
const deleteSession = async (req, res) => {
  try {
    const session = await Session.findById(req.params.id);
    if (!session) return res.status(404).json({ message: 'Session not found' });

    const isOwner  = session.student.toString() === req.user._id.toString();
    const isAdmin  = req.user.role === 'admin';

    if (!isOwner && !isAdmin) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    await session.deleteOne();
    res.json({ message: 'Session deleted' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  bookSession,
  getMySessions,
  getCounselorSessions,
  updateSessionStatus,
  deleteSession,
};
