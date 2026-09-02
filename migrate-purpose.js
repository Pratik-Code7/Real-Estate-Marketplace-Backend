const mongoose = require("mongoose");
const Property = require("./src/models/property.model");
require("dotenv").config();

// MongoDB connection string - update if needed
const MONGO_URI = process.env.MONGO_URI || "mongodb://localhost:27017/rental";

async function migratePurpose() {
  try {
    // Connect to MongoDB
    await mongoose.connect(MONGO_URI);
    console.log("Connected to MongoDB");

    // Find all properties without purpose field
    const propertiesWithoutPurpose = await Property.find({ purpose: { $exists: false } });
    console.log(`Found ${propertiesWithoutPurpose.length} properties without purpose field`);

    if (propertiesWithoutPurpose.length === 0) {
      console.log("No properties need migration. All done!");
      process.exit(0);
    }

    // Update each property
    let updated = 0;
    for (const property of propertiesWithoutPurpose) {
      let purpose = "Rent"; // default

      if (property.status === "For Rent") {
        purpose = "Rent";
      } else if (property.status === "For Sale") {
        purpose = "Buy"; // For Sale properties are for buyers
      }

      await Property.findByIdAndUpdate(property._id, { purpose });
      updated++;
      console.log(`Updated property ${property._id}: ${property.title} -> purpose: ${purpose}`);
    }

    console.log(`\nMigration complete! Updated ${updated} properties.`);
    process.exit(0);
  } catch (error) {
    console.error("Migration error:", error);
    process.exit(1);
  }
}

migratePurpose();
