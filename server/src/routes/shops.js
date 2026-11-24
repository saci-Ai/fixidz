// shops.js
// Routes for the shop of the logged-in user.
// POST /api/shops    → create the shop right after Firebase sign up (+ default categories)
// GET  /api/shops/me → get the shop of the logged-in user

import express from 'express';
import prisma from '../lib/prisma.js';
import { verifyFirebaseToken, requireShop } from '../middleware/auth.js';

const router = express.Router();

// Categories created automatically for every new shop
const DEFAULT_REPAIR_CATEGORIES = [
  'Cracked screen',
  'Battery',
  'Charging port',
  'Water damage',
  'No power',
  'Software',
  'Other',
];
const DEFAULT_PART_CATEGORIES = ['Screens', 'Batteries', 'Charging ports', 'Other'];

// Create the shop of the logged-in Firebase user
// Only verifyFirebaseToken here: the user has no shop yet, that is what we are creating.
router.post('/', verifyFirebaseToken, async (req, res) => {
  try {
    const name = (req.body.name || '').trim();
    const phone = (req.body.phone || '').trim();
    const address = (req.body.address || '').trim();

    // Validate required fields
    if (!name) {
      return res.status(400).json({ error: 'Shop name is required', fields: { name: 'Shop name is required' } });
    }
    if (!phone) {
      return res.status(400).json({ error: 'Shop phone is required', fields: { phone: 'Shop phone is required' } });
    }

    // One Firebase user can only have one shop
    const existingShop = await prisma.shop.findUnique({ where: { ownerUid: req.uid } });
    if (existingShop) {
      return res.status(400).json({ error: 'This account already has a shop' });
    }

    // Create the shop and its default categories in one go
    const shop = await prisma.shop.create({
      data: {
        name,
        phone,
        address: address || null,
        ownerUid: req.uid, // the uid comes from the verified token, never from the body
        repairCategories: {
          create: DEFAULT_REPAIR_CATEGORIES.map((categoryName) => ({ name: categoryName, isDefault: true })),
        },
        partCategories: {
          create: DEFAULT_PART_CATEGORIES.map((categoryName) => ({ name: categoryName, isDefault: true })),
        },
      },
    });

    res.status(201).json(shop);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Could not create the shop' });
  }
});

// Return the shop of the logged-in user (403 from requireShop if there is none)
router.get('/me', verifyFirebaseToken, requireShop, (req, res) => {
  res.status(200).json(req.shop);
});

export default router;
