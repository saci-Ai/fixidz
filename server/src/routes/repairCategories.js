// repairCategories.js
// Routes for the repair categories of the logged-in shop.
// GET /api/repair-categories → list (used for the "Reported problem" chips of the new repair form)

import express from 'express';
import prisma from '../lib/prisma.js';
import { verifyFirebaseToken, requireShop } from '../middleware/auth.js';

const router = express.Router();

// Every route in this file needs a logged-in user with a shop
router.use(verifyFirebaseToken, requireShop);

// List the categories of this shop only
router.get('/', async (req, res) => {
  try {
    const categories = await prisma.repairCategory.findMany({
      where: { shopId: req.shop.id },
      orderBy: { id: 'asc' },
    });
    res.status(200).json(categories);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Could not load the repair categories' });
  }
});

export default router;
