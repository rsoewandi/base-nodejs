import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import * as UserModel from "../models/user.model.js";

const TOKEN_TTL = "7d";

function fail(res, err, status = 500, publicMsg = "Internal server error") {
  console.error(err);
  res.status(status).json({ error: publicMsg });
}

function signToken(user) {
  return jwt.sign(
    { sub: user.id, email: user.email },
    process.env.JWT_SECRET,
    { expiresIn: TOKEN_TTL }
  );
}

export const register = async (req, res) => {
  try {
    const { email, password } = req.body || {};
    if (!email || !password || password.length < 6) {
      return res.status(400).json({
        error: "Email and password (min 6 chars) are required",
      });
    }

    const existing = await UserModel.findByEmail(email);
    if (existing) {
      return res.status(409).json({ error: "Email already registered" });
    }

    const password_hash = await bcrypt.hash(password, 10);
    const user = await UserModel.create({ email, password_hash });
    const token = signToken(user);

    res.status(201).json({
      token,
      user: { id: user.id, email: user.email },
    });
  } catch (err) {
    fail(res, err);
  }
};

export const login = async (req, res) => {
  try {
    const { email, password } = req.body || {};
    if (!email || !password) {
      return res.status(400).json({ error: "Email and password required" });
    }

    const user = await UserModel.findByEmail(email);
    if (!user || !(await bcrypt.compare(password, user.password_hash))) {
      // Same message for both cases to avoid user enumeration.
      return res.status(401).json({ error: "Invalid credentials" });
    }

    const token = signToken(user);
    res.json({
      token,
      user: { id: user.id, email: user.email },
    });
  } catch (err) {
    fail(res, err);
  }
};

// Protected — requires requireAuth middleware to run first.
export const me = async (req, res) => {
  try {
    const user = await UserModel.findById(req.user.sub);
    if (!user) return res.status(404).json({ error: "User not found" });
    res.json({ id: user.id, email: user.email });
  } catch (err) {
    fail(res, err);
  }
};
