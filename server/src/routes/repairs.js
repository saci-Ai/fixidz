// repairs.js
// Routes for the repairs of the logged-in shop.
// GET  /api/repairs?search=&status=&date= → list with search and filters
// POST /api/repairs                       → create a repair (customer, device, accessories, first status)
// GET  /api/repairs/:id                   → one repair (404 if it belongs to another shop)
// PATCH /api/repairs/:id/status           → change the status and save it in the status history

import crypto from 'crypto';
import express from 'express';
import prisma from '../lib/prisma.js';
import { verifyFirebaseToken, requireShop } from '../middleware/auth.js';

const router = express.Router();

// Every route in this file needs a logged-in user with a shop
router.use(verifyFirebaseToken, requireShop);

// The allowed status values (same as the RepairStatus enum in schema.prisma)
const REPAIR_STATUSES = [
  'RECEIVED',
  'UNDER_DIAGNOSIS',
  'WAITING_FOR_PARTS',
  'IN_PROGRESS',
  'READY_FOR_PICKUP',
  'DELIVERED',
  'CANCELLED',
];

// Everything the Repair details page needs (used by GET /:id and PATCH /:id/status)
const REPAIR_DETAILS_INCLUDE = {
  customer: true,
  device: true,
  category: true,
  accessories: true,
  statusHistory: { orderBy: { changedAt: 'desc' } }, // newest first
  payments: true,
  warranty: true,
};

// The allowed values of the date filter
const DATE_FILTERS = ['all', 'today', 'week', 'month'];

// Turns a date filter ("today", "week", "month") into the first date to show
function getStartDate(dateFilter) {
  const now = new Date();

  if (dateFilter === 'today') {
    return new Date(now.getFullYear(), now.getMonth(), now.getDate());
  }
  if (dateFilter === 'week') {
    return new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
  }
  if (dateFilter === 'month') {
    return new Date(now.getFullYear(), now.getMonth(), 1);
  }
  return null; // "all" → no date limit
}

// Builds the readable repair code, e.g. 1 → "FX-0001"
function buildRepairCode(repairNumber) {
  return 'FX-' + String(repairNumber).padStart(4, '0');
}

// Creates a random, unguessable token for the public tracking page
function createTrackingToken() {
  return crypto.randomBytes(16).toString('hex');
}

// ---------------------------------------------------------------------------
// GET /api/repairs → list the repairs of this shop, newest first
// ---------------------------------------------------------------------------
router.get('/', async (req, res) => {
  try {
    const search = (req.query.search || '').trim();
    const status = req.query.status || '';
    const dateFilter = req.query.date || 'all';

    // Check the filter values
    if (status && !REPAIR_STATUSES.includes(status)) {
      return res.status(400).json({ error: `status must be one of: ${REPAIR_STATUSES.join(', ')}` });
    }
    if (!DATE_FILTERS.includes(dateFilter)) {
      return res.status(400).json({ error: `date must be one of: ${DATE_FILTERS.join(', ')}` });
    }

    // Always limit to this shop
    const where = { shopId: req.shop.id };

    // Status filter
    if (status) {
      where.status = status;
    }

    // Date filter
    const startDate = getStartDate(dateFilter);
    if (startDate) {
      where.createdAt = { gte: startDate };
    }

    // Search in code, customer name, customer phone, device brand and model
    if (search) {
      const phoneSearch = search.replace(/\s/g, '');
      where.OR = [
        { code: { contains: search, mode: 'insensitive' } },
        { customer: { name: { contains: search, mode: 'insensitive' } } },
        { customer: { phone: { contains: phoneSearch } } },
        { device: { brand: { contains: search, mode: 'insensitive' } } },
        { device: { model: { contains: search, mode: 'insensitive' } } },
      ];
    }

    // Run the filtered list and the total count of the shop together
    const [repairs, total] = await Promise.all([
      prisma.repair.findMany({
        where,
        include: {
          customer: { select: { id: true, name: true, phone: true } },
          device: true,
          category: true,
        },
        orderBy: { createdAt: 'desc' },
      }),
      prisma.repair.count({ where: { shopId: req.shop.id } }),
    ]);

    res.status(200).json({ repairs, total });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Could not load the repairs' });
  }
});

