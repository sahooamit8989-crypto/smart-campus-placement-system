
import { uploadToCloudinary } from "../config/cloudinary.js";
import Application from "../model/ApplicationModel.js";
import Student from "../model/studentModel.js";
import { sendEmail } from "../service/emailService.js";






// /* ================= GET STUDENT APPLICATIONS ================= */
export const getStudentApplications = async (req, res) => {
  try {
    const { studentId } = req.params;
    if (!studentId) return res.status(400).json({ success: false, message: "Student ID is required" });

    const applications = await Application.find({ student: studentId })
      .populate("company", "companyName role package")
      .sort({ createdAt: -1 });

    res.status(200).json({ success: true, applications });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const applyForCompany = async (req, res) => {
  try {
    const {
      fullname,
      email,
      registrationNumber,
      branch,
      cgpa,
      companyId,
    } = req.body;

    // ✅ Validation
    if (
      !fullname ||
      !email ||
      !registrationNumber ||
      !branch ||
      !cgpa ||
      !companyId
    ) {
      return res.status(400).json({
        success: false,
        message: "All fields are required",
      });
    }

    // ✅ File check
    if (!req.file || !req.file.buffer) {
      return res.status(400).json({
        success: false,
        message: "Resume is required",
      });
    }

    // ✅ Find student
    const student = await Student.findOne({ rollNo: registrationNumber });
    if (!student) {
      return res.status(404).json({
        success: false,
        message: "Student not found",
      });
    }

     // 🔥 UPLOAD TO CLOUDINARY (FINAL FIX)
    

    const result = await uploadToCloudinary(req.file.buffer);

    // ✅ Save application
    const application = await Application.create({
      student: student._id,
      company: companyId,
      studentDetails: {
        name: fullname,
        email,
        rollNo: registrationNumber,
        branch,
        cgpa,
        resume: result.secure_url,
      },
      status: "Applied",
    });

    // ✅ Populate company details
    const populatedApplication = await Application.findById(
      application._id
    ).populate("company", "companyName role package");

    // ✅ Send Email
    await sendEmail({
      to: email,
      subject: `Application Confirmation – ${populatedApplication.company.companyName}`,
      message: `
        <div style="font-family: Arial, sans-serif;">
          <h2>Application Received</h2>
          <p>Dear ${fullname},</p>
          <p>
            Your application for 
            <strong>${populatedApplication.company.role}</strong> at 
            <strong>${populatedApplication.company.companyName}</strong>
            has been successfully submitted.
          </p>
          <p>
            <strong>Package:</strong> ${
              populatedApplication.company.package || "As per company norms"
            } LPA
          </p>
          <br/>
          <p>Placement Cell</p>
        </div>
      `,
    });

    // ✅ Response
    res.status(201).json({
      success: true,
      message: "Application submitted successfully",
      application,
    });

  } catch (error) {
    console.error("❌ Apply Error:", error.message);
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};











/* ================= UPDATE STATUS ================= */
export const updateApplicationStatus = async (req, res) => {
  try {
    const { status, remarks } = req.body;

    if (!status) {
      return res
        .status(400)
        .json({ success: false, message: "Status is required" });
    }

    const application = await Application.findById(req.params.id).populate(
      "company",
      "companyName role"
    );

    if (!application) {
      return res
        .status(404)
        .json({ success: false, message: "Application not found" });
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
    console.error("Update Error:", error.message);
    res.status(500).json({ success: false, message: error.message });
  }
};

/* ================= DELETE ================= */
export const deleteApplication = async (req, res) => {
  try {
    const application = await Application.findById(req.params.id);

    if (!application) {
      return res
        .status(404)
        .json({ success: false, message: "Application not found" });
    }

    await application.deleteOne();

    res.status(200).json({
      success: true,
      message: "Application deleted successfully",
    });
  } catch (error) {
    console.error("Delete Error:", error.message);
    res.status(500).json({ success: false, message: error.message });
  }
};

/* ================= GET ALL ================= */
export const getAllApplications = async (req, res) => {
  try {
    const applications = await Application.aggregate([
      {
        $lookup: {
          from: "companies",
          localField: "company",
          foreignField: "_id",
          as: "company",
        },
      },
      { $unwind: "$company" },
      { $sort: { "company.companyName": 1 } },
    ]);

    res.status(200).json({
      success: true,
      applications,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
