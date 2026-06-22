const User = require("../model/User");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken")
const sendemail = require("../utils/sendemail");

const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECERT, {
    expiresIn: "30d",
  });
};

const generateOtp = () => {
  return Math.floor(100000 + Math.random() * 900000).toString();
};

const sendOtpEmail = async (email, otp) => {
  const message = `Your verification OTP is ${otp}. It expires in 10 minutes.`;
  await sendemail(email, "Verify your email", message);
};

// Register a new user
const registerUser = async (req, res) => {
  const { name, email, password } = req.body;

  try {
    const existinguser = await User.findOne({ email });
    if (existinguser) {
      return res.status(400).json({ error: "User already exists" });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const otp = generateOtp();
    const otpExpire = Date.now() + 10 * 60 * 1000;

    const newUser = await User.create({
      name,
      email,
      password: hashedPassword,
      verified: false,
      otp,
      otpExpire,
    });

    if (newUser) {
      await sendOtpEmail(email, otp);
      return res.status(201).json({
        _id: newUser._id,
        name: newUser.name,
        email: newUser.email,
        message: "Registration successful. Check your email for the OTP.",
      });
    } else {
      return res.status(400).json({ error: "Invalid user data" });
    }
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
};
//login user const
// Login user
const loginUser = async (req, res) => {
  const { email, password } = req.body;

  try {
    console.log("Email:", email);

    const newUser = await User.findOne({ email });
    console.log("User Found:", newUser);

    if (newUser && (await bcrypt.compare(password, newUser.password))) {
      if (!newUser.verified) {
        return res.status(401).json({ message: "Please verify your email with OTP before logging in." });
      }

      console.log("Password Matched");

      res.json({
        _id: newUser._id,
        name: newUser.name,
        email: newUser.email,
        role: newUser.role,
        token: generateToken(newUser._id),
      });
    } else {
      res.status(400).json({ message: "Invalid email or password" });
    }
  } catch (error) {
    console.log("LOGIN ERROR:", error);
    res.status(500).json({ message: error.message });
  }
};

const verifyOtp = async (req, res) => {
  const { email, otp } = req.body;

  try {
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    if (user.verified) {
      return res.status(400).json({ message: "Email already verified" });
    }

    if (!user.otp || !user.otpExpire || user.otpExpire < Date.now()) {
      return res.status(400).json({ message: "OTP has expired. Please register again or request a new OTP." });
    }

    if (user.otp !== otp) {
      return res.status(400).json({ message: "Invalid OTP" });
    }

    user.verified = true;
    user.otp = undefined;
    user.otpExpire = undefined;
    await user.save();

    res.json({
      message: "Email verified successfully",
      token: generateToken(user._id),
      _id: user._id,
      email: user.email,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getusers = async (req,res) => {
  try {
    const users= await User.find({}).select('-password')
    res.json(users);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
}




module.exports = {
  registerUser,
  loginUser,
  verifyOtp,
  getusers,
};