// auth.js
// Middleware that protects the API.
// 1. verifyFirebaseToken: checks the Firebase ID token and puts the user's uid in req.uid.
// 2. requireShop: finds the shop owned by that uid and puts it in req.shop.
// Every management route uses both, so all queries can use req.shop.id.

import { adminAuth } from '../lib/firebaseAdmin.js';
import prisma from '../lib/prisma.js';

// Checks the "Authorization: Bearer <token>" header sent by the React app
export async function verifyFirebaseToken(req, res, next) {
  const header = req.headers.authorization || '';

  // No token at all → 401
  if (!header.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Missing login token. Please log in.' });
  }

  const token = header.slice('Bearer '.length);

  try {
    // Firebase checks the signature and expiry of the token
    const decodedToken = await adminAuth.verifyIdToken(token);
    req.uid = decodedToken.uid;
    next();
  } catch (error) {
    return res.status(401).json({ error: 'Invalid or expired login token. Please log in again.' });
  }
}

// Finds the shop of the logged-in user (must run AFTER verifyFirebaseToken)
export async function requireShop(req, res, next) {
  try {
    const shop = await prisma.shop.findUnique({ where: { ownerUid: req.uid } });

    // The user has a Firebase account but did not create a shop yet → 403
    if (!shop) {
      return res.status(403).json({ error: 'No shop found for this account. Create your shop first.' });
    }

    req.shop = shop;
    next();
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: 'Could not load your shop' });
  }
}
