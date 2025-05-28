const express = require('express');
const router = express.Router();
const { body, validationResult } = require('express-validator');
const Application = require('../models/Application');
const nodemailer = require('nodemailer');

// Configure nodemailer
const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

// Validation middleware
const validateApplication = [
  body('firstName').trim().notEmpty().withMessage('First name is required'),
  body('lastName').trim().notEmpty().withMessage('Last name is required'),
  body('email').isEmail().withMessage('Please enter a valid email'),
  body('phone').trim().notEmpty().withMessage('Phone number is required'),
  body('address.street').trim().notEmpty().withMessage('Street address is required'),
  body('address.city').trim().notEmpty().withMessage('City is required'),
  body('address.state').trim().notEmpty().withMessage('State is required'),
  body('address.zipCode').trim().notEmpty().withMessage('ZIP code is required'),
  body('licenseNumber').trim().notEmpty().withMessage('License number is required'),
  body('licenseState').trim().notEmpty().withMessage('License state is required'),
  body('experience').isNumeric().withMessage('Experience must be a number'),
  body('vehicleType').isIn(['CDL-A', 'CDL-B', 'CDL-C']).withMessage('Invalid vehicle type'),
];

// Submit new application
router.post('/', validateApplication, async (req, res) => {
  try {
    // Check for validation errors
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    // Create new application
    const application = new Application(req.body);
    await application.save();

    // Send confirmation email to applicant
    const mailOptions = {
      from: process.env.EMAIL_USER,
      to: application.email,
      subject: 'Application Received - Zebra Logistic',
      html: `
        <h1>Thank you for applying to Zebra Logistic!</h1>
        <p>Dear ${application.firstName} ${application.lastName},</p>
        <p>We have received your application for the driver position. Our team will review your application and get back to you soon.</p>
        <p>Application Details:</p>
        <ul>
          <li>Name: ${application.firstName} ${application.lastName}</li>
          <li>License Type: ${application.vehicleType}</li>
          <li>Experience: ${application.experience} years</li>
        </ul>
        <p>If you have any questions, please don't hesitate to contact us.</p>
        <p>Best regards,<br>Zebra Logistic Team</p>
      `,
    };

    await transporter.sendMail(mailOptions);

    // Send notification email to admin
    const adminMailOptions = {
      from: process.env.EMAIL_USER,
      to: process.env.ADMIN_EMAIL,
      subject: 'New Driver Application Received',
      html: `
        <h1>New Driver Application</h1>
        <p>A new driver application has been submitted:</p>
        <ul>
          <li>Name: ${application.firstName} ${application.lastName}</li>
          <li>Email: ${application.email}</li>
          <li>Phone: ${application.phone}</li>
          <li>License Type: ${application.vehicleType}</li>
          <li>Experience: ${application.experience} years</li>
        </ul>
        <p>Please review the application in the admin dashboard.</p>
      `,
    };

    await transporter.sendMail(adminMailOptions);

    res.status(201).json({
      message: 'Application submitted successfully',
      application: {
        id: application._id,
        firstName: application.firstName,
        lastName: application.lastName,
        email: application.email,
      },
    });
  } catch (error) {
    console.error('Error submitting application:', error);
    res.status(500).json({ message: 'Error submitting application' });
  }
});

// Get all applications (admin only)
router.get('/', async (req, res) => {
  try {
    const applications = await Application.find()
      .select('-__v')
      .sort({ createdAt: -1 });
    res.json(applications);
  } catch (error) {
    console.error('Error fetching applications:', error);
    res.status(500).json({ message: 'Error fetching applications' });
  }
});

// Get single application (admin only)
router.get('/:id', async (req, res) => {
  try {
    const application = await Application.findById(req.params.id).select('-__v');
    if (!application) {
      return res.status(404).json({ message: 'Application not found' });
    }
    res.json(application);
  } catch (error) {
    console.error('Error fetching application:', error);
    res.status(500).json({ message: 'Error fetching application' });
  }
});

// Update application status (admin only)
router.patch('/:id/status', async (req, res) => {
  try {
    const { status, notes } = req.body;
    const application = await Application.findById(req.params.id);

    if (!application) {
      return res.status(404).json({ message: 'Application not found' });
    }

    application.status = status;
    if (notes) {
      application.notes = notes;
    }

    await application.save();

    // Send status update email to applicant
    const mailOptions = {
      from: process.env.EMAIL_USER,
      to: application.email,
      subject: `Application Status Update - Zebra Logistic`,
      html: `
        <h1>Application Status Update</h1>
        <p>Dear ${application.firstName} ${application.lastName},</p>
        <p>Your application status has been updated to: <strong>${status}</strong></p>
        ${notes ? `<p>Notes: ${notes}</p>` : ''}
        <p>If you have any questions, please don't hesitate to contact us.</p>
        <p>Best regards,<br>Zebra Logistic Team</p>
      `,
    };

    await transporter.sendMail(mailOptions);

    res.json({
      message: 'Application status updated successfully',
      application: {
        id: application._id,
        status: application.status,
        notes: application.notes,
      },
    });
  } catch (error) {
    console.error('Error updating application status:', error);
    res.status(500).json({ message: 'Error updating application status' });
  }
});

module.exports = router; 