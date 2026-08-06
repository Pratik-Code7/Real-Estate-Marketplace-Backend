const express = require("express");
const router = express.Router();

const upload = require("../middleware/upload.middleware");
const { uploadImage } = require("../controllers/upload.controller");

// POST /api/upload
router.post("/upload", upload.array("images", 10), uploadImage);
module.exports = router;
