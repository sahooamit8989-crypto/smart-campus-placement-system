import jwt from "jsonwebtoken";
import Recruiter from "../model/recruiterModel.js";

export const protectRecruiter = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({
        success: false,
        message: "No token provided",
      });
    }

    const token = authHeader.split(" ")[1];

    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    const recruiter = await Recruiter.findById(decoded.id).select("-password");

    if (!recruiter) {
      return res.status(401).json({
        success: false,
        message: "Recruiter not found",
      });
    }

    req.user = recruiter; // full recruiter object
    next();

  } catch (error) {
    return res.status(401).json({
      success: false,
      message: "Invalid or expired token",
    });
  }
};