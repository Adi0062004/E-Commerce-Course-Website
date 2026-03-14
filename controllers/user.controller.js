import bcrypt from "bcrypt";
import * as z from "zod";
import jwt from "jsonwebtoken";
import config from "../config.js";

import { User } from "../models/user.model.js";
import { Purchase } from "../models/purchase.model.js";
import { Course } from "../models/course.model.js";



// USER SIGNUP
export const signup = async (req, res) => {

  const userSchema = z.object({
    firstName: z.string().min(3),
    lastName: z.string().min(3),
    email: z.string().email(),
    password: z.string().min(8, {
      message: "Password should be at least 8 characters"
    })
  });

  const validateData = userSchema.safeParse(req.body);

  if (!validateData.success) {
    return res.status(400).json({
      errors: validateData.error.issues.map(err => err.message)
    });
  }

  const { firstName, lastName, email, password } = validateData.data;

  try {

    const existingUser = await User.findOne({ email });

    if (existingUser) {
      return res.status(400).json({
        message: "User already exists"
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await User.create({
      firstName,
      lastName,
      email,
      password: hashedPassword
    });

    res.status(201).json({
      message: "User successfully signed up",
      user
    });

  } catch (error) {

    console.log(error);

    res.status(500).json({
      message: "Error while signing up",
      error: error.message
    });

  }
};



// USER LOGIN
export const login = async (req, res) => {

  const { email, password } = req.body;

  try {

    const user = await User.findOne({ email });

    if (!user) {
      return res.status(401).json({
        message: "Invalid email or password"
      });
    }

    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      return res.status(401).json({
        message: "Invalid email or password"
      });
    }

    const token = jwt.sign(
      {
        id: user._id
      },
      config.JWT_USER_PASSWORD,
      {
        expiresIn: "1d"
      }
    );

    const cookieOptions = {
      expires: new Date(Date.now() + 24 * 60 * 60 * 1000),
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "Strict"
    };

    res.cookie("jwt", token, cookieOptions);

    res.status(200).json({
      message: "Login successful"
    });

  } catch (error) {

    console.log(error);

    res.status(500).json({
      message: "Error while signing in",
      error: error.message
    });

  }
};



// USER LOGOUT
export const logout = async (req, res) => {

  try {

    res.clearCookie("jwt");

    res.status(200).json({
      message: "Logout successful"
    });

  } catch (error) {

    console.log(error);

    res.status(500).json({
      message: "Error during logout"
    });

  }
};



// GET PURCHASED COURSES
export const purchasedCourses = async (req, res) => {

  const userId = req.userId;

  try {

    const purchases = await Purchase.find({ userId });

    const purchasedCoursesId = purchases.map(p => p.courseId);

    const courseData = await Course.find({
      _id: { $in: purchasedCoursesId }
    });

    res.status(200).json({
      message: "Purchased courses fetched successfully",
      total: courseData.length,
      courses: courseData
    });

  } catch (error) {

    console.log(error);

    res.status(500).json({
      message: "Error while fetching purchased courses",
      error: error.message
    });

  }
};