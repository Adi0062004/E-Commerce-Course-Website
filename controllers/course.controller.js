import { Course } from "../models/course.model.js";
import { Purchase } from "../models/purchase.model.js";
import { v2 as cloudinary } from "cloudinary";


// CREATE COURSE (Admin)
export const createCourse = async (req, res) => {

  try {

    const { title, description, price } = req.body;

    if (!req.files || !req.files.image) {
      return res.status(400).json({
        message: "Course image is required"
      });
    }

    const image = req.files.image;

    const uploadImage = await cloudinary.uploader.upload(
      image.tempFilePath
    );

    const course = await Course.create({
      title,
      description,
      price,
      image: uploadImage.secure_url
    });

    res.status(201).json({
      message: "Course created successfully",
      course
    });

  } catch (error) {

    console.log(error);

    res.status(500).json({
      message: "Error while creating course",
      error: error.message
    });

  }
};



// UPDATE COURSE (Admin)
export const updateCourse = async (req, res) => {

  try {

    const { courseId } = req.params;

    const course = await Course.findByIdAndUpdate(
      courseId,
      req.body,
      { new: true }
    );

    if (!course) {
      return res.status(404).json({
        message: "Course not found"
      });
    }

    res.status(200).json({
      message: "Course updated successfully",
      course
    });

  } catch (error) {

    console.log(error);

    res.status(500).json({
      message: "Error while updating course",
      error: error.message
    });

  }
};



// DELETE COURSE (Admin)
export const deleteCourse = async (req, res) => {

  try {

    const { courseId } = req.params;

    const course = await Course.findByIdAndDelete(courseId);

    if (!course) {
      return res.status(404).json({
        message: "Course not found"
      });
    }

    res.status(200).json({
      message: "Course deleted successfully"
    });

  } catch (error) {

    console.log(error);

    res.status(500).json({
      message: "Error while deleting course",
      error: error.message
    });

  }
};



// GET ALL COURSES
export const getCourses = async (req, res) => {

  try {

    const courses = await Course.find();

    res.status(200).json({
      total: courses.length,
      courses
    });

  } catch (error) {

    console.log(error);

    res.status(500).json({
      message: "Error fetching courses",
      error: error.message
    });

  }
};



// GET SINGLE COURSE
export const courseDetails = async (req, res) => {

  try {

    const { courseId } = req.params;

    const course = await Course.findById(courseId);

    if (!course) {
      return res.status(404).json({
        message: "Course not found"
      });
    }

    res.status(200).json({
      course
    });

  } catch (error) {

    console.log(error);

    res.status(500).json({
      message: "Error fetching course details",
      error: error.message
    });

  }
};



// BUY COURSE (User)
export const buyCourse = async (req, res) => {

  try {

    const userId = req.userId;
    const { courseId } = req.params;

    const course = await Course.findById(courseId);

    if (!course) {
      return res.status(404).json({
        message: "Course not found"
      });
    }

    const existingPurchase = await Purchase.findOne({
      userId,
      courseId
    });

    if (existingPurchase) {
      return res.status(400).json({
        message: "Course already purchased"
      });
    }

    const purchase = await Purchase.create({
      userId,
      courseId
    });

    res.status(200).json({
      message: "Course purchased successfully",
      purchase
    });

  } catch (error) {

    console.log(error);

    res.status(500).json({
      message: "Error while purchasing course",
      error: error.message
    });

  }
};