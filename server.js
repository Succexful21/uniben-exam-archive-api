require("dotenv").config();
const express    = require("express");
const cors       = require("cors");
const bcrypt     = require("bcryptjs");
const jwt        = require("jsonwebtoken");
const nodemailer = require("nodemailer");
const multer     = require("multer");
const { v4: uuidv4 } = require("uuid");
const low        = require("lowdb");
const FileSync   = require("lowdb/adapters/FileSync");
const path       = require("path");
const fs         = require("fs");

const app        = express();
const PORT       = process.env.PORT || 3001;
const JWT_SECRET = process.env.JWT_SECRET || "uniben-examarchive-secret";

// ── Database ──────────────────────────────────────────────────────────────────
// On Railway, use /data (persistent volume). Locally, use __dirname.
const DATA_DIR = process.env.RAILWAY_VOLUME_MOUNT_PATH || __dirname;
const adapter  = new FileSync(path.join(DATA_DIR, "db.json"));
const db       = low(adapter);
db.defaults({ users: [], papers: [], downloads: [], announcements: [], paper_requests: [], comments: [], subscriptions: [], ratings: [], notes: [] }).write();

// ── Migrate: ensure every existing user has a status field ────────────────────
db.get("users").value().forEach(u => {
  if (!u.status) {
    db.get("users").find({ id: u.id }).assign({ status: "active" }).write();
  }
});

const nextUserId = () => {
  const users = db.get("users").value();
  return users.length ? Math.max(...users.map(u => u.id)) + 1 : 1;
};

// ── Seed default admin ────────────────────────────────────────────────────────
if (!db.get("users").find({ role: "admin" }).value()) {
  db.get("users").push({
    id: 1, name: "System Administrator", matric: "ADMIN001",
    department: "Computer Science", phone: "08000000000",
    email: "admin@uniben.edu.ng",
    password_hash: bcrypt.hashSync("Admin@1234", 10),
    role: "admin", status: "active",
    created_at: new Date().toISOString(),
  }).write();
  console.log("\n✅  Default admin  →  admin@uniben.edu.ng / Admin@1234\n");
}

// ── Seed default student ──────────────────────────────────────────────────────
if (!db.get("users").find({ matric: "PSC2207001" }).value()) {
  db.get("users").push({
    id: nextUserId(), name: "Test Student", matric: "PSC2207001",
    department: "Computer Science", phone: "08012345678",
    email: "student@uniben.edu.ng",
    password_hash: bcrypt.hashSync("Student@1234", 10),
    role: "user", status: "active",
    created_at: new Date().toISOString(),
  }).write();
  console.log("✅  Default student →  PSC2207001 / Student@1234\n");
}

// ── File storage ──────────────────────────────────────────────────────────────
const uploadsDir = path.join(DATA_DIR, "uploads");
if (!fs.existsSync(uploadsDir)) fs.mkdirSync(uploadsDir, { recursive: true });

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadsDir),
  filename:    (req, file, cb) => cb(null, `${uuidv4()}.pdf`),
});
const upload = multer({
  storage,
  fileFilter: (req, file, cb) =>
    file.mimetype === "application/pdf"
      ? cb(null, true)
      : cb(new Error("Only PDF files are allowed.")),
  limits: { fileSize: 20 * 1024 * 1024 },
});

// ── Email ─────────────────────────────────────────────────────────────────────
let mailer = null;

async function setupMailer() {
  if (process.env.SMTP_HOST) {
    mailer = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: parseInt(process.env.SMTP_PORT || "587"),
      secure: process.env.SMTP_SECURE === "true",
      auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
    });
    console.log("📧  Gmail SMTP configured");
  } else {
    const account = await nodemailer.createTestAccount();
    mailer = nodemailer.createTransport({
      host: "smtp.ethereal.email", port: 587,
      auth: { user: account.user, pass: account.pass },
    });
    console.log("📧  Ethereal test mailer ready");
  }
}

async function sendMail(to, subject, html) {
  if (!mailer) return;
  try {
    const info = await mailer.sendMail({
      from: '"UNIBEN ExamArchive" <noreply@uniben.edu.ng>',
      to, subject, html,
    });
    const preview = nodemailer.getTestMessageUrl(info);
    console.log(`📧  ${subject} → ${to}`);
    if (preview) console.log(`    Preview: ${preview}`);
  } catch (err) {
    console.error("Email error:", err.message);
  }
}

