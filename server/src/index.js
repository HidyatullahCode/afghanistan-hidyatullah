import "dotenv/config";
import express from "express";
import cors from "cors";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import nodemailer from "nodemailer";
import { PrismaClient } from "@prisma/client";

const app = express();
const db = new PrismaClient();
const port = Number(process.env.PORT || 5000);
const isProduction = process.env.NODE_ENV === "production";
const allowedOrigins = (process.env.CLIENT_ORIGIN || "http://localhost:5173")
  .split(",")
  .map((origin) => origin.trim().replace(/\/$/, ""))
  .filter(Boolean);

if (isProduction && allowedOrigins.length === 0) {
  throw new Error("CLIENT_ORIGIN must contain the production frontend origin.");
}
if (isProduction && (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32)) {
  throw new Error("JWT_SECRET must contain at least 32 characters in production.");
}

app.disable("x-powered-by");
app.set("trust proxy", 1);
app.use(helmet());
app.use(cors({
  origin(origin, callback) {
    if (!origin || allowedOrigins.includes(origin.replace(/\/$/, ""))) {
      return callback(null, true);
    }
    return callback(new Error("Origin not allowed."));
  },
  methods: ["GET", "POST", "PATCH", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"],
  maxAge: 86400,
}));
app.use(express.json({ limit: "25kb", strict: true }));
app.use("/api/admin", (_req, res, next) => {
  res.set("Cache-Control", "no-store, no-cache, must-revalidate, private");
  res.set("Pragma", "no-cache");
  res.set("Expires", "0");
  next();
});
app.use("/api", rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 120,
  standardHeaders: "draft-8",
  legacyHeaders: false,
}));

const clean = (value) => typeof value === "string" ? value.trim() : "";
const emailOk = (value) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
const validDate = (value) => {
  if (!value) return true;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const parsed = new Date(`${value}T00:00:00.000Z`);
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value;
};
const bookingStatuses = new Set(["New", "Contacted", "Confirmed", "Cancelled", "Completed"]);

let smtpTransport;
function getSmtpTransport() {
  if (!smtpTransport) {
    smtpTransport = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT || 587),
      secure: process.env.SMTP_SECURE === "true",
      auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
      connectionTimeout: 10000,
      greetingTimeout: 10000,
      socketTimeout: 15000,
    });
  }
  return smtpTransport;
}

async function notify(subject, body) {
  const recipient = clean(process.env.CONTACT_EMAIL);
  if (!recipient) return;
  const safeSubject = subject.replace(/[\r\n]+/g, " ").slice(0, 180);

  if (process.env.RESEND_API_KEY && process.env.MAIL_FROM) {
    try {
      const response = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: process.env.MAIL_FROM,
          to: [recipient],
          subject: safeSubject,
          text: body,
        }),
        signal: AbortSignal.timeout(10000),
      });
      if (!response.ok) {
        throw new Error(`Resend returned HTTP ${response.status}`);
      }
      return;
    } catch (error) {
      console.error("Email notification via Resend failed:", error.message);
    }
  }

  if (!process.env.SMTP_HOST || !process.env.SMTP_USER || !process.env.SMTP_PASS) return;
  try {
    await getSmtpTransport().sendMail({
      from: process.env.MAIL_FROM || process.env.SMTP_USER,
      to: recipient,
      subject: safeSubject,
      text: body,
    });
  } catch (error) {
    console.error("Email notification via SMTP failed:", error.message);
  }
}

function auth(req, res, next) {
  const header = clean(req.headers.authorization);
  const match = /^Bearer\s+(.+)$/i.exec(header);
  if (!match || !process.env.JWT_SECRET) {
    return res.status(401).json({ error: "Please sign in again." });
  }

  try {
    const payload = jwt.verify(match[1], process.env.JWT_SECRET, {
      algorithms: ["HS256"],
      issuer: "afghanistan-tours-api",
      audience: "afghanistan-tours-admin",
    });
    if (payload.role !== "admin") {
      return res.status(403).json({ error: "Administrator access required." });
    }
    req.user = payload;
    return next();
  } catch {
    return res.status(401).json({ error: "Please sign in again." });
  }
}

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: { error: "Too many sign-in attempts. Please wait 15 minutes and try again." },
});
const enquiryLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  limit: 10,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: { error: "Too many enquiries from this connection. Please try again later." },
});
const messageLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: { error: "Too many messages. Please try again later." },
});

app.get("/api/health", async (_req, res) => {
  try {
    await db.$queryRaw`SELECT 1`;
    return res.json({
      status: "ok",
      service: "afghanistan-tours-api",
      database: "connected",
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error("Health check database failure:", error.message);
    return res.status(503).json({
      status: "error",
      service: "afghanistan-tours-api",
      database: "unavailable",
    });
  }
});

app.post("/api/bookings", enquiryLimiter, async (req, res) => {
  try {
    const body = req.body || {};
    const name = clean(body.name);
    const email = clean(body.email).toLowerCase();
    const tourId = clean(body.tourId);
    const tourName = clean(body.tourName);
    const phone = clean(body.phone);
    const date = clean(body.date);
    const message = clean(body.message);
    const guests = Number(body.guests ?? 1);

    if (name.length < 2 || name.length > 100) {
      return res.status(400).json({ error: "Enter a name between 2 and 100 characters." });
    }
    if (!emailOk(email) || email.length > 254) {
      return res.status(400).json({ error: "Enter a valid email address." });
    }
    if (!tourId || tourId.length > 80 || !tourName || tourName.length > 160) {
      return res.status(400).json({ error: "Select a valid tour." });
    }
    if (!Number.isInteger(guests) || guests < 1 || guests > 30) {
      return res.status(400).json({ error: "Guest count must be between 1 and 30." });
    }
    if (phone.length > 40 || message.length > 2000) {
      return res.status(400).json({ error: "Some fields are longer than allowed." });
    }
    if (!validDate(date)) {
      return res.status(400).json({ error: "Enter a valid preferred date." });
    }

    const booking = await db.booking.create({
      data: {
        name,
        email,
        tourId,
        tourName,
        phone: phone || null,
        date: date || null,
        guests,
        message: message || null,
      },
    });

    await notify(
      `New tour enquiry: ${tourName}`,
      [
        "A new tour enquiry has been saved.",
        "",
        `Reference: ${booking.id}`,
        `Tour: ${tourName}`,
        `Customer: ${name}`,
        `Email: ${email}`,
        `Phone: ${phone || "Not provided"}`,
        `Preferred date: ${date || "Flexible / not specified"}`,
        `Guests: ${guests}`,
        "",
        "Customer message:",
        message || "No additional message provided.",
        "",
        `Status: ${booking.status}`,
      ].join("\n"),
    );

    return res.status(201).json({
      ok: true,
      bookingId: booking.id,
      status: booking.status,
    });
  } catch (error) {
    console.error("Booking creation failed:", error.message);
    return res.status(500).json({
      error: "Could not save your enquiry. Please try again or contact our team.",
    });
  }
});

app.post("/api/messages", messageLimiter, async (req, res) => {
  try {
    const body = req.body || {};
    const name = clean(body.name);
    const email = clean(body.email).toLowerCase();
    const phone = clean(body.phone);
    const message = clean(body.message);

    if (name.length < 2 || name.length > 100) {
      return res.status(400).json({ error: "Enter a name between 2 and 100 characters." });
    }
    if (!emailOk(email) || email.length > 254) {
      return res.status(400).json({ error: "Enter a valid email address." });
    }
    if (phone.length > 40 || message.length < 5 || message.length > 3000) {
      return res.status(400).json({ error: "Enter a message between 5 and 3000 characters." });
    }

    const saved = await db.message.create({
      data: { name, email, phone: phone || null, message },
    });

    await notify(
      "New website message",
      `From: ${name} <${email}>\nPhone: ${phone || "Not provided"}\n\n${message}`,
    );
    return res.status(201).json({ ok: true, id: saved.id });
  } catch (error) {
    console.error("Message creation failed:", error.message);
    return res.status(500).json({ error: "Could not save your message. Please try again." });
  }
});

app.post("/api/admin/login", loginLimiter, async (req, res) => {
  try {
    const password = typeof req.body?.password === "string" ? req.body.password : "";
    if (!process.env.ADMIN_PASSWORD_HASH || !process.env.JWT_SECRET) {
      return res.status(503).json({ error: "Admin login is not configured." });
    }
    if (!password || password.length > 200) {
      return res.status(400).json({ error: "Enter your administrator password." });
    }

    const valid = await bcrypt.compare(password, process.env.ADMIN_PASSWORD_HASH);
    if (!valid) {
      return res.status(401).json({ error: "Incorrect password." });
    }

    const token = jwt.sign(
      { role: "admin" },
      process.env.JWT_SECRET,
      { algorithm: "HS256", expiresIn: "8h", issuer: "afghanistan-tours-api", audience: "afghanistan-tours-admin" },
    );
    return res.json({ token, expiresIn: 28800 });
  } catch (error) {
    console.error("Administrator sign-in failed:", error.message);
    return res.status(500).json({ error: "Could not sign in. Please try again." });
  }
});

app.get("/api/admin/bookings", auth, async (_req, res) => {
  try {
    const bookings = await db.booking.findMany({
      orderBy: { createdAt: "desc" },
      take: 200,
    });
    return res.json({ bookings });
  } catch (error) {
    console.error("Booking list failed:", error.message);
    return res.status(500).json({ error: "Could not load bookings." });
  }
});

app.get("/api/admin/messages", auth, async (_req, res) => {
  try {
    const messages = await db.message.findMany({
      orderBy: { createdAt: "desc" },
      take: 200,
    });
    return res.json({ messages });
  } catch (error) {
    console.error("Message list failed:", error.message);
    return res.status(500).json({ error: "Could not load messages." });
  }
});

app.patch("/api/admin/bookings/:id", auth, async (req, res) => {
  const id = clean(req.params.id);
  const status = clean(req.body?.status);
  if (!id || id.length > 40) {
    return res.status(400).json({ error: "Invalid booking reference." });
  }
  if (!bookingStatuses.has(status)) {
    return res.status(400).json({ error: "Invalid booking status." });
  }

  try {
    const booking = await db.booking.update({
      where: { id },
      data: { status },
    });
    return res.json({ booking });
  } catch (error) {
    if (error.code === "P2025") {
      return res.status(404).json({ error: "Booking not found." });
    }
    console.error("Booking update failed:", error.message);
    return res.status(500).json({ error: "Could not update booking status." });
  }
});

app.patch("/api/admin/messages/:id", auth, async (req, res) => {
  const id = clean(req.params.id);
  if (!id || id.length > 40 || typeof req.body?.isRead !== "boolean") {
    return res.status(400).json({ error: "A valid message reference and read status are required." });
  }

  try {
    const message = await db.message.update({
      where: { id },
      data: { isRead: req.body.isRead },
    });
    return res.json({ message });
  } catch (error) {
    if (error.code === "P2025") {
      return res.status(404).json({ error: "Message not found." });
    }
    console.error("Message update failed:", error.message);
    return res.status(500).json({ error: "Could not update message status." });
  }
});

app.post("/api/payments/checkout", (_req, res) => {
  return res.status(503).json({
    enabled: false,
    error: "Online payments are not configured. Contact the business to arrange payment.",
  });
});

app.use((error, _req, res, _next) => {
  if (error instanceof SyntaxError && "body" in error) {
    return res.status(400).json({ error: "Request body must contain valid JSON." });
  }
  if (error.message === "Origin not allowed.") {
    return res.status(403).json({ error: "This website origin is not allowed." });
  }
  console.error("Unhandled API error:", error.message);
  return res.status(500).json({ error: "An unexpected server error occurred." });
});

const server = app.listen(port, "0.0.0.0", () => {
  console.log(`Afghanistan Tours API listening on port ${port}`);
});

async function shutdown(signal) {
  console.log(`${signal} received. Closing API connections...`);
  server.close(async () => {
    try {
      await db.$disconnect();
      if (smtpTransport) smtpTransport.close();
      process.exit(0);
    } catch (error) {
      console.error("Shutdown error:", error.message);
      process.exit(1);
    }
  });
  setTimeout(() => process.exit(1), 10000).unref();
}

process.on("SIGTERM", () => shutdown("SIGTERM"));
process.on("SIGINT", () => shutdown("SIGINT"));