// ---------------------------------------------------------------------------
// POST /api/repairs → create a new repair
// ---------------------------------------------------------------------------
router.post('/', async (req, res) => {
  try {
    const body = req.body;
    const shopId = req.shop.id;
    const fieldErrors = {}; // field name → error message

    // --- Customer: either an existing customer (customerId) or a new one (name + phone) ---
    let existingCustomer = null;
    const customerName = (body.customerName || '').trim();
    const customerPhone = String(body.customerPhone || '').replace(/\s/g, '');

    if (body.customerId) {
      // The customer must belong to THIS shop
      const customerId = Number(body.customerId);
      if (Number.isInteger(customerId)) {
        existingCustomer = await prisma.customer.findFirst({ where: { id: customerId, shopId } });
      }
      if (!existingCustomer) {
        fieldErrors.customerId = 'Customer not found in your shop';
      }
    } else {
      if (!customerName) {
        fieldErrors.customerName = 'Customer name is required';
      }
      if (!customerPhone) {
        fieldErrors.customerPhone = 'Phone number is required';
      } else if (!/^\d{10}$/.test(customerPhone)) {
        fieldErrors.customerPhone = 'Phone number must have exactly 10 digits';
      }
    }

    // --- Device ---
    const deviceType = (body.deviceType || '').trim() || 'Phone';
    const deviceBrand = (body.deviceBrand || '').trim();
    const deviceModel = (body.deviceModel || '').trim();
    if (!deviceBrand) {
      fieldErrors.deviceBrand = 'Device brand is required';
    }

    // --- Category (optional): must belong to THIS shop ---
    let categoryId = null;
    if (body.categoryId) {
      const requestedCategoryId = Number(body.categoryId);
      let category = null;
      if (Number.isInteger(requestedCategoryId)) {
        category = await prisma.repairCategory.findFirst({ where: { id: requestedCategoryId, shopId } });
      }
      if (!category) {
        fieldErrors.categoryId = 'Category not found in your shop';
      } else {
        categoryId = category.id;
      }
    }

    // --- Problem description (optional, BR-01) ---
    const problemDescription = (body.problemDescription || '').trim() || null;

    // --- Price (optional, BR-01): empty → null, otherwise a whole number >= 0 ---
    let price = null;
    if (body.price !== undefined && body.price !== null && body.price !== '') {
      price = Number(body.price);
      if (!Number.isInteger(price) || price < 0) {
        fieldErrors.price = 'Price must be a whole number of DA, 0 or more';
      }
    }

    // --- Accessories (optional): a list of labels like "Charger" ---
    let accessoryLabels = [];
    if (body.accessories !== undefined) {
      if (!Array.isArray(body.accessories)) {
        fieldErrors.accessories = 'Accessories must be a list';
      } else {
        // Keep non-empty labels, without duplicates
        const cleaned = body.accessories.map((label) => String(label).trim()).filter((label) => label !== '');
        accessoryLabels = [...new Set(cleaned)];
      }
    }

    // Stop here if any field is wrong
    if (Object.keys(fieldErrors).length > 0) {
      return res.status(400).json({ error: 'Please fix the highlighted fields', fields: fieldErrors });
    }

    // --- Save everything in ONE transaction (all or nothing) ---
    const repair = await prisma.$transaction(
      async (tx) => {
        // 1. Take the next repair number of this shop (the update also locks the row,
        //    so two repairs created at the same time cannot get the same code)
        const updatedShop = await tx.shop.update({
          where: { id: shopId },
          data: { nextRepairNumber: { increment: 1 } },
        });
        const code = buildRepairCode(updatedShop.nextRepairNumber - 1);

        // 2. Customer: use the picked one, or find-or-create by phone in this shop
        let customer = existingCustomer;
        if (!customer) {
          customer = await tx.customer.upsert({
            where: { shopId_phone: { shopId, phone: customerPhone } },
            update: {}, // already a customer of this shop → keep their data
            create: { shopId, name: customerName, phone: customerPhone },
          });
        }

        // 3. Device: reuse the same device of this customer if it already exists
        let device = await tx.device.findFirst({
          where: { customerId: customer.id, type: deviceType, brand: deviceBrand, model: deviceModel || null },
        });
        if (!device) {
          device = await tx.device.create({
            data: { customerId: customer.id, type: deviceType, brand: deviceBrand, model: deviceModel || null },
          });
        }

        // 4. The repair, its accessories and its first status history row (RECEIVED)
        return tx.repair.create({
          data: {
            shopId,
            customerId: customer.id,
            deviceId: device.id,
            categoryId,
            code,
            trackingToken: createTrackingToken(),
            status: 'RECEIVED',
            problemDescription,
            price,
            accessories: { create: accessoryLabels.map((label) => ({ label })) },
            statusHistory: { create: { status: 'RECEIVED' } },
          },
          include: { customer: true, device: true, category: true, accessories: true, statusHistory: true },
        });
      },
      { maxWait: 10000, timeout: 15000 } // Neon can be slow to wake up, give it time
    );

    res.status(201).json(repair);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Could not create the repair' });
  }
});