const welcomeHtml = u => `
  <div style="font-family:'Segoe UI',sans-serif;max-width:520px;margin:0 auto;background:#f8faff;border-radius:12px;overflow:hidden;border:1px solid #e3eaf5">
    <div style="background:linear-gradient(135deg,#0D47A1,#1565C0);padding:32px 28px">
      <h1 style="color:#fff;margin:0;font-size:22px;font-weight:800">Welcome to ExamArchive!</h1>
      <p style="color:rgba(255,255,255,0.8);margin:6px 0 0;font-size:13px">University of Benin · Department of Computer Science</p>
    </div>
    <div style="padding:28px">
      <p style="margin:0 0 16px;color:#0D1B3E;font-size:15px">Hi <strong>${u.name}</strong>,</p>
      <p style="color:#4A5568;font-size:14px;line-height:1.6">Your account has been registered. An administrator will review and activate it shortly.</p>
      <div style="background:#EEF2FF;border-radius:10px;padding:16px 20px;margin:20px 0">
        <p style="margin:0 0 8px;font-size:12px;font-weight:700;color:#0D47A1;text-transform:uppercase;letter-spacing:0.5px">Account Details</p>
        <table style="font-size:13px;color:#0D1B3E;border-collapse:collapse;width:100%">
          <tr><td style="padding:4px 0;color:#64748B;width:110px">Name</td><td><strong>${u.name}</strong></td></tr>
          <tr><td style="padding:4px 0;color:#64748B">Matric No.</td><td><strong>${u.matric}</strong></td></tr>
          <tr><td style="padding:4px 0;color:#64748B">Department</td><td><strong>${u.department}</strong></td></tr>
          <tr><td style="padding:4px 0;color:#64748B">Email</td><td><strong>${u.email}</strong></td></tr>
        </table>
      </div>
      <p style="color:#64748B;font-size:12px;line-height:1.6">Your account is <strong>pending admin verification</strong>. You will be notified once activated.</p>
    </div>
    <div style="background:#F0F4FF;padding:14px 28px;text-align:center">
      <p style="margin:0;font-size:11px;color:#90A4AE">UNIBEN ExamArchive — University of Benin</p>
    </div>
  </div>`;

const otpHtml = (name, otp) => `
  <div style="font-family:'Segoe UI',sans-serif;max-width:480px;margin:0 auto;background:#f8faff;border-radius:12px;overflow:hidden;border:1px solid #e3eaf5">
    <div style="background:linear-gradient(135deg,#0D47A1,#1565C0);padding:28px">
      <h1 style="color:#fff;margin:0;font-size:20px;font-weight:800">Password Reset</h1>
      <p style="color:rgba(255,255,255,0.8);margin:4px 0 0;font-size:13px">UNIBEN ExamArchive</p>
    </div>
    <div style="padding:28px">
      <p style="color:#0D1B3E;font-size:14px">Hi <strong>${name}</strong>, here is your password reset code:</p>
      <div style="background:#EEF2FF;border-radius:12px;padding:24px;text-align:center;margin:20px 0">
        <div style="font-size:40px;font-weight:800;letter-spacing:10px;color:#1565C0">${otp}</div>
        <p style="color:#64748B;font-size:12px;margin:10px 0 0">Expires in <strong>15 minutes</strong></p>
      </div>
    </div>
    <div style="background:#F0F4FF;padding:14px 28px;text-align:center">
      <p style="margin:0;font-size:11px;color:#90A4AE">UNIBEN ExamArchive</p>
    </div>
  </div>`;

// ── Middleware ────────────────────────────────────────────────────────────────
// Allow all origins — this is a local network app
app.use(cors({ origin: true, credentials: true }));
app.use(express.json());

// ── Auth helpers ──────────────────────────────────────────────────────────────
const requireAuth = (req, res, next) => {
  const h = req.headers.authorization;
  if (!h?.startsWith("Bearer ")) return res.status(401).json({ error: "Unauthorised" });
  try { req.user = jwt.verify(h.slice(7), JWT_SECRET); next(); }
  catch { res.status(401).json({ error: "Invalid or expired token" }); }
};

// Admin only
const requireAdmin = (req, res, next) =>
  requireAuth(req, res, () =>
    req.user.role === "admin"
      ? next()
      : res.status(403).json({ error: "Forbidden — admin access required" }));

// Admin or Staff
const requireStaff = (req, res, next) =>
  requireAuth(req, res, () =>
    (req.user.role === "admin" || req.user.role === "staff")
      ? next()
      : res.status(403).json({ error: "Forbidden — staff access required" }));

// ══════════════════════════════════════════════════════════════════════════════
//  AUTH ROUTES
// ══════════════════════════════════════════════════════════════════════════════

app.post("/api/auth/register", async (req, res) => {
  const { name, matric, department, phone, email, password } = req.body;
  if (!name || !matric || !department || !email || !password)
    return res.status(400).json({ error: "All fields are required." });
  if (password.length < 6)
    return res.status(400).json({ error: "Password must be at least 6 characters." });

  const clash = db.get("users").find(u => u.email === email || u.matric === matric).value();
  if (clash) return res.status(409).json({ error: "Email or matric number is already registered." });

  const id = nextUserId();
  db.get("users").push({
    id, name, matric, department, phone: phone || "", email,
    password_hash: bcrypt.hashSync(password, 10),
    role: "user", status: "pending",
    created_at: new Date().toISOString(),
  }).write();

  sendMail(email, "Welcome to UNIBEN ExamArchive!", welcomeHtml({ name, matric, department, email }));
  res.status(201).json({ message: `Account created! A welcome email has been sent to ${email}` });
});

