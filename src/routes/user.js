const express = require('express');
const router  = express.Router();
const { getMyStudents, getStudentProfile, updateProfile } = require('../controllers/userController');
const { protect, isCounselor } = require('../middleware/auth');

// GET /api/users/my-students  (counselor sees their students)
router.get('/my-students', protect, isCounselor, getMyStudents);

// GET /api/users/student/:id  (counselor/admin views a student)
router.get('/student/:id', protect, isCounselor, getStudentProfile);

// PUT /api/users/profile  (any logged-in user updates own profile)
router.put('/profile', protect, updateProfile);

module.exports = router;
