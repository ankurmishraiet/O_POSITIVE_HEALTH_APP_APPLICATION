const mongoose = require("mongoose");

// Eligibility rules (keep in one place so the app and the API match)
const MIN_MONTHLY_INCOME = 15000;
const MIN_AGE = 18;
const MAX_AGE = 65; // TODO: confirm the maximum age with your team

const medicalLoanApplicationSchema = new mongoose.Schema(
  {
    patientName: {
      type: String,
      required: true,
      trim: true,
    },

    city: {
      type: String,
      required: true,
      trim: true,
    },

    treatmentCondition: {
      type: String,
      required: true,
      trim: true,
    },

    // Rule 2: minimum salary 15,000
    monthlyIncome: {
      type: Number,
      required: true,
      min: [MIN_MONTHLY_INCOME, `Monthly income must be at least ${MIN_MONTHLY_INCOME}`],
    },

    // Rule 1: down payment must be 0
    downPayment: {
      type: Number,
      required: true,
      default: 0,
      min: 0,
      max: [0, "Down payment must be 0"],
    },

    // Rule 4: age between 18 and MAX_AGE
    dateOfBirth: {
      type: Date,
      required: true,
    },
    age: {
      type: Number,
      required: true,
      min: [MIN_AGE, `Minimum age is ${MIN_AGE}`],
      max: [MAX_AGE, `Maximum age is ${MAX_AGE}`],
    },

    // Rule 3: email and mobile must be linked with Aadhaar
    email: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
    },
    mobile: {
      type: String,
      required: true,
      trim: true, // 10 digits, no country code
    },
    // Only the last 4 digits are stored, never the full Aadhaar number
    aadhaarLast4: {
      type: String,
      required: true,
      match: /^\d{4}$/,
    },
    aadhaarLinkedMobile: {
      type: Boolean,
      required: true,
    },
    aadhaarLinkedEmail: {
      type: Boolean,
      required: true,
    },

    // Rule 5: job profile
    jobProfile: {
      type: String,
      required: true,
      trim: true,
    },
    employerName: {
      type: String,
      trim: true,
      default: "",
    },

    userId: {
      type: mongoose.Schema.Types.ObjectId,
      default: null,
    },

    // Matches the controller's ALLOWED_STATUSES
    status: {
      type: String,
      enum: ["pending", "in_review", "approved", "rejected", "contacted"],
      default: "pending",
    },

    adminRemarks: {
      type: String,
      default: "",
    },
  },
  {
    timestamps: true,
  }
);

const MedicalLoanApplication = mongoose.model(
  "MedicalLoanApplication",
  medicalLoanApplicationSchema
);

module.exports = MedicalLoanApplication;
module.exports.RULES = { MIN_MONTHLY_INCOME, MIN_AGE, MAX_AGE };