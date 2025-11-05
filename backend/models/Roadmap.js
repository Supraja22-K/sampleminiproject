const mongoose = require("mongoose");

const roadmapSchema = new mongoose.Schema({
  topic: { type: String, required: true },
  steps: { type: [String], required: true },
});

module.exports = mongoose.model("Roadmap", roadmapSchema);
