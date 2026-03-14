import express from "express";
import { signup, login, logout } from "../controllers/admin.controller.js";

const router = express.Router();

// Admin Signup
router.post("/signup", signup);

// Admin Login
router.post("/login", login);

// Admin Logout
router.post("/logout", logout);

export default router;