// ---------------------------------------------------------------------------
// GET /api/repairs/:id → one repair of this shop
// ---------------------------------------------------------------------------
router.get('/:id', async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) {
      return res.status(400).json({ error: 'id must be a number' });
    }

    // findFirst with shopId: a repair of another shop is simply "not found"
    const repair = await prisma.repair.findFirst({
      where: { id, shopId: req.shop.id },
      include: REPAIR_DETAILS_INCLUDE,
    });

    if (!repair) {
      return res.status(404).json({ error: 'Repair not found' });
    }

    res.status(200).json(repair);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Could not load the repair' });
  }
});

// ---------------------------------------------------------------------------
// PATCH /api/repairs/:id/status → change the status of one repair of this shop
// Body: { status: "IN_PROGRESS" }
// ---------------------------------------------------------------------------
router.patch('/:id/status', async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) {
      return res.status(400).json({ error: 'id must be a number' });
    }

    // The new status must be one of the 7 allowed values
    const status = req.body ? req.body.status : undefined;
    if (!REPAIR_STATUSES.includes(status)) {
      const message = `status must be one of: ${REPAIR_STATUSES.join(', ')}`;
      return res.status(400).json({ error: message, fields: { status: message } });
    }

    // Update the repair and add the history row in ONE transaction (all or nothing).
    // The transaction returns { notFound }, { sameStatus } or { repair }.
    const result = await prisma.$transaction(
      async (tx) => {
        // 1. The repair must belong to THIS shop (otherwise it is "not found")
        const repair = await tx.repair.findFirst({ where: { id, shopId: req.shop.id } });
        if (!repair) {
          return { notFound: true };
        }

        // 2. Nothing to change → do not add a duplicate history row
        if (repair.status === status) {
          return { sameStatus: true };
        }

        // 3. Save the new status and a status history row (changedAt = now, date and time)
        await tx.repair.update({ where: { id: repair.id }, data: { status } });
        await tx.statusHistory.create({ data: { repairId: repair.id, status } });

        // 4. Send back the full repair, like GET /:id
        const updatedRepair = await tx.repair.findUnique({
          where: { id: repair.id },
          include: REPAIR_DETAILS_INCLUDE,
        });
        return { repair: updatedRepair };
      },
      { maxWait: 10000, timeout: 15000 } // Neon can be slow to wake up, give it time
    );

    if (result.notFound) {
      return res.status(404).json({ error: 'Repair not found' });
    }
    if (result.sameStatus) {
      const message = `The repair is already ${status}`;
      return res.status(400).json({ error: message, fields: { status: message } });
    }

    res.status(200).json(result.repair);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Could not change the status' });
  }
});

export default router;
