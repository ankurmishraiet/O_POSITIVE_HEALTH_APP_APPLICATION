const MedicalLoanApplication = require("../../models/Medical/MedicalLoanApplication");

const { MIN_MONTHLY_INCOME, MIN_AGE, MAX_AGE } = MedicalLoanApplication.RULES;

const ALLOWED_STATUSES = ["pending", "in_review", "approved", "rejected", "contacted"];

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MOBILE_REGEX = /^[6-9]\d{9}$/; // Indian 10-digit mobile
const AADHAAR_REGEX = /^[2-9]\d{11}$/; // 12 digits, cannot start with 0 or 1

const fail = (res, message, status = 400) =>
  res.status(status).json({ success: false, message });

const calculateAge = (dob) => {
  const today = new Date();
  let age = today.getFullYear() - dob.getFullYear();
  const m = today.getMonth() - dob.getMonth();
  if (m < 0 || (m === 0 && today.getDate() < dob.getDate())) age--;
  return age;
};
console.log("MODEL FIELDS:", Object.keys(MedicalLoanApplication.schema.paths));
// PUBLIC: Submit Medical Loan Application (from mobile app)
const createMedicalLoanApplication = async (req, res) => {
  try {
    const {
      patientName,
      city,
      monthlyIncome,
      treatmentCondition,
      downPayment,
      dateOfBirth,
      email,
      mobile,
      aadhaarNumber,
      aadhaarLinkedMobile,
      aadhaarLinkedEmail,
      jobProfile,
      employerName,
      userId,
    } = req.body;

    // ---- Required fields ----
    if (
      !patientName ||
      !city ||
      !treatmentCondition ||
      !dateOfBirth ||
      !email ||
      !mobile ||
      !aadhaarNumber ||
      !jobProfile ||
      monthlyIncome === undefined ||
      monthlyIncome === ""
    ) {
      return fail(res, "Please provide all required fields");
    }

    // ---- Rule 2: minimum income ----
    const income = Number(monthlyIncome);
    if (!Number.isFinite(income) || income < 0) {
      return fail(res, "Please provide a valid monthly income");
    }
    if (income < MIN_MONTHLY_INCOME) {
      return fail(
        res,
        `Minimum monthly income required is ₹${MIN_MONTHLY_INCOME.toLocaleString("en-IN")}`
      );
    }

    // ---- Rule 1: down payment must be 0 ----
    const down =
      downPayment === undefined || downPayment === "" ? 0 : Number(downPayment);
    if (!Number.isFinite(down) || down !== 0) {
      return fail(res, "Down payment must be 0 for this loan");
    }

    // ---- Rule 4: age 18 to MAX_AGE ----
    const dob = new Date(dateOfBirth);
    if (Number.isNaN(dob.getTime()) || dob > new Date()) {
      return fail(res, "Please provide a valid date of birth");
    }
    const age = calculateAge(dob);
    if (age < MIN_AGE || age > MAX_AGE) {
      return fail(res, `Applicant age must be between ${MIN_AGE} and ${MAX_AGE} years`);
    }

    // ---- Rule 3: email + mobile linked with Aadhaar ----
    const cleanEmail = String(email).trim().toLowerCase();
    if (!EMAIL_REGEX.test(cleanEmail)) {
      return fail(res, "Please provide a valid email address");
    }

    const cleanMobile = String(mobile).replace(/\D/g, "").slice(-10);
    if (!MOBILE_REGEX.test(cleanMobile)) {
      return fail(res, "Please provide a valid 10-digit mobile number");
    }

    const cleanAadhaar = String(aadhaarNumber).replace(/\s|-/g, "");
    if (!AADHAAR_REGEX.test(cleanAadhaar)) {
      return fail(res, "Please provide a valid 12-digit Aadhaar number");
    }

    if (aadhaarLinkedMobile !== true || aadhaarLinkedEmail !== true) {
      return fail(
        res,
        "Your mobile number and email must be linked with your Aadhaar card"
      );
    }

    // ---- Rule 5: job profile ----
    if (!String(jobProfile).trim()) {
      return fail(res, "Please provide your job profile");
    }

    const application = await MedicalLoanApplication.create({
      patientName,
      city,
      treatmentCondition,
      monthlyIncome: income,
      downPayment: 0,
      dateOfBirth: dob,
      age,
      email: cleanEmail,
      mobile: cleanMobile,
      aadhaarLast4: cleanAadhaar.slice(-4), // full number is never stored
      aadhaarLinkedMobile: true,
      aadhaarLinkedEmail: true,
      jobProfile,
      employerName: employerName || "",
      userId: userId || null,
      status: "pending",
    });

    return res.status(201).json({
      success: true,
      message: "Medical loan application submitted successfully",
      data: application,
    });
  } catch (error) {
    console.error("Medical Loan Application Error:", error);

    if (error.name === "ValidationError") {
      const first = Object.values(error.errors)[0];
      return fail(res, first?.message || "Invalid application data");
    }

    return res.status(500).json({
      success: false,
      message: "Failed to submit medical loan application",
      error: error.message,
    });
  }
};

// ADMIN: List applications (?status=pending&search=rahul&page=1&limit=20)
const getAllMedicalLoanApplications = async (req, res) => {
  try {
    const page = Math.max(parseInt(req.query.page) || 1, 1);
    const limit = Math.min(parseInt(req.query.limit) || 20, 100);
    const { status, search } = req.query;

    const filter = {};
    if (status && ALLOWED_STATUSES.includes(status)) filter.status = status;
    if (search) {
      const regex = new RegExp(search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
      filter.$or = [
        { patientName: regex },
        { city: regex },
        { treatmentCondition: regex },
        { email: regex },
        { mobile: regex },
        { jobProfile: regex },
      ];
    }

    const [data, total] = await Promise.all([
      MedicalLoanApplication.find(filter)
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit),
      MedicalLoanApplication.countDocuments(filter),
    ]);

    return res.status(200).json({
      success: true,
      data,
      pagination: { page, limit, total, pages: Math.ceil(total / limit) },
    });
  } catch (error) {
    console.error("Get Medical Loan Applications Error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch medical loan applications",
    });
  }
};

// ADMIN: Get one application
const getMedicalLoanApplicationById = async (req, res) => {
  try {
    const application = await MedicalLoanApplication.findById(req.params.id);

    if (!application) {
      return res
        .status(404)
        .json({ success: false, message: "Application not found" });
    }

    return res.status(200).json({ success: true, data: application });
  } catch (error) {
    return res
      .status(400)
      .json({ success: false, message: "Invalid application id" });
  }
};

// ADMIN: Update status
const updateMedicalLoanStatus = async (req, res) => {
  try {
    const { status } = req.body;
    console.log("PATCH HIT:", req.params.id, req.body);

    if (!ALLOWED_STATUSES.includes(status)) {
      return res.status(400).json({
        success: false,
        message: `Status must be one of: ${ALLOWED_STATUSES.join(", ")}`,
      });
    }

    const application = await MedicalLoanApplication.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    );

    if (!application) {
      return res
        .status(404)
        .json({ success: false, message: "Application not found" });
    }

    return res.status(200).json({ success: true, data: application });
  } catch (error) {
    return res
      .status(400)
      .json({ success: false, message: "Invalid application id" });
  }
};

module.exports = {
  createMedicalLoanApplication,
  getAllMedicalLoanApplications,
  getMedicalLoanApplicationById,
  updateMedicalLoanStatus,
};