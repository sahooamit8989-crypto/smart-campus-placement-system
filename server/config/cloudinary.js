import { v2 as cloudinary } from "cloudinary";
import streamifier from "streamifier";

/* ===========================
   CONNECT CLOUDINARY
=========================== */
const connectCloudinary = () => {
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
    secure: true,
  });

  console.log("✅ Cloudinary connected");
};

/* ===========================
   UPLOAD BUFFER TO CLOUDINARY
=========================== */
const uploadToCloudinary = (buffer, folder = "resumes") => {
  return new Promise((resolve, reject) => {

    const uploadStream = cloudinary.uploader.upload_stream(
      {
        folder,
        resource_type: "auto", // ✅ BEST (handles PDF + images)
        use_filename: true,
        unique_filename: true,
      },
      (error, result) => {
        if (error) {
          console.error("❌ Upload Error:", error);
          return reject(error);
        }

        if (!result) {
          return reject(new Error("Upload failed"));
        }

        console.log("✅ Uploaded URL:", result.secure_url);

        resolve({
          public_id: result.public_id,
          secure_url: result.secure_url,
          format: result.format,
          resource_type: result.resource_type,
        });
      }
    );

    streamifier.createReadStream(buffer).pipe(uploadStream);
  });
};

export { cloudinary, connectCloudinary, uploadToCloudinary };