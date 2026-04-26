// ╔══════════════════════════════════════════════════════════════╗
// ║  backend/server.js — Express API for DataLens Dashboard      ║
// ║  npm install express cors dotenv bcryptjs jsonwebtoken pg    ║
// ╚══════════════════════════════════════════════════════════════╝

const express = require("express");
const cors = require("cors");
require("dotenv").config();

const app = express();
app.use(cors({ origin: process.env.FRONTEND_URL || "http://localhost:5173" }));
app.use(express.json());

// ── Auth middleware ──────────────────────────────────────────────
const jwt = require("jsonwebtoken");
const authenticate = (req, res, next) => {
  const token = req.headers.authorization?.split(" ")[1];
  if (!token) return res.status(401).json({ message: "No token provided" });
  try {
    req.user = jwt.verify(token, process.env.JWT_SECRET);
    next();
  } catch {
    res.status(401).json({ message: "Invalid token" });
  }
};

// ── DB (PostgreSQL via pg) ───────────────────────────────────────
// const { Pool } = require("pg");
// const db = new Pool({ connectionString: process.env.DATABASE_URL });

// ── Routes ──────────────────────────────────────────────────────

// POST /api/auth/login
app.post("/api/auth/login", async (req, res) => {
  const { email, password } = req.body;
  try {
    // Real implementation:
    // const user = await db.query("SELECT * FROM users WHERE email = $1", [email]);
    // if (!user.rows[0]) return res.status(401).json({ message: "Invalid credentials" });
    // const valid = await bcrypt.compare(password, user.rows[0].password_hash);
    // if (!valid) return res.status(401).json({ message: "Invalid credentials" });
    // const token = jwt.sign({ id: user.rows[0].id, role: user.rows[0].role }, process.env.JWT_SECRET, { expiresIn: "8h" });
    // res.json({ token, user: { id: user.rows[0].id, name: user.rows[0].name, email, role: user.rows[0].role } });

    // MOCK — remove in production
    if (password !== "admin123") return res.status(401).json({ message: "Invalid credentials" });
    const token = jwt.sign({ id: 1, role: "analyst" }, process.env.JWT_SECRET || "dev_secret", { expiresIn: "8h" });
    res.json({ token, user: { id: 1, name: "Sarah Dupont", email, role: "Senior Analyst", avatar: "SD" } });
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
});

// GET /api/auth/me
app.get("/api/auth/me", authenticate, (req, res) => {
  // const user = await db.query("SELECT id, name, email, role FROM users WHERE id = $1", [req.user.id]);
  res.json({ user: req.user });
});

// GET /api/kpis
app.get("/api/kpis", authenticate, async (req, res) => {
  // Real: const result = await db.query("SELECT * FROM kpis WHERE analyst_id = $1", [req.user.id]);
  res.json([
    { label: "Total revenue", value: "$2.84M", delta: "+12.4%", up: true },
    { label: "Active users",  value: "18,420", delta: "+5.1%",  up: true },
    { label: "Avg. session",  value: "4m 32s", delta: "-0.8%",  up: false },
    { label: "Conversion",    value: "3.67%",  delta: "+0.3%",  up: true },
  ]);
});

// GET /api/reports
app.get("/api/reports", authenticate, async (req, res) => {
  // Real: const result = await db.query("SELECT * FROM reports WHERE owner_id = $1 ORDER BY updated_at DESC", [req.user.id]);
  res.json([
    { id: "r1", name: "Sales Performance Q1 2026", updated: "Today", type: "Sales" },
    { id: "r2", name: "Customer Retention Analysis", updated: "Yesterday", type: "CRM" },
    { id: "r3", name: "Marketing Funnel Overview", updated: "Apr 8", type: "Marketing" },
  ]);
});

// POST /api/powerbi/token — Exchange Azure AD credentials for embed token
app.post("/api/powerbi/token", authenticate, async (req, res) => {
  const { reportId } = req.body;
  try {
    // ── Power BI Embedded Token Flow ──────────────────────────────
    // Step 1: Get Azure AD access token
    // const aadRes = await fetch(`https://login.microsoftonline.com/${process.env.PBI_TENANT_ID}/oauth2/v2.0/token`, {
    //   method: "POST",
    //   headers: { "Content-Type": "application/x-www-form-urlencoded" },
    //   body: new URLSearchParams({
    //     grant_type: "client_credentials",
    //     client_id: process.env.PBI_CLIENT_ID,
    //     client_secret: process.env.PBI_CLIENT_SECRET,
    //     scope: "https://analysis.windows.net/powerbi/api/.default",
    //   }),
    // });
    // const { access_token } = await aadRes.json();
    //
    // Step 2: Generate embed token
    // const embedRes = await fetch(`https://api.powerbi.com/v1.0/myorg/reports/${reportId}/GenerateToken`, {
    //   method: "POST",
    //   headers: { Authorization: `Bearer ${access_token}`, "Content-Type": "application/json" },
    //   body: JSON.stringify({ accessLevel: "View" }),
    // });
    // const { token, expiration } = await embedRes.json();
    //
    // Step 3: Get embed URL
    // const reportRes = await fetch(`https://api.powerbi.com/v1.0/myorg/reports/${reportId}`, {
    //   headers: { Authorization: `Bearer ${access_token}` },
    // });
    // const { embedUrl } = await reportRes.json();
    // res.json({ embedToken: token, embedUrl, expiry: expiration });

    // MOCK — remove when real credentials are set in .env
    res.json({
      embedToken: "MOCK_TOKEN",
      embedUrl: `https://app.powerbi.com/reportEmbed?reportId=${reportId}&autoAuth=true`,
      expiry: new Date(Date.now() + 3600000).toISOString(),
    });
  } catch (err) {
    res.status(500).json({ message: "Power BI token generation failed", error: err.message });
  }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`DataLens API running on :${PORT}`));
