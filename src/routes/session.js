const express = require('express');
const router  = express.Router();
const {
  bookSession,
  getMySessions,
  getCounselorSessions,
  updateSessionStatus,
  deleteSession,
} = require('../controllers/sessionController');
const { protect, isCounselor, isStudent } = require('../middleware/auth');

// POST   /api/sessions            — student books session
router.post('/', protect, isStudent, bookSession);

// GET    /api/sessions/my         — student sees their sessions
router.get('/my', protect, isStudent, getMySessions);

// GET    /api/sessions/counselor  — counselor sees their sessions
router.get('/counselor', protect, isCounselor, getCounselorSessions);

// PUT    /api/sessions/:id        — counselor/admin updates status
router.put('/:id', protect, isCounselor, updateSessionStatus);

// DELETE /api/sessions/:id        — student or admin cancels session
router.delete('/:id', protect, deleteSession);

module.exports = router;
