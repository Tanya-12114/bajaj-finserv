const express = require("express");
const cors = require("cors");
const path = require("path");
const { process: processBFHL } = require("./bfhl");

const app = express();
const PORT = process.env.PORT || 3000;

// ─── Middleware ───────────────────────────────────────────────────────────────
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, "frontend")));

// ─── Identity (update these before submission) ────────────────────────────────
const IDENTITY = {
  user_id: "Tanya Sharma_12-11-2004",          // fullname_ddmmyyyy
  email_id: "ts4316@srmist.edu.in",     // your college email
  college_roll_number: "RA2311003030032",      // your roll number
};

// ─── POST /bfhl ───────────────────────────────────────────────────────────────
app.post("/bfhl", (req, res) => {
  const { data } = req.body;

  if (!Array.isArray(data)) {
    return res.status(400).json({ error: "Request body must have a 'data' array." });
  }

  const result = processBFHL(data);

  return res.json({
    user_id: IDENTITY.user_id,
    email_id: IDENTITY.email_id,
    college_roll_number: IDENTITY.college_roll_number,
    hierarchies: result.hierarchies,
    invalid_entries: result.invalid_entries,
    duplicate_edges: result.duplicate_edges,
    summary: result.summary,
  });
});

// ─── Catch-all → serve frontend ───────────────────────────────────────────────
app.get("*", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

app.listen(PORT, () => {
  console.log(`BFHL server running on http://localhost:${PORT}`);
});
