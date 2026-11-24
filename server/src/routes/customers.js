// customers.js
// Routes for the customers of the logged-in shop.
// GET /api/customers?search=... → find returning customers by name or phone (new repair form)

import express from 'express';
import prisma from '../lib/prisma.js';
import { verifyFirebaseToken, requireShop } from '../middleware/auth.js';

const router = express.Router();

// Every route in this file needs a logged-in user with a shop
router.use(verifyFirebaseToken, requireShop);

// Search the customers of this shop (max 10 results)
router.get('/', async (req, res) => {
  try {
    const search = (req.query.search || '').trim();

    // Nothing typed yet → nothing to show
    if (!search) {
      return res.status(200).json([]);
    }

    // Phones are saved without spaces, so remove spaces from the search too
    const phoneSearch = search.replace(/\s/g, '');

    const customers = await prisma.customer.findMany({
      where: {
        shopId: req.shop.id,
        OR: [
          { name: { contains: search, mode: 'insensitive' } },
          { phone: { contains: phoneSearch } },
        ],
      },
      select: { id: true, name: true, phone: true },
      orderBy: { name: 'asc' },
      take: 10,
    });

    res.status(200).json(customers);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Could not search customers' });
  }
});

export default router;