app.post("/api/auth/login", (req, res) => {
  const { identifier, password } = req.body;
  if (!identifier || !password) return res.status(400).json({ error: "Please fill in all fields." });

  const user = db.get("users").find(u => u.email === identifier || u.matric === identifier).value();
  if (!user || !bcrypt.compareSync(password, user.password_hash))
    return res.status(401).json({ error: "Invalid credentials. Check your email/matric and password." });

  // Status checks
  if (user.status === "pending")
    return res.status(403).json({ error: "Your account is pending admin approval. Please wait for verification." });
  if (user.status === "blocked")
    return res.status(403).json({ error: "Your account has been suspended. Please contact the administrator." });

  const token = jwt.sign(
    { id: user.id, name: user.name, email: user.email, role: user.role },
    JWT_SECRET, { expiresIn: "7d" }
  );
  res.json({
    token,
    user: { id: user.id, name: user.name, email: user.email, matric: user.matric, department: user.department, phone: user.phone, role: user.role, status: user.status },
  });
});

app.post("/api/auth/forgot-password", async (req, res) => {
  const { email } = req.body;
  if (!email) return res.status(400).json({ error: "Email is required." });
  const user = db.get("users").find({ email }).value();
  if (user) {
    const otp     = String(Math.floor(100000 + Math.random() * 900000));
    const expires = new Date(Date.now() + 15 * 60 * 1000).toISOString();
    db.get("users").find({ email }).assign({ reset_otp: otp, reset_otp_expires: expires }).write();
    sendMail(email, "Your Password Reset Code — UNIBEN ExamArchive", otpHtml(user.name, otp));
  }
  res.json({ message: "If that email is registered, a 6-digit code has been sent to it." });
});

app.post("/api/auth/reset-password", (req, res) => {
  const password = req.body.password || req.body.newPassword;
  const { email, otp } = req.body;
  if (!email || !otp || !password) return res.status(400).json({ error: "All fields are required." });
  if (password.length < 6) return res.status(400).json({ error: "Password must be at least 6 characters." });

  const user = db.get("users").find({ email }).value();
  if (!user || user.reset_otp !== otp)
    return res.status(400).json({ error: "Invalid code. Please check the OTP and try again." });
  if (new Date(user.reset_otp_expires) < new Date())
    return res.status(400).json({ error: "Code has expired. Please request a new one." });

  db.get("users").find({ email }).assign({
    password_hash: bcrypt.hashSync(password, 10),
    reset_otp: null, reset_otp_expires: null,
  }).write();
  res.json({ message: "Password reset successfully!" });
});

// ══════════════════════════════════════════════════════════════════════════════
//  PAPERS ROUTES
// ══════════════════════════════════════════════════════════════════════════════

// List all papers (authenticated users)
app.get("/api/papers", requireAuth, (req, res) => {
  const papers = db.get("papers").value()
    .sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
  res.json(papers);
});

// Upload new paper (admin or staff)
app.post("/api/papers", requireStaff, upload.single("file"), (req, res) => {
  const { course, title, level, semester, session, type, department } = req.body;
  if (!course || !title || !level || !semester || !session || !type)
    return res.status(400).json({ error: "All fields are required." });
  if (!req.file)
    return res.status(400).json({ error: "PDF file is required." });

  const paper = {
    id:             uuidv4(),
    course:         course.toUpperCase().trim(),
    title, level, semester, session, type,
    department:     department || "Computer Science",
    filename:       req.file.filename,
    uploadedBy:     req.user.id,
    uploadedByName: req.user.name,
    uploadedByRole: req.user.role,
    downloadCount:  0,
    created_at:     new Date().toISOString(),
  };
  db.get("papers").push(paper).write();
  console.log(`📄  Paper uploaded: ${course} ${type} by ${req.user.name} (${req.user.role})`);
  res.status(201).json({ message: `${course} ${type} uploaded successfully!`, paper });
});

// Edit paper metadata (admin only)
app.put("/api/papers/:id", requireAdmin, (req, res) => {
  const { course, title, level, semester, session, type, department } = req.body;
  const paper = db.get("papers").find({ id: req.params.id }).value();
  if (!paper) return res.status(404).json({ error: "Paper not found." });

  const updates = {};
  if (course)     updates.course     = course.toUpperCase().trim();
  if (title)      updates.title      = title;
  if (level)      updates.level      = level;
  if (semester)   updates.semester   = semester;
  if (session)    updates.session    = session;
  if (type)       updates.type       = type;
  if (department) updates.department = department;

  db.get("papers").find({ id: req.params.id }).assign(updates).write();
  const updated = db.get("papers").find({ id: req.params.id }).value();
  res.json({ message: "Paper updated.", paper: updated });
});

// Serve PDF file — accepts token via Bearer header OR ?token= query param (needed for iframe)
app.get("/api/papers/:id/file", (req, res) => {
  const paper = db.get("papers").find({ id: req.params.id }).value();
  if (!paper) return res.status(404).json({ error: "Paper not found." });

  const filePath = path.join(uploadsDir, paper.filename);
  if (!fs.existsSync(filePath)) return res.status(404).json({ error: "File not found on server." });

  res.setHeader("Content-Type", "application/pdf");
  res.setHeader("Content-Disposition", `inline; filename="${paper.course}-${paper.type}-${paper.session}.pdf"`);
  res.sendFile(filePath);
});

