const Contact = require("../models/Contact");

exports.submitContact = async (req, res) => {
  try {
    const { name, email, subject, message } = req.body;

    if (!name || !email || !message) {
      return res.status(400).json({
        message: "Name, Email and Message are required",
      });
    }

    await Contact.create({
      name,
      email,
      subject,
      message,
    });

    res.status(201).json({
      message: "Message received successfully",
    });
  } catch (error) {
    res.status(500).json({
      message: "Server error",
    });
  }
};
