import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();
async function run() {
  const collection = await prisma.cmsCollection.findFirst({
    where: { slug: 'order', deletedAt: null }
  });
  if (!collection) {
    console.error("Order collection not found!");
    process.exit(1);
  }
  const migrations = await prisma.cmsSchemaMigration.findMany({
    where: { collectionId: collection.id }
  });
  console.log("MIGRATIONS FOR ORDER:", JSON.stringify(migrations, null, 2));
  process.exit(0);
}
run().catch(err => {
  console.error(err);
  process.exit(1);
});
