const express = require('express');
const router  = express.Router();
const {
  getOverview,
  getAllStudents,
  getAllCounselors,
  assignCounselor,
  toggleCounselorStatus,
  deleteUser,
} = require('../controllers/adminController');
const { protect, isAdmin } = require('../middleware/auth');

// All admin routes require authentication + admin role
router.use(protect, isAdmin);

// GET    /api/admin/overview
router.get('/overview', getOverview);

// GET    /api/admin/students
router.get('/students', getAllStudents);

// GET    /api/admin/counselors
router.get('/counselors', getAllCounselors);

// PUT    /api/admin/assign-counselor
router.put('/assign-counselor', assignCounselor);

// PUT    /api/admin/counselors/:id/status
router.put('/counselors/:id/status', toggleCounselorStatus);

// DELETE /api/admin/users/:id
router.delete('/users/:id', deleteUser);

module.exports = router;
