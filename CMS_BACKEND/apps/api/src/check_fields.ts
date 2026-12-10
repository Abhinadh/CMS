import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();
async function run() {
  const collections = await prisma.cmsCollection.findMany({
    include: { fields: true }
  });
  console.log("COLLECTIONS & FIELDS:", JSON.stringify(collections, null, 2));
  process.exit(0);
}
run().catch(err => {
  console.error(err);
  process.exit(1);
});
