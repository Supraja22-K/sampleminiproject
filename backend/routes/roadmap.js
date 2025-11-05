const express = require("express");
const Roadmap = require("../models/Roadmap");
const { spawn } = require("child_process");

const router = express.Router();

router.post("/", async (req, res) => {
  const { topic } = req.body;

  try {
    // 1️⃣ Try DB match first (case-insensitive)
    // Escape special regex characters like +, *, ?, etc.
    const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

    const data = await Roadmap.findOne({
      topic: { $regex: new RegExp(escapeRegex(topic), "i") }
    });

    if (data) {
      return res.json({ source: "db", roadmap: data.steps });
    }

    // 2️⃣ If not found in DB, call Python ML script
    const pythonProcess = spawn("python", ["backend/ml/predict.py", topic]);

    let predicted = "";

    pythonProcess.stdout.on("data", (data) => {
      predicted += data.toString();
    });

    pythonProcess.on("close", async () => {
      predicted = predicted.trim();

      // Handle no match from ML model
      if (predicted === "NO_MATCH" || !predicted) {
        return res.json({
          message: "No roadmap found for this topic.",
          roadmap: [],
        });
      }

      // Try to fetch predicted topic from DB
      const mlData = await Roadmap.findOne({
        topic: { $regex: new RegExp(predicted, "i") },
      });

      if (!mlData) {
        return res.json({
          message: "No roadmap found for this topic.",
          roadmap: [],
        });
      }

      res.json({
        source: "ml",
        predictedTopic: predicted,
        roadmap: mlData.steps,
      });
    });
  } catch (err) {
    console.error(err);
    res.status(500).send("Server Error");
  }
});

module.exports = router;
