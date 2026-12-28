import express from 'express';
import Settings from '../models/Settings';
import { requireAuth } from '../middleware/auth';

const router = express.Router();

// GET /api/settings - Fetch global settings (creates empty if none exist)
router.get('/', async (req, res, next) => {
  try {
    let settings = await Settings.findOne();
    if (!settings) {
      settings = await Settings.create({});
    }
    res.json(settings);
  } catch (error) {
    next(error);
  }
});

// PUT /api/settings - Update global settings
router.put('/', requireAuth, async (req, res, next) => {
  try {
    const { 
      bankName, accountNumber, ifscCode, upiId, upiNumber, upiQrCode, signatureName, signatureDesignation,
      emailJsConfig, disqusShortname
    } = req.body;
    
    let settings = await Settings.findOne();
    if (!settings) {
      settings = new Settings();
    }
    
    if (bankName !== undefined) settings.bankName = bankName;
    if (accountNumber !== undefined) settings.accountNumber = accountNumber;
    if (ifscCode !== undefined) settings.ifscCode = ifscCode;
    if (upiId !== undefined) settings.upiId = upiId;
    if (upiNumber !== undefined) settings.upiNumber = upiNumber;
    if (upiQrCode !== undefined) settings.upiQrCode = upiQrCode;
    if (signatureName !== undefined) settings.signatureName = signatureName;
    if (signatureDesignation !== undefined) settings.signatureDesignation = signatureDesignation;
    if (emailJsConfig !== undefined) settings.emailJsConfig = emailJsConfig;
    if (disqusShortname !== undefined) settings.disqusShortname = disqusShortname;
    
    await settings.save();
    res.json(settings);
  } catch (error) {
    next(error);
  }
});

export default router;