// Record a download + store audit entry (authenticated)
app.post("/api/papers/:id/download", requireAuth, (req, res) => {
  const paper = db.get("papers").find({ id: req.params.id }).value();
  if (!paper) return res.status(404).json({ error: "Paper not found." });

  db.get("papers").find({ id: req.params.id })
    .assign({ downloadCount: (paper.downloadCount || 0) + 1 }).write();

  // Audit log entry
  db.get("downloads").push({
    id:           uuidv4(),
    paperId:      paper.id,
    course:       paper.course,
    type:         paper.type,
    session:      paper.session,
    level:        paper.level,
    userId:       req.user.id,
    userName:     req.user.name,
    userRole:     req.user.role,
    downloadedAt: new Date().toISOString(),
  }).write();

  res.json({ message: "Download recorded." });
});

// Delete paper (admin only)
app.delete("/api/papers/:id", requireAdmin, (req, res) => {
  const paper = db.get("papers").find({ id: req.params.id }).value();
  if (!paper) return res.status(404).json({ error: "Paper not found." });

  const filePath = path.join(uploadsDir, paper.filename);
  if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
  db.get("papers").remove({ id: req.params.id }).write();
  res.json({ message: "Paper deleted." });
});

// ══════════════════════════════════════════════════════════════════════════════
//  NOTIFICATIONS
// ══════════════════════════════════════════════════════════════════════════════

app.get("/api/notifications", requireAuth, (req, res) => {
  const papers = db.get("papers").value()
    .sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
    .slice(0, 15);

  const notifications = papers.map(p => ({
    id:         `notif-${p.id}`,
    title:      "New Paper Available",
    body:       `${p.course} — ${p.type} (${p.session}, ${p.level}) is now available`,
    icon:       "file",
    color:      "#1565C0",
    created_at: p.created_at,
  }));
  res.json(notifications);
});

// ══════════════════════════════════════════════════════════════════════════════
//  ADMIN ROUTES
// ══════════════════════════════════════════════════════════════════════════════

// Stats
app.get("/api/admin/stats", requireAdmin, (req, res) => {
  const users     = db.get("users").value();
  const papers    = db.get("papers").value();
  const sessions  = [...new Set(papers.map(p => p.session))];
  const courses   = [...new Set(papers.map(p => p.course))];
  res.json({
    totalStudents:  users.filter(u => u.role === "user").length,
    totalStaff:     users.filter(u => u.role === "staff").length,
    totalAdmins:    users.filter(u => u.role === "admin").length,
    totalAll:       users.length,
    totalPapers:    papers.length,
    totalDownloads: papers.reduce((s, p) => s + (p.downloadCount || 0), 0),
    pendingUsers:   users.filter(u => u.status === "pending").length,
    totalSessions:  sessions.length,
    totalCourses:   courses.length,
  });
});

// List users (admin only) — includes status
app.get("/api/admin/users", requireAdmin, (req, res) => {
  const users = db.get("users").value()
    .filter(u => u.role !== "admin")
    .map(({ id, name, matric, department, email, phone, role, status, created_at }) =>
      ({ id, name, matric, department, email, phone, role, status: status || "active", created_at }))
    .sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
  res.json(users);
});

// Update user status (active / blocked / pending)
app.put("/api/admin/users/:id/status", requireAdmin, (req, res) => {
  const id = parseInt(req.params.id);
  const { status } = req.body;
  if (!["active","blocked","pending"].includes(status))
    return res.status(400).json({ error: "Invalid status." });

  const user = db.get("users").find({ id }).value();
  if (!user)                 return res.status(404).json({ error: "User not found." });
  if (user.role === "admin") return res.status(403).json({ error: "Cannot modify admin accounts." });

  db.get("users").find({ id }).assign({ status }).write();
  res.json({ message: `User ${status}.` });
});

// Update user role (user / staff)
app.put("/api/admin/users/:id/role", requireAdmin, (req, res) => {
  const id = parseInt(req.params.id);
  const { role } = req.body;
  if (!["user","staff","admin"].includes(role))
    return res.status(400).json({ error: "Invalid role." });

  const user = db.get("users").find({ id }).value();
  if (!user) return res.status(404).json({ error: "User not found." });

  db.get("users").find({ id }).assign({ role }).write();
  res.json({ message: `Role updated to ${role}.` });
});

