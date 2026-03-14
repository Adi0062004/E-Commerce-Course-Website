import bcrypt from "bcrypt";
import * as z from "zod";
import jwt from "jsonwebtoken";
import config from "../config.js";
import { Admin } from "../models/admin.model.js";


// ADMIN SIGNUP
export const signup = async (req, res) => {

  const adminSchema = z.object({
    firstName: z.string().min(3),
    lastName: z.string().min(3),
    email: z.string().email(),
    password: z.string().min(8, {
      message: "Password should be at least 8 characters"
    })
  });

  const validateData = adminSchema.safeParse(req.body);

  if (!validateData.success) {
    return res.status(400).json({
      errors: validateData.error.issues.map(err => err.message)
    });
  }

  const { firstName, lastName, email, password } = validateData.data;

  try {

    const existingAdmin = await Admin.findOne({ email });

    if (existingAdmin) {
      return res.status(400).json({
        message: "Admin already exists"
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const admin = await Admin.create({
      firstName,
      lastName,
      email,
      password: hashedPassword
    });

    res.status(201).json({
      message: "Admin successfully signed up",
      admin
    });

  } catch (error) {
    console.log(error);

    res.status(500).json({
      message: "Error while signing up",
      error: error.message
    });
  }
};



// ADMIN LOGIN
export const login = async (req, res) => {

  const { email, password } = req.body;

  try {

    const admin = await Admin.findOne({ email });

    if (!admin) {
      return res.status(401).json({
        message: "Invalid email or password"
      });
    }

    const isMatch = await bcrypt.compare(password, admin.password);

    if (!isMatch) {
      return res.status(401).json({
        message: "Invalid email or password"
      });
    }

    // JWT token
    const token = jwt.sign(
      {
        id: admin._id
      },
      config.JWT_ADMIN_PASSWORD,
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



// ADMIN LOGOUT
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