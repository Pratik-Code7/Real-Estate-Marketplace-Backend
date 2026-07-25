const express = require("express");
const { searchProperties } = require("../controllors/listing.controller");

const router = express.Router();

router.get("/search", searchProperties);

module.exports = router;