// Edit user details (admin only)
app.put("/api/admin/users/:id", requireAdmin, (req, res) => {
  const id = parseInt(req.params.id);
  const { name, matric, department, phone, email } = req.body;

  const user = db.get("users").find({ id }).value();
  if (!user)                 return res.status(404).json({ error: "User not found." });
  if (user.role === "admin") return res.status(403).json({ error: "Cannot modify admin accounts." });

  // Check for matric/email clash with other users
  if (matric && matric !== user.matric) {
    const clash = db.get("users").find(u => u.matric === matric && u.id !== id).value();
    if (clash) return res.status(409).json({ error: "Matric number already in use." });
  }
  if (email && email !== user.email) {
    const clash = db.get("users").find(u => u.email === email && u.id !== id).value();
    if (clash) return res.status(409).json({ error: "Email already in use." });
  }

  const updates = {};
  if (name)       updates.name       = name;
  if (matric)     updates.matric     = matric;
  if (department) updates.department = department;
  if (phone)      updates.phone      = phone;
  if (email)      updates.email      = email;

  db.get("users").find({ id }).assign(updates).write();
  const updated = db.get("users").find({ id }).value();
  res.json({
    message: "User updated.",
    user: { id: updated.id, name: updated.name, matric: updated.matric, department: updated.department, email: updated.email, phone: updated.phone, role: updated.role, status: updated.status },
  });
});

// Delete user (admin only)
app.delete("/api/admin/users/:id", requireAdmin, (req, res) => {
  const id   = parseInt(req.params.id);
  const user = db.get("users").find({ id }).value();
  if (!user)                 return res.status(404).json({ error: "User not found." });
  if (user.role === "admin") return res.status(403).json({ error: "Cannot delete an admin account." });
  db.get("users").remove({ id }).write();
  res.json({ message: "User deleted." });
});

// Download audit log (admin only)
app.get("/api/admin/downloads", requireAdmin, (req, res) => {
  const logs = db.get("downloads").value()
    .sort((a, b) => new Date(b.downloadedAt) - new Date(a.downloadedAt))
    .slice(0, 200);
  res.json(logs);
});

// ══════════════════════════════════════════════════════════════════════════════
//  STAFF ROUTES  (staff + admin can access)
// ══════════════════════════════════════════════════════════════════════════════

// Staff stats — own uploads only
app.get("/api/staff/stats", requireStaff, (req, res) => {
  const papers = db.get("papers").value();
  const mine   = req.user.role === "admin"
    ? papers
    : papers.filter(p => p.uploadedBy === req.user.id);

  const sessions = [...new Set(mine.map(p => p.session))];
  const courses  = [...new Set(mine.map(p => p.course))];
  res.json({
    totalPapers:    mine.length,
    totalDownloads: mine.reduce((s, p) => s + (p.downloadCount || 0), 0),
    totalSessions:  sessions.length,
    totalCourses:   courses.length,
  });
});

// Staff — own uploaded papers
app.get("/api/staff/papers", requireStaff, (req, res) => {
  const papers = db.get("papers").value()
    .filter(p => req.user.role === "admin" || p.uploadedBy === req.user.id)
    .sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
  res.json(papers);
});

// ══════════════════════════════════════════════════════════════════════════════
//  MY DOWNLOADS  (authenticated user's own history)
// ══════════════════════════════════════════════════════════════════════════════
app.get("/api/my/downloads", requireAuth, (req, res) => {
  const papers    = db.get("papers").value();
  const downloads = db.get("downloads").value()
    .filter(d => d.userId === req.user.id)
    .sort((a, b) => new Date(b.downloadedAt) - new Date(a.downloadedAt))
    .map(d => {
      const paper = papers.find(p => p.id === d.paperId);
      return { ...d, title: paper?.title || "—", semester: paper?.semester || d.semester };
    });
  res.json(downloads);
});

// ══════════════════════════════════════════════════════════════════════════════
//  COMMENTS
// ══════════════════════════════════════════════════════════════════════════════
app.get("/api/papers/:id/comments", requireAuth, (req, res) => {
  const comments = db.get("comments").value()
    .filter(c => c.paperId === req.params.id)
    .sort((a, b) => new Date(a.created_at) - new Date(b.created_at));
  res.json(comments);
});

app.post("/api/papers/:id/comments", requireAuth, (req, res) => {
  const { text } = req.body;
  if (!text?.trim())    return res.status(400).json({ error: "Comment cannot be empty." });
  if (text.length > 500) return res.status(400).json({ error: "Comment too long (max 500 characters)." });
  const comment = {
    id: uuidv4(), paperId: req.params.id, text: text.trim(),
    userId: req.user.id, userName: req.user.name, userRole: req.user.role,
    created_at: new Date().toISOString(),
  };
  db.get("comments").push(comment).write();
  res.status(201).json({ message: "Comment added.", comment });
});

app.delete("/api/comments/:id", requireAuth, (req, res) => {
  const comment = db.get("comments").find({ id: req.params.id }).value();
  if (!comment) return res.status(404).json({ error: "Comment not found." });
  if (comment.userId !== req.user.id && req.user.role !== "admin")
    return res.status(403).json({ error: "Not authorised." });
  db.get("comments").remove({ id: req.params.id }).write();
  res.json({ message: "Comment deleted." });
});

// ══════════════════════════════════════════════════════════════════════════════
//  ANNOUNCEMENTS
// ══════════════════════════════════════════════════════════════════════════════
app.get("/api/announcements", requireAuth, (req, res) => {
  const list = db.get("announcements").value()
    .sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
  res.json(list);
});

