const cloudinary = require("../config/cloudanary");

const uploadImage = async (req, res) => {
  try {
    console.log("FILES:", req.files);

    if (!req.files || req.files.length === 0) {
      return res.status(400).json({
        success: false,
        message: "No images uploaded",
      });
    }

    const imageUrls = [];

    for (const file of req.files) {
      const result = await cloudinary.uploader.upload(file.path, {
        folder: "Rent_UI",
      });

      imageUrls.push({
        url: result.secure_url,
        publicId: result.public_id,
      });
    }

    res.status(200).json({
      success: true,
      imageUrls,
    });
  } catch (error) {
    console.log("UPLOAD ERROR:", error);

    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

module.exports = { uploadImage };
