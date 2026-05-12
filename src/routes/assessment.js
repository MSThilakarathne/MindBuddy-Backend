const express = require('express');
const router  = express.Router();
const {
  submitAssessment,
  getMyAssessments,
  getStressHistory,
  getStudentAssessments,
} = require('../controllers/assessmentController');
const { protect, isCounselor, isStudent } = require('../middleware/auth');

// POST /api/assessments           — student submits assessment
router.post('/', protect, isStudent, submitAssessment);

// GET  /api/assessments/my        — student gets own assessments
router.get('/my', protect, isStudent, getMyAssessments);

// GET  /api/assessments/history   — student stress history for chart
router.get('/history', protect, isStudent, getStressHistory);

// GET  /api/assessments/student/:studentId  — counselor/admin views student assessments
router.get('/student/:studentId', protect, isCounselor, getStudentAssessments);

module.exports = router;
