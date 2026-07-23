const { PrismaClient } = require('@prisma/client');

// Prevents creating a new PrismaClient on every nodemon reload in dev,
// which would otherwise exhaust Neon's connection pool.
const globalForPrisma = global;

const prisma =
  globalForPrisma.prisma ||
  new PrismaClient({
    log: process.env.NODE_ENV === 'development' ? ['warn', 'error'] : ['error'],
  });

if (process.env.NODE_ENV !== 'production') {
  globalForPrisma.prisma = prisma;
}

module.exports = prisma;
