// prisma.js
// Creates ONE Prisma client that the whole server shares to talk to the Neon database.

import { PrismaClient } from '@prisma/client';

// A single shared client (creating many clients would open too many DB connections)
const prisma = new PrismaClient();

export default prisma;
