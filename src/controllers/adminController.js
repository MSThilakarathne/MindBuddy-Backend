const User        = require('../models/User');
const Assessment  = require('../models/Assessment');
const DiaryEntry  = require('../models/DiaryEntry');
const Session     = require('../models/Session');

// ─────────────────────────────────────────────────────────────
// @desc    Get platform-wide statistics for admin overview page
// @route   GET /api/admin/overview
// @access  Private (Admin)
// ─────────────────────────────────────────────────────────────
const getOverview = async (req, res) => {
  try {
    const [totalStudents, totalCounselors, totalAssessments, totalDiaryEntries] =
      await Promise.all([
        User.countDocuments({ role: 'student' }),
        User.countDocuments({ role: 'counselor' }),
        Assessment.countDocuments(),
        DiaryEntry.countDocuments(),
      ]);

    res.json({
      totalStudents,
      totalCounselors,
      totalAssessments,
      totalDiaryEntries,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ─────────────────────────────────────────────────────────────
// @desc    Get all students with their stress level and counselor
// @route   GET /api/admin/students
// @access  Private (Admin)
// ─────────────────────────────────────────────────────────────
const getAllStudents = async (req, res) => {
  try {
    const students = await User.find({ role: 'student' })
      .select('-password')
      .populate('assignedCounselor', 'name email');

    const enriched = await Promise.all(
      students.map(async (s) => {
        const latest = await Assessment.findOne({ student: s._id })
          .sort({ createdAt: -1 })
          .select('stressScore stressCategory createdAt');
        const totalAssessments = await Assessment.countDocuments({ student: s._id });
        return { ...s.toObject(), latestAssessment: latest, totalAssessments };
      })
    );

    res.json(enriched);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ─────────────────────────────────────────────────────────────
// @desc    Get all counselors with student count and session count
// @route   GET /api/admin/counselors
// @access  Private (Admin)
// ─────────────────────────────────────────────────────────────
const getAllCounselors = async (req, res) => {
  try {
    const counselors = await User.find({ role: 'counselor' }).select('-password');

    const now        = new Date();
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);

    const enriched = await Promise.all(
      counselors.map(async (c) => {
        const studentCount = await User.countDocuments({ assignedCounselor: c._id });
        const sessionsThisMonth = await Session.countDocuments({
          counselor: c._id,
          createdAt: { $gte: monthStart },
        });
        return { ...c.toObject(), studentCount, sessionsThisMonth };
      })
    );

    res.json(enriched);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ─────────────────────────────────────────────────────────────
// @desc    Manually assign a counselor to a student
// @route   PUT /api/admin/assign-counselor
// @access  Private (Admin)
// ─────────────────────────────────────────────────────────────
const assignCounselor = async (req, res) => {
  try {
    const { studentId, counselorId } = req.body;

    if (!studentId || !counselorId) {
      return res.status(400).json({ message: 'studentId and counselorId are required' });
    }

    const student = await User.findByIdAndUpdate(
      studentId,
      { assignedCounselor: counselorId },
      { new: true }
    )
      .select('-password')
      .populate('assignedCounselor', 'name email');

    if (!student) return res.status(404).json({ message: 'Student not found' });

    res.json(student);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ─────────────────────────────────────────────────────────────
// @desc    Toggle counselor active/inactive status
// @route   PUT /api/admin/counselors/:id/status
// @access  Private (Admin)
// ─────────────────────────────────────────────────────────────
const toggleCounselorStatus = async (req, res) => {
  try {
    const counselor = await User.findById(req.params.id);
    if (!counselor || counselor.role !== 'counselor') {
      return res.status(404).json({ message: 'Counselor not found' });
    }
    counselor.isActive = !counselor.isActive;
    await counselor.save();
    res.json({ isActive: counselor.isActive, message: `Counselor is now ${counselor.isActive ? 'active' : 'inactive'}` });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ─────────────────────────────────────────────────────────────
// @desc    Delete a user account (student or counselor)
// @route   DELETE /api/admin/users/:id
// @access  Private (Admin)
// ─────────────────────────────────────────────────────────────
const deleteUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: 'User not found' });
    if (user.role === 'admin') return res.status(403).json({ message: 'Cannot delete admin accounts' });
    await user.deleteOne();
    res.json({ message: 'User deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getOverview,
  getAllStudents,
  getAllCounselors,
  assignCounselor,
  toggleCounselorStatus,
  deleteUser,
};
