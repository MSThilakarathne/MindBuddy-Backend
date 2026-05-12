const Assessment = require('../models/Assessment');
const User = require('../models/User');
const http = require('http');
const https = require('https');
const { URL } = require('url');

const PYTHON_MODEL_URL = process.env.PYTHON_MODEL_URL || 'http://localhost:8000';

const getCategory = (score) => {
  if (score < 35) return 'low';
  if (score < 65) return 'moderate';
  return 'high';
};

const callPythonStressModel = (answers) => {
  const url = new URL(`${PYTHON_MODEL_URL}/predict-stress`);
  const body = JSON.stringify(answers);
  const client = url.protocol === 'https:' ? https : http;

  const requestOptions = {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Content-Length': Buffer.byteLength(body),
    },
  };

  return new Promise((resolve, reject) => {
    const req = client.request(url, requestOptions, (res) => {
      let responseBody = '';
      res.on('data', (chunk) => { responseBody += chunk; });
      res.on('end', () => {
        if (res.statusCode >= 200 && res.statusCode < 300) {
          try {
            const data = JSON.parse(responseBody);
            return resolve(data);
          } catch (parseError) {
            return reject(new Error(`Invalid JSON from Python model: ${parseError.message}`));
          }
        }

        return reject(new Error(`Python stress model returned ${res.statusCode}: ${responseBody}`));
      });
    });

    req.on('error', reject);
    req.write(body);
    req.end();
  });
};

// Auto-assign available counselor to high-stress student
const autoAssignCounselor = async (studentId) => {
  const student = await User.findById(studentId);
  if (student.assignedCounselor) return; // already has one

  // Find a counselor with the fewest assigned students
  const counselors = await User.find({ role: 'counselor', isActive: true });
  if (counselors.length === 0) return;

  const counts = await Promise.all(
    counselors.map(async (c) => ({
      counselor: c,
      count: await User.countDocuments({ assignedCounselor: c._id }),
    }))
  );
  counts.sort((a, b) => a.count - b.count);
  const chosen = counts[0].counselor;

  await User.findByIdAndUpdate(studentId, { assignedCounselor: chosen._id });
};

// ─────────────────────────────────────────────────────────────
// @desc    Submit a new stress assessment
// @route   POST /api/assessments
// @access  Private (Student)
// ─────────────────────────────────────────────────────────────
const submitAssessment = async (req, res) => {
  try {
    const answers = req.body;

    // Validate required fields
    const required = [
      'age','gender','maritalStatus','employmentStatus','sleepDuration',
      'educationLevel','physicalActivity','screenTime','socialSupport','workStress',
      'anxietyScore','depressionScore','financialStress','panicAttackHistory','familyHistoryMentalIllness'
    ];
    for (const field of required) {
      if (answers[field] === undefined || answers[field] === null || answers[field] === '') {
        return res.status(400).json({ message: `Field "${field}" is required` });
      }
    }

    const modelResult = await callPythonStressModel(answers);
    const stressScore = Number(modelResult.stressScore);
    const stressCategory = modelResult.stressCategory || getCategory(stressScore);

    if (Number.isNaN(stressScore)) {
      return res.status(502).json({ message: 'Invalid response from Python stress model' });
    }

    const assessment = await Assessment.create({
      student: req.user._id,
      answers,
      stressScore,
      stressCategory,
    });

    // Auto-assign counselor if high stress
    if (stressCategory === 'high') {
      await autoAssignCounselor(req.user._id);
    }

    res.status(201).json({ assessment, stressScore, stressCategory });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ─────────────────────────────────────────────────────────────
// @desc    Get logged-in student's assessments
// @route   GET /api/assessments/my
// @access  Private (Student)
// ─────────────────────────────────────────────────────────────
const getMyAssessments = async (req, res) => {
  try {
    const assessments = await Assessment.find({ student: req.user._id })
      .sort({ createdAt: -1 });
    res.json(assessments);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ─────────────────────────────────────────────────────────────
// @desc    Get stress history (for chart on History page)
// @route   GET /api/assessments/history
// @access  Private (Student)
// ─────────────────────────────────────────────────────────────
const getStressHistory = async (req, res) => {
  try {
    const history = await Assessment.find({ student: req.user._id })
      .sort({ createdAt: -1 })
      .limit(10)
      .select('stressScore stressCategory createdAt');
    res.json(history);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ─────────────────────────────────────────────────────────────
// @desc    Get a specific student's assessments (counselor/admin)
// @route   GET /api/assessments/student/:studentId
// @access  Private (Counselor, Admin)
// ─────────────────────────────────────────────────────────────
const getStudentAssessments = async (req, res) => {
  try {
    const assessments = await Assessment.find({ student: req.params.studentId })
      .sort({ createdAt: -1 });
    res.json(assessments);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  submitAssessment,
  getMyAssessments,
  getStressHistory,
  getStudentAssessments,
};
