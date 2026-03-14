import express from "express";
import dotenv from "dotenv";
import mongoose from "mongoose";
import fileUpload from "express-fileupload";
import { v2 as cloudinary } from "cloudinary";

import courseRoute from "./routes/course.route.js";
import userRoute from "./routes/user.route.js";
import adminRoute from "./routes/admin.route.js";

dotenv.config();

const app = express();

const PORT = process.env.PORT || 4001;
const DBURI = process.env.MongoDBURL;


// Middleware
app.use(express.json());

app.use(
  fileUpload({
    useTempFiles: true,
    tempFileDir: "/tmp/"
  })
);


// MongoDB Connection
const connectDB = async () => {
  try {
    await mongoose.connect(DBURI);
    console.log("✅ Connected to MongoDB");
  } catch (error) {
    console.log("❌ Database connection error:", error);
    process.exit(1);
  }
};

connectDB();


// Cloudinary Configuration
cloudinary.config({
  cloud_name: process.env.cloud_name,
  api_key: process.env.api_key,
  api_secret: process.env.api_secret
});


// Routes
app.use("/api/v1/course", courseRoute);
app.use("/api/v1/user", userRoute);
app.use("/api/v1/admin", adminRoute);


// Server Start
app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});