app.post("/api/admin/announcements", requireAdmin, (req, res) => {
  const { title, body, type } = req.body;
  if (!title || !body) return res.status(400).json({ error: "Title and body are required." });
  const ann = {
    id: uuidv4(), title, body, type: type || "info",
    createdBy: req.user.name, created_at: new Date().toISOString(),
  };
  db.get("announcements").push(ann).write();
  res.status(201).json({ message: "Announcement posted.", announcement: ann });
});

app.delete("/api/admin/announcements/:id", requireAdmin, (req, res) => {
  db.get("announcements").remove({ id: req.params.id }).write();
  res.json({ message: "Announcement deleted." });
});

// ══════════════════════════════════════════════════════════════════════════════
//  PAPER REQUESTS
// ══════════════════════════════════════════════════════════════════════════════
app.get("/api/paper-requests", requireAuth, (req, res) => {
  let list = db.get("paper_requests").value();
  if (req.user.role === "user") list = list.filter(r => r.userId === req.user.id);
  res.json(list.sort((a, b) => new Date(b.created_at) - new Date(a.created_at)));
});

app.post("/api/paper-requests", requireAuth, (req, res) => {
  const { course, level, session, semester, type, notes } = req.body;
  if (!course || !level || !session) return res.status(400).json({ error: "Course, level and session are required." });
  const req_ = {
    id: uuidv4(), course: course.toUpperCase().trim(),
    level, session, semester: semester || "", type: type || "Exam", notes: notes || "",
    userId: req.user.id, userName: req.user.name,
    status: "pending", created_at: new Date().toISOString(),
  };
  db.get("paper_requests").push(req_).write();
  res.status(201).json({ message: "Request submitted!", request: req_ });
});

app.put("/api/admin/paper-requests/:id/status", requireAdmin, (req, res) => {
  const { status, note } = req.body;
  if (!["pending","fulfilled","rejected"].includes(status))
    return res.status(400).json({ error: "Invalid status." });
  db.get("paper_requests").find({ id: req.params.id })
    .assign({ status, adminNote: note || "", updated_at: new Date().toISOString() }).write();
  res.json({ message: `Request ${status}.` });
});

// ══════════════════════════════════════════════════════════════════════════════
//  COURSE SUBSCRIPTIONS
// ══════════════════════════════════════════════════════════════════════════════
app.get("/api/subscriptions", requireAuth, (req, res) => {
  const subs = db.get("subscriptions").value()
    .filter(s => s.userId === req.user.id).map(s => s.course);
  res.json(subs);
});

app.post("/api/subscriptions", requireAuth, (req, res) => {
  const { course } = req.body;
  if (!course) return res.status(400).json({ error: "Course is required." });
  const c = course.toUpperCase().trim();
  if (db.get("subscriptions").find({ userId: req.user.id, course: c }).value())
    return res.status(409).json({ error: "Already subscribed." });
  db.get("subscriptions").push({ id: uuidv4(), userId: req.user.id, course: c, created_at: new Date().toISOString() }).write();
  res.status(201).json({ message: `Subscribed to ${c}.` });
});

app.delete("/api/subscriptions/:course", requireAuth, (req, res) => {
  db.get("subscriptions").remove({ userId: req.user.id, course: req.params.course }).write();
  res.json({ message: "Unsubscribed." });
});

// ══════════════════════════════════════════════════════════════════════════════
//  ANALYTICS  (admin)
// ══════════════════════════════════════════════════════════════════════════════
app.get("/api/admin/analytics", requireAdmin, (req, res) => {
  const downloads = db.get("downloads").value();
  const papers    = db.get("papers").value();
  const users     = db.get("users").value();

  // Downloads per day (last 7 days)
  const downloadsPerDay = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date(); d.setDate(d.getDate() - i);
    const dateStr = d.toISOString().slice(0, 10);
    const label   = d.toLocaleDateString("en-US", { weekday: "short" });
    downloadsPerDay.push({ date: dateStr, label, count: downloads.filter(dl => dl.downloadedAt?.slice(0, 10) === dateStr).length });
  }

  // Top courses by download
  const courseCounts = {};
  downloads.forEach(d => { courseCounts[d.course] = (courseCounts[d.course] || 0) + 1; });
  const topCourses = Object.entries(courseCounts)
    .sort((a, b) => b[1] - a[1]).slice(0, 8).map(([course, count]) => ({ course, count }));

  // Papers by level
  const byLevel = ["100L","200L","300L","400L","500L"].map(level => ({
    level, count: papers.filter(p => p.level === level).length,
  }));

  // Registrations per day (last 7 days)
  const registrationsPerDay = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date(); d.setDate(d.getDate() - i);
    const dateStr = d.toISOString().slice(0, 10);
    const label   = d.toLocaleDateString("en-US", { weekday: "short" });
    registrationsPerDay.push({ date: dateStr, label, count: users.filter(u => u.created_at?.slice(0, 10) === dateStr).length });
  }

  res.json({
    downloadsPerDay, topCourses, byLevel, registrationsPerDay,
    examCount: papers.filter(p => p.type === "Exam").length,
    testCount: papers.filter(p => p.type === "Test").length,
    totalDownloads: downloads.length,
    totalUsers: users.filter(u => u.role === "user").length,
  });
});

