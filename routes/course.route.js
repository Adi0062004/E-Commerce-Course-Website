import express from "express";

import {
  buyCourse,
  courseDetails,
  createCourse,
  deleteCourse,
  getCourses,
  updateCourse
} from "../controllers/course.controller.js";

import userMiddleware from "../middlewares/user.mid.js";
import adminMiddleware from "../middlewares/admin.mid.js";

const router = express.Router();


// Admin routes
router.post("/create", adminMiddleware, createCourse);
router.put("/update/:courseId", adminMiddleware, updateCourse);
router.delete("/delete/:courseId", adminMiddleware, deleteCourse);


// Public routes
router.get("/getall", getCourses);
router.get("/getone/:courseId", courseDetails);


// User route
router.post("/buy/:courseId", userMiddleware, buyCourse);


export default router;