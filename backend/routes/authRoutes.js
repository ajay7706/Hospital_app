const express = require("express");
const router = express.Router();

const { signup, login, createBranchStaff, getBranchStaff, forgotPasswordSendOTP, resetPassword, updateProfile } = require("../controllers/authController");
const { protect, isHospital } = require("../middlewares/authMiddleware");
const { upload } = require("../config/cloudinary");

router.post("/signup", signup);
router.post("/login", login);
router.put("/profile", protect, upload.single("image"), updateProfile);
router.post("/create-branch-staff", protect, isHospital, createBranchStaff);
router.get("/branch-staff", protect, isHospital, getBranchStaff);
router.post("/forgot-password-otp", forgotPasswordSendOTP);
router.post("/reset-password", resetPassword);

module.exports = router;