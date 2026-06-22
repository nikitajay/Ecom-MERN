const express = require("express");
const router = express.Router();

const {protect} = require("../middleware/authmiddleware");
const { registerUser, loginUser, verifyOtp, getusers } = require("../controllers/authController");
const { admin } = require("../middleware/adminmiddleware");


router.post('/register', registerUser);
router.post('/verify-otp', verifyOtp);
router.post('/login', loginUser);
router.get("/User",protect, admin, getusers);

module.exports = router;