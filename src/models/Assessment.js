const mongoose = require('mongoose');

const assessmentSchema = new mongoose.Schema(
  {
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    answers: {
      // Q1 - Age
      age: { type: Number, required: true },
      // Q2 - Gender
      gender: {
        type: String,
        enum: ['male', 'female', 'other'],
        required: true,
      },
      // Q3 - Marital Status
      maritalStatus: {
        type: String,
        enum: ['married', 'divorced', 'other'],
        required: true,
      },
      // Q4 - Employment Status
      employmentStatus: {
        type: String,
        enum: ['employed', 'self-employed', 'other'],
        required: true,
      },
      // Q5 - Sleep Duration (hours/day)
      sleepDuration: {
        type: String,
        enum: ['1-5', '5-10', '10-15'],
        required: true,
      },
      // Q6 - Education Level
      educationLevel: {
        type: String,
        enum: ['high-school', 'bachelor', 'other'],
        required: true,
      },
      // Q7 - Weekly Physical Activity (hours/week)
      physicalActivity: {
        type: String,
        enum: ['0-3', '3-6', '6-9', '9+'],
        required: true,
      },
      // Q8 - Daily Screen Time (hours)
      screenTime: {
        type: String,
        enum: ['0-2', '2-4', '4-6', '6-8', '8+'],
        required: true,
      },
      // Q9 - Perceived Social Support (1-10)
      socialSupport: { type: Number, min: 1, max: 10, required: true },
      // Q10 - Work-Related Stress Intensity (1-10)
      workStress: { type: Number, min: 1, max: 10, required: true },
    },

    // Calculated results
    stressScore: { type: Number, min: 0, max: 100, default: 0 },
    stressCategory: {
      type: String,
      enum: ['low', 'moderate', 'high'],
      default: 'low',
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Assessment', assessmentSchema);
