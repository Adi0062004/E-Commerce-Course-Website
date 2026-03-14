import jwt from "jsonwebtoken";
import config from "../config.js";

const userMiddleware = (req, res, next) => {

  const authHeader = req.headers.authorization;

  // Check if Authorization header exists
  if (!authHeader || !authHeader.startsWith("Bearer")) {
    return res.status(401).json({
      message: "No token provided"
    });
  }

  const token = authHeader.split(" ")[1];

  try {

    const decoded = jwt.verify(token, config.JWT_USER_PASSWORD);

    req.userId = decoded.id;

    next();

  } catch (error) {

    console.log(error);

    res.status(401).json({
      message: "Invalid or expired token"
    });

  }

};

export default userMiddleware;