// ══════════════════════════════════════════════════════════════════════════════
//  TRENDING PAPERS
// ══════════════════════════════════════════════════════════════════════════════
app.get("/api/papers/trending", requireAuth, (req, res) => {
  const papers = db.get("papers").value()
    .filter(p => !p.draft)
    .sort((a, b) => (b.downloadCount || 0) - (a.downloadCount || 0))
    .slice(0, 5);
  res.json(papers);
});

// ══════════════════════════════════════════════════════════════════════════════
//  RATINGS
// ══════════════════════════════════════════════════════════════════════════════
app.get("/api/papers/:id/rating", requireAuth, (req, res) => {
  const all    = db.get("ratings").value().filter(r => r.paperId === req.params.id);
  const mine   = all.find(r => r.userId === req.user.id);
  const avg    = all.length ? (all.reduce((s, r) => s + r.value, 0) / all.length).toFixed(1) : null;
  res.json({ average: avg ? parseFloat(avg) : null, count: all.length, mine: mine?.value || null });
});

app.post("/api/papers/:id/rating", requireAuth, (req, res) => {
  const { value } = req.body;
  if (!value || value < 1 || value > 5) return res.status(400).json({ error: "Rating must be 1–5." });
  const existing = db.get("ratings").find({ paperId: req.params.id, userId: req.user.id }).value();
  if (existing) {
    db.get("ratings").find({ id: existing.id }).assign({ value, updated_at: new Date().toISOString() }).write();
  } else {
    db.get("ratings").push({ id: uuidv4(), paperId: req.params.id, userId: req.user.id, value, created_at: new Date().toISOString() }).write();
  }
  const all = db.get("ratings").value().filter(r => r.paperId === req.params.id);
  const avg = (all.reduce((s, r) => s + r.value, 0) / all.length).toFixed(1);
  res.json({ average: parseFloat(avg), count: all.length, mine: value });
});

// ══════════════════════════════════════════════════════════════════════════════
//  PERSONAL NOTES (per user per paper)
// ══════════════════════════════════════════════════════════════════════════════
app.get("/api/papers/:id/note", requireAuth, (req, res) => {
  const note = db.get("notes").find({ paperId: req.params.id, userId: req.user.id }).value();
  res.json({ note: note?.text || "" });
});

app.put("/api/papers/:id/note", requireAuth, (req, res) => {
  const { text } = req.body;
  const existing = db.get("notes").find({ paperId: req.params.id, userId: req.user.id }).value();
  if (existing) {
    db.get("notes").find({ id: existing.id }).assign({ text: text || "", updated_at: new Date().toISOString() }).write();
  } else {
    db.get("notes").push({ id: uuidv4(), paperId: req.params.id, userId: req.user.id, text: text || "", created_at: new Date().toISOString() }).write();
  }
  res.json({ message: "Note saved." });
});

// ══════════════════════════════════════════════════════════════════════════════
//  PROFILE PHOTO
// ══════════════════════════════════════════════════════════════════════════════
const avatarStorage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadsDir),
  filename:    (req, file, cb) => cb(null, `avatar-${req.user.id}-${Date.now()}${path.extname(file.originalname)}`),
});
const uploadAvatar = multer({ storage: avatarStorage, limits: { fileSize: 2 * 1024 * 1024 }, fileFilter: (req, file, cb) => {
  if (!file.mimetype.startsWith("image/")) return cb(new Error("Images only."));
  cb(null, true);
}});

app.post("/api/me/avatar", requireAuth, (req, res, next) => {
  uploadAvatar.single("avatar")(req, res, err => {
    if (err) return res.status(400).json({ error: err.message });
    if (!req.file) return res.status(400).json({ error: "No file uploaded." });
    const avatarUrl = `/api/uploads/${req.file.filename}`;
    db.get("users").find({ id: req.user.id }).assign({ avatar: avatarUrl }).write();
    res.json({ message: "Avatar updated.", avatarUrl });
  });
});

app.get("/api/me", requireAuth, (req, res) => {
  const user = db.get("users").find({ id: req.user.id }).value();
  if (!user) return res.status(404).json({ error: "User not found." });
  const { password_hash, ...safe } = user;
  res.json(safe);
});

// ══════════════════════════════════════════════════════════════════════════════
//  BULK UPLOAD (admin/staff)
// ══════════════════════════════════════════════════════════════════════════════
const bulkUpload = multer({ storage: multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadsDir),
  filename:    (req, file, cb) => cb(null, `${Date.now()}-${uuidv4()}${path.extname(file.originalname)}`),
}), limits: { fileSize: 20 * 1024 * 1024 } });

