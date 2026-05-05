



import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import connectDB from "./config/db.js";
import adminRouter from "./router/adminRouter.js";
import companyRouter from "./router/companyRoutes.js";
import adminStudentrouter from "./router/adminStudentRoutes.js";
import studentRouter from "./router/studentRouter.js";
import router from "./router/applicatonRouter.js";
import { connectCloudinary } from "./config/cloudinary.js";
import noticerouter from "./router/noticeRouter.js";
import recruiterRouter from "./router/recruiterRouter.js";

dotenv.config();

connectDB();
connectCloudinary();

const app = express();

/* ===== MIDDLEWARE ===== */
app.use(cors());
app.use(express.json());

/* ===== ROUTES ===== */
app.use("/api/admin", adminRouter);
app.use("/api/companies", companyRouter);
app.use("/api/adminstudent", adminStudentrouter);
app.use("/api/student", studentRouter);
app.use("/api/apply", router);
app.use("/api/notice", noticerouter);

app.use("/api/recruiter",recruiterRouter );


/* ===== TEST ROUTE ===== */
app.get("/", (req, res) => {
  res.send("Server is running 🚀");
});

/* ===== SERVER ===== */
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`✅ Server running on port ${PORT}`);
});
