const User       = require('../models/User');
const Assessment = require('../models/Assessment');

// ─────────────────────────────────────────────────────────────
// @desc    Get all students assigned to the logged-in counselor
// @route   GET /api/users/my-students
// @access  Private (Counselor)
// ─────────────────────────────────────────────────────────────
const getMyStudents = async (req, res) => {
  try {
    const students = await User.find({
      role: 'student',
      assignedCounselor: req.user._id,
    }).select('-password');

    // Attach latest assessment data to each student
    const enriched = await Promise.all(
      students.map(async (s) => {
        const latest = await Assessment.findOne({ student: s._id })
          .sort({ createdAt: -1 })
          .select('stressScore stressCategory createdAt');
        return { ...s.toObject(), latestAssessment: latest };
      })
    );

    res.json(enriched);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ─────────────────────────────────────────────────────────────
// @desc    Get a single student profile (counselor views student)
// @route   GET /api/users/student/:id
// @access  Private (Counselor, Admin)
// ─────────────────────────────────────────────────────────────
const getStudentProfile = async (req, res) => {
  try {
    const student = await User.findById(req.params.id)
      .select('-password')
      .populate('assignedCounselor', 'name email');

    if (!student || student.role !== 'student') {
      return res.status(404).json({ message: 'Student not found' });
    }

    res.json(student);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ─────────────────────────────────────────────────────────────
// @desc    Update student's own profile
// @route   PUT /api/users/profile
// @access  Private
// ─────────────────────────────────────────────────────────────
const updateProfile = async (req, res) => {
  try {
    const { name, degree, parentNumber, phone } = req.body;
    const user = await User.findById(req.user._id);

    if (name)         user.name         = name;
    if (degree)       user.degree       = degree;
    if (parentNumber) user.parentNumber = parentNumber;
    if (phone)        user.phone        = phone;

    // Allow password change
    if (req.body.password) {
      user.password = req.body.password; // pre-save hook will hash it
    }

    const updated = await user.save();
    res.json({
      _id:   updated._id,
      name:  updated.name,
      email: updated.email,
      role:  updated.role,
      degree: updated.degree,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { getMyStudents, getStudentProfile, updateProfile };
