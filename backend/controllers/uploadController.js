import { upload } from "../middleware/uploadMiddleware.js";

export const uploadImage = (req, res) => {
  upload.single("image")(req, res, (err) => {
    if (err) {
      return res.status(400).json({ message: err.message || "Upload failed" });
    }
    if (!req.file) {
      return res.status(400).json({ message: "No image file provided" });
    }
    res.status(201).json({ imageUrl: `/uploads/${req.file.filename}` });
  });
};
