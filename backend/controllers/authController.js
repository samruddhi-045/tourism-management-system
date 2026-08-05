import jwt from "jsonwebtoken";
import User from "../models/User.js";

// Helper to generate a JWT for a given user id
const generateToken = (userId) => {
  return jwt.sign({ id: userId }, process.env.JWT_SECRET, {
    expiresIn: "7d",
  });
};

// Helper to send the token as an httpOnly cookie
const sendTokenCookie = (res, token) => {
  // Base the cookie's Secure/SameSite attributes on whether this specific
  // request actually arrived over HTTPS (req.secure, accurate behind a
  // trusted proxy like Render's) rather than NODE_ENV, since PaaS hosts
  // don't reliably set NODE_ENV=production themselves. A cross-site
  // frontend (e.g. Vercel calling a Render API) needs SameSite=None +
  // Secure or the browser silently drops the cookie on every request.
  const isSecure = res.req.secure;
  res.cookie("token", token, {
    httpOnly: true,
    secure: isSecure,
    sameSite: isSecure ? "none" : "lax",
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });
};

export const register = async (req, res) => {
  try {
    const { name, email, password, phone } = req.body;

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: "Email already registered" });
    }

    const user = await User.create({ name, email, password, phone });

    const token = generateToken(user._id);
    sendTokenCookie(res, token);

    res.status(201).json({
      message: "Registered successfully",
      user: { id: user._id, name: user.name, email: user.email, role: user.role },
    });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

export const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(400).json({ message: "Invalid credentials" });
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(400).json({ message: "Invalid credentials" });
    }

    const token = generateToken(user._id);
    sendTokenCookie(res, token);

    res.status(200).json({
      message: "Logged in successfully",
      user: { id: user._id, name: user.name, email: user.email, role: user.role },
    });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

export const logout = (req, res) => {
  // clearCookie must be called with the same attributes the cookie was set
  // with (sameSite/secure), or browsers won't recognize it as the same
  // cookie and it won't actually get removed.
  res.clearCookie("token", {
    httpOnly: true,
    secure: req.secure,
    sameSite: req.secure ? "none" : "lax",
  });
  res.status(200).json({ message: "Logged out successfully" });
};

export const getMe = async (req, res) => {
  res.status(200).json({ user: req.user });
};