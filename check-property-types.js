const mongoose = require("mongoose");
const Property = require("./src/models/property.model");
require("dotenv").config();

// MongoDB connection string - update if needed
const MONGO_URI = process.env.MONGO_URI || "mongodb://localhost:27017/rental";

async function checkPropertyTypes() {
  try {
    // Connect to MongoDB
    await mongoose.connect(MONGO_URI);
    console.log("Connected to MongoDB");

    // Valid property types according to new schema
    const validTypes = ["Apartment", "House", "Villa", "Office", "Room", "Flat", "Shop", "Land", "Commercial Property", "Other"];

    // Find all properties
    const allProperties = await Property.find({});
    console.log(`Found ${allProperties.length} total properties`);

    // Find properties with invalid types
    const invalidProperties = allProperties.filter(prop => !validTypes.includes(prop.type));

    if (invalidProperties.length === 0) {
      console.log("✓ All property types are valid!");
    } else {
      console.log(`\n⚠ Found ${invalidProperties.length} properties with invalid types:`);
      invalidProperties.forEach(prop => {
        console.log(`  - ID: ${prop._id}, Title: ${prop.title}, Type: "${prop.type}"`);
      });
    }

    // Show distribution of property types
    console.log("\nProperty type distribution:");
    const typeCounts = {};
    allProperties.forEach(prop => {
      const type = prop.type || "undefined";
      typeCounts[type] = (typeCounts[type] || 0) + 1;
    });
    Object.entries(typeCounts).forEach(([type, count]) => {
      const isValid = validTypes.includes(type);
      const status = isValid ? "✓" : "✗";
      console.log(`  ${status} ${type}: ${count}`);
    });

    process.exit(0);
  } catch (error) {
    console.error("Error:", error);
    process.exit(1);
  }
}

checkPropertyTypes();
