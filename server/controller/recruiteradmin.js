import Company from "../model/companyModel.js";
import Recruiter from "../model/recruiterModel.js";
import Application from "../model/ApplicationModel.js";
import { sendEmail } from "../service/emailService.js";

import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";


export const createRecruiter = async (req, res) => {
  try {
    const { companyName, email, password } = req.body;

    const existing = await Recruiter.findOne({ email });
    if (existing) {
      return res.status(400).json({ message: "Recruiter already exists" });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const recruiter = await Recruiter.create({
      companyName,
      email,
      password: hashedPassword,
    });

    /* ================= SEND EMAIL TO RECRUITER ================= */
    await sendEmail({
      to: email,
      subject: "Recruiter Account Created – Campus Placement System",
      message: `
        <div style="font-family: Arial, sans-serif; line-height: 1.6;">
          <h2 style="color:#2c3e50;">Recruiter Account Created</h2>

          <p>Dear Recruiter,</p>

          <p>
            Your recruiter account has been successfully created by the admin.
            You can now log in to the system using the credentials below:
          </p>

          <p><strong>Company Name:</strong> ${companyName}</p>
          <p><strong>Email:</strong> ${email}</p>
          <p><strong>Password:</strong> ${password}</p>

          

          <br/>

          <p>Regards,</p>
          <p><strong>Placement Cell</strong></p>
        </div>
      `,
    });

    /* ========================================================== */

    res.status(201).json({
      message: "Recruiter created successfully",
      recruiter,
    });

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
/* ================= LOGIN ================= */
export const loginRecruiter = async (req, res) => {
  try {
    const { email, password } = req.body;

    const recruiter = await Recruiter.findOne({ email });
    if (!recruiter) {
      return res.status(404).json({ message: "Recruiter not found" });
    }

    const isMatch = await bcrypt.compare(password, recruiter.password);
    if (!isMatch) {
      return res.status(400).json({ message: "Invalid credentials" });
    }

    const token = jwt.sign(
      { id: recruiter._id },
      process.env.JWT_SECRET,
      { expiresIn: "1d" }
    );

    res.status(200).json({
      message: "Login successful",
      token,
      recruiter,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/* ================= GET APPLICATIONS (FILTERED) ================= */
export const getRecruiterApplications = async (req, res) => {
  try {
    const recruiterId = req.user.id;

    const recruiter = await Recruiter.findById(recruiterId);
    if (!recruiter) {
      return res.status(404).json({
        success: false,
        message: "Recruiter not found",
      });
    }

    const company = await Company.findOne({
      companyName: recruiter.companyName,
    });

    if (!company) {
      return res.status(404).json({
        success: false,
        message: "Company not found",
      });
    }

    const applications = await Application.find({
      company: company._id,
    })
      .populate("company", "companyName role package")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      company: company.companyName,
      total: applications.length,
      applications,
    });

  } catch (error) {
    console.error("Recruiter Get Error:", error.message);
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

/* ================= UPDATE STATUS ================= */
export const updateApplicationStatusByRecruiter = async (req, res) => {
  try {
    const { status, remarks } = req.body;
    const recruiterId = req.user.id;

    if (!status) {
      return res.status(400).json({
        success: false,
        message: "Status is required",
      });
    }

    const recruiter = await Recruiter.findById(recruiterId);
    const company = await Company.findOne({
      companyName: recruiter.companyName,
    });

    const application = await Application.findById(req.params.id).populate(
      "company",
      "companyName role"
    );

    if (!application) {
      return res.status(404).json({
        success: false,
        message: "Application not found",
      });
    }

    // ✅ SECURITY CHECK
    if (application.company._id.toString() !== company._id.toString()) {
      return res.status(403).json({
        success: false,
        message: "Not authorized for this application",
      });
    }

    application.status = status;
    application.remarks = remarks || "";
    await application.save();

    await sendEmail({
      to: application.studentDetails.email,
      subject: `Application Status Update – ${application.company.companyName}`,
      message: `
        <div style="font-family: Arial;">
          <h2>Status Update</h2>
          <p>Dear ${application.studentDetails.name},</p>
          <p>
            Your application for 
            <strong>${application.company.role}</strong> at 
            <strong>${application.company.companyName}</strong> 
            has been updated.
          </p>
          <p><strong>Status:</strong> ${status}</p>
          ${remarks ? `<p><strong>Remarks:</strong> ${remarks}</p>` : ""}
          <br/>
          <p>Placement Cell</p>
        </div>
      `,
    });

    res.status(200).json({
      success: true,
      message: "Status updated successfully",
      application,
    });

  } catch (error) {
    console.error("Recruiter Update Error:", error.message);
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};