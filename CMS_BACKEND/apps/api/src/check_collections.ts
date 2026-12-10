import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

async function main() {
  try {
    const collections = await prisma.cmsCollection.findMany({
      include: { fields: true }
    });
    console.log("Database CMS Collections:", JSON.stringify(collections, null, 2));
  } catch (err) {
    console.error("Failed to query collections:", err);
  } finally {
    await prisma.$disconnect();
  }
}

main();
