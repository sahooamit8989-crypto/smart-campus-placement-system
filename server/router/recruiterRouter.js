import express from "express";
import {
  createRecruiter,
  getRecruiterApplications,
  loginRecruiter,
  updateApplicationStatusByRecruiter,
} from "../controller/recruiteradmin.js";


import { protectRecruiter } from "../middleware/auth.js";

const recruiterRouter = express.Router();

// ➤ Admin creates recruiter
recruiterRouter.post("/create", createRecruiter);

// ➤ Recruiter login
recruiterRouter.post("/login", loginRecruiter);

// ➤ Recruiter view own company applications
recruiterRouter.get(
  "/applications",
  protectRecruiter,
  getRecruiterApplications
);

// ➤ Recruiter update status (only own company)
recruiterRouter.put(
  "/applications/:id",
  protectRecruiter,
  updateApplicationStatusByRecruiter
);

export default recruiterRouter;
