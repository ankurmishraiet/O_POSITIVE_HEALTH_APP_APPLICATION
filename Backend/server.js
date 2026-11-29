require("dotenv").config();

const path = require("path");
const express = require("express");
const cors = require("cors");
const multer = require("multer");
const connectDB = require("./config/db");

// Import routes
const {
  publicRouter,
  adminRouter
} = require('./routes/service/serviceRoutes');
const { patientRouter, adminConsultRouter } = require('./routes/service/consultationroutes');
const adminRoutes = require("./routes/adminRoutes");
const userRoutes = require("./routes/userRoutes");
const insuranceRoutes = require("./routes/insurance/insuranceRoutes");
const medicalLoanRoutes = require("./routes/medical/medicalRoutes");
const communityRoutes = require("./routes/community/communityRoutes");
const feedbackRoutes = require("./routes/community/feedbackRoutes");
const conditionRoutes = require("./routes/conditions/conditionRoutes");
const appointmentRoutes = require("./routes/appointments/appointmentRoutes");

const app = express();

// Middleware
// Middleware
const allowedOrigins = [
  process.env.CLIENT_URL,
  "http://localhost:8081",
   "http://localhost:5173",
  "https://o-positive-health-app-application-1.onrender.com"
].filter(Boolean);

app.use(cors({
  origin: function (origin, callback) {
    if (!origin || allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      callback(new Error("Not allowed by CORS"));
    }
  },
  credentials: true
}));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve uploaded files (insurance documents) so the admin dashboard can open them
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// Test API
app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "O Positive Health API is running",
  });
});

// Register routes
// Specific /api/... routes first, so the generic '/api' (userRoutes) doesn't block them
app.use("/api/admin", adminRoutes);
app.use('/api/services', publicRouter);
app.use('/api/admin/services', adminRouter);

app.use("/api/insurance", insuranceRoutes);
app.use("/api/medical-loan", medicalLoanRoutes);
app.use("/api/community", feedbackRoutes); // feedback first: POST /api/community/feedback
app.use("/api/community", communityRoutes);
app.use("/api/conditions", conditionRoutes);
app.use("/api/appointments", appointmentRoutes);
app.use("/api", userRoutes);

// Multer / upload error handler (must come AFTER routes)
app.use((err, req, res, next) => {
  if (err instanceof multer.MulterError || err.message?.includes("Only PDF")) {
    return res.status(400).json({
      success: false,
      message:
        err.code === "LIMIT_FILE_SIZE"
          ? "File is too large. Maximum size is 5 MB."
          : err.message,
    });
  }
  next(err);
});

// Start server
const startServer = async () => {
  try {
    await connectDB();

    const PORT = process.env.PORT || 5000;

    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  } catch (error) {
    console.error("Server startup failed:", error.message);
    process.exit(1);
  }
};

startServer();