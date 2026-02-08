const express = require("express");
const router = express.Router();
const nodemailer = require("nodemailer");
const validator = require("validator");

const Contact = require("../models/Contact");
const contactLimiter = require("../middleware/rateLimiter");

// ===== Nodemailer Setup =====
const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

// ===== Contact Form Submit =====
router.post("/submit", contactLimiter, async (req, res) => {
  try {
    const { name, email, subject, message } = req.body;

    // ---- Basic validation ----
    if (!name || !email || !message) {
      return res.status(400).json({
        message: "Name, email and message are required",
      });
    }

    // ---- Email validation ----
    if (!validator.isEmail(email)) {
      return res.status(400).json({
        message: "Invalid email address",
      });
    }

    // ---- Save to MongoDB ----
    const newContact = new Contact({
      name,
      email,
      subject,
      message,
    });

    await newContact.save();

    // ---- Send Email to YOU ----
    await transporter.sendMail({
      from: `"Portfolio Contact" <${process.env.EMAIL_USER}>`,
      to: process.env.EMAIL_USER,
      subject: subject || "New Portfolio Message",
      html: `
        <h2>📩 New Message Received</h2>
        <p><strong>Name:</strong> ${name}</p>
        <p><strong>Email:</strong> ${email}</p>
        <p><strong>Subject:</strong> ${subject || "N/A"}</p>
        <p><strong>Message:</strong></p>
        <p>${message}</p>
        <hr/>
        <small>Sent from your portfolio website</small>
      `,
    });

    // ---- Success ----
    res.status(201).json({
      message: "Message sent successfully",
    });
  } catch (error) {
    console.error("❌ Contact API Error:", error);
    res.status(500).json({
      message: "Server error. Please try again later.",
    });
  }
});

module.exports = router;
