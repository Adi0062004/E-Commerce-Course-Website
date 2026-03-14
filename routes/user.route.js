import express from "express";
import { signup, login, logout, purchasedCourses } from "../controllers/user.controller.js";
import userMiddleware from "../middlewares/user.mid.js";

const router = express.Router();

// User Signup
router.post("/signup", signup);

// User Login
router.post("/login", login);

// User Logout
router.post("/logout", logout);

// Get Purchased Courses (Protected)
router.get("/purchased", userMiddleware, purchasedCourses);

export default router;