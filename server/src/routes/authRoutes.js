import express from "express";
import mongoose from "mongoose";

import { requireAuth, signAuthToken } from "../middleware/authMiddleware.js";
import { Tenant } from "../models/Tenant.js";
import { User } from "../models/User.js";
import { createMemoryUser, findMemoryUserByEmail, getMemoryUserProfile } from "../seed.js";
import { hashPassword, verifyPassword } from "../services/passwordService.js";

const router = express.Router();

function slugify(value) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

function publicUser(user, tenantName) {
  return {
    id: String(user._id),
    name: user.name,
    email: user.email,
    role: user.role,
    tenantId: String(user.tenantId),
    tenantName
  };
}

router.post("/signup", async (req, res, next) => {
  try {
    const { name, email, password, tenantName } = req.body;

    if (!name || !email || !password || !tenantName) {
      res.status(400).json({ message: "Name, email, password, and organization are required." });
      return;
    }

    if (password.length < 6) {
      res.status(400).json({ message: "Password must be at least 6 characters." });
      return;
    }

    if (mongoose.connection.readyState !== 1) {
      if (findMemoryUserByEmail(email)) {
        res.status(409).json({ message: "Email is already registered." });
        return;
      }

      const user = createMemoryUser({ name, email, password, tenantName });
      const token = signAuthToken(user);
      res.status(201).json({ token, user: publicUser(user, tenantName) });
      return;
    }

    const existing = await User.findOne({ email: email.toLowerCase() });
    if (existing) {
      res.status(409).json({ message: "Email is already registered." });
      return;
    }

    const slugBase = slugify(tenantName);
    const slug = `${slugBase}-${Date.now().toString(36)}`;
    const tenant = await Tenant.create({ name: tenantName, slug });
    const user = await User.create({
      name,
      email,
      passwordHash: hashPassword(password),
      tenantId: tenant._id,
      role: "owner"
    });

    const token = signAuthToken(user);
    res.status(201).json({ token, user: publicUser(user, tenant.name) });
  } catch (error) {
    next(error);
  }
});

router.post("/login", async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      res.status(400).json({ message: "Email and password are required." });
      return;
    }

    if (mongoose.connection.readyState !== 1) {
      const user = findMemoryUserByEmail(email);
      if (!user || !verifyPassword(password, user.passwordHash)) {
        res.status(401).json({ message: "Invalid email or password." });
        return;
      }

      const token = signAuthToken(user);
      res.json({ token, user: publicUser(user, user.tenantName) });
      return;
    }

    const user = await User.findOne({ email: email.toLowerCase() }).populate("tenantId");
    if (!user || !verifyPassword(password, user.passwordHash)) {
      res.status(401).json({ message: "Invalid email or password." });
      return;
    }

    const token = signAuthToken(user);
    res.json({ token, user: publicUser(user, user.tenantId.name) });
  } catch (error) {
    next(error);
  }
});

router.get("/me", requireAuth, async (req, res, next) => {
  try {
    if (mongoose.connection.readyState !== 1) {
      const profile = getMemoryUserProfile(req.user.sub);
      res.json({ user: profile });
      return;
    }

    const user = await User.findById(req.user.sub).populate("tenantId");
    if (!user) {
      res.status(404).json({ message: "User not found." });
      return;
    }

    res.json({ user: publicUser(user, user.tenantId.name) });
  } catch (error) {
    next(error);
  }
});

export default router;