app.post("/api/papers/bulk", requireStaff, (req, res, next) => {
  bulkUpload.array("files", 20)(req, res, err => {
    if (err) return res.status(400).json({ error: err.message });
    if (!req.files?.length) return res.status(400).json({ error: "No files uploaded." });
    const meta = typeof req.body.meta === "string" ? JSON.parse(req.body.meta) : req.body.meta || [];
    const created = req.files.map((f, i) => {
      const m = meta[i] || {};
      const paper = {
        id: uuidv4(), filename: f.filename,
        title:     m.title     || f.originalname.replace(/\.[^.]+$/, ""),
        course:    (m.course   || "UNKNOWN").toUpperCase().trim(),
        level:     m.level     || "100L",
        session:   m.session   || "2023/2024",
        semester:  m.semester  || "First",
        type:      m.type      || "Exam",
        uploadedBy: req.user.id, uploadedByName: req.user.name, uploadedByRole: req.user.role,
        downloadCount: 0, created_at: new Date().toISOString(),
      };
      db.get("papers").push(paper).write();
      return paper;
    });
    res.status(201).json({ message: `${created.length} paper(s) uploaded.`, papers: created });
  });
});

// ══════════════════════════════════════════════════════════════════════════════
//  STUDENT ACTIVITY REPORT (admin)
// ══════════════════════════════════════════════════════════════════════════════
app.get("/api/admin/activity", requireAdmin, (req, res) => {
  const downloads = db.get("downloads").value();
  const users     = db.get("users").value().filter(u => u.role === "user");

  const activity = users.map(u => {
    const dl = downloads.filter(d => d.userId === u.id);
    const last = dl.sort((a, b) => new Date(b.downloadedAt) - new Date(a.downloadedAt))[0];
    return {
      id: u.id, name: u.name, matric: u.matric, department: u.department,
      email: u.email, status: u.status,
      totalDownloads: dl.length,
      lastActive: last?.downloadedAt || null,
      courses: [...new Set(dl.map(d => d.course))].slice(0, 5),
    };
  }).sort((a, b) => b.totalDownloads - a.totalDownloads);

  res.json(activity);
});

// ══════════════════════════════════════════════════════════════════════════════
//  CSV EXPORT  (admin)
// ══════════════════════════════════════════════════════════════════════════════
const requireAdminOrToken = (req, res, next) => {
  const raw = req.headers.authorization?.slice(7) || req.query.token;
  if (!raw) return res.status(401).json({ error: "Unauthorised" });
  try {
    const u = jwt.verify(raw, JWT_SECRET);
    if (u.role !== "admin") return res.status(403).json({ error: "Forbidden" });
    req.user = u; next();
  } catch { res.status(401).json({ error: "Invalid token" }); }
};

app.get("/api/admin/export/users", requireAdminOrToken, (req, res) => {
  const rows = db.get("users").value()
    .filter(u => u.role !== "admin")
    .map(u => [u.name, u.matric, u.email, u.department, u.role, u.status, u.created_at?.slice(0,10)].map(v => `"${v||""}"`).join(","));
  const csv = `"Name","Matric","Email","Department","Role","Status","Joined"\n${rows.join("\n")}`;
  res.setHeader("Content-Type", "text/csv");
  res.setHeader("Content-Disposition", 'attachment; filename="users.csv"');
  res.send(csv);
});

app.get("/api/admin/export/downloads", requireAdminOrToken, (req, res) => {
  const rows = db.get("downloads").value()
    .sort((a, b) => new Date(b.downloadedAt) - new Date(a.downloadedAt))
    .map(d => [d.course, d.type, d.session, d.level, d.userName, d.userRole, d.downloadedAt?.slice(0,10)].map(v => `"${v||""}"`).join(","));
  const csv = `"Course","Type","Session","Level","User","Role","Date"\n${rows.join("\n")}`;
  res.setHeader("Content-Type", "text/csv");
  res.setHeader("Content-Disposition", 'attachment; filename="downloads.csv"');
  res.send(csv);
});

// ── Serve built frontend (production) ─────────────────────────────────────────
// On Railway the frontend is built into a "dist" subfolder next to server.js
const frontendDist = process.env.FRONTEND_DIST
  ? path.resolve(process.env.FRONTEND_DIST)
  : fs.existsSync(path.join(__dirname, "dist"))
    ? path.join(__dirname, "dist")
    : path.join(__dirname, "../uniben-exam-archive/dist");
if (fs.existsSync(frontendDist)) {
  app.use(express.static(frontendDist));
  // SPA fallback — must come after all /api routes
  app.get("*", (req, res) => {
    res.sendFile(path.join(frontendDist, "index.html"));
  });
  console.log("📦  Serving built frontend from", frontendDist);
}

// ── Start ─────────────────────────────────────────────────────────────────────
setupMailer().then(() => {
  app.listen(PORT, "0.0.0.0", () => {
    const nets = require("os").networkInterfaces();
    const ip = Object.values(nets).flat().find(n => n.family === "IPv4" && !n.internal)?.address || "unknown";
    console.log(`🚀  Server → http://localhost:${PORT}  |  network: http://${ip}:${PORT}`);
  });
});
