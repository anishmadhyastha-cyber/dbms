import { Router } from "express";
import { uploadImage } from "../middleware/upload.js";

const router = Router();

// POST /api/upload
router.post("/", (req, res) => {
  uploadImage.single("file")(req, res, (err) => {
    if (err) {
      return res.status(400).json({ error: err.message });
    }
    if (!req.file) {
      return res.status(400).json({ error: "No image file uploaded" });
    }
    const baseUrl = `${req.protocol}://${req.get("host")}`;
    res.status(201).json({
      url: `${baseUrl}/uploads/${req.file.filename}`,
      filename: req.file.filename,
    });
  });
});

export default router;
