import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();
async function run() {
  const columns = await prisma.$queryRawUnsafe(`
    SELECT column_name, data_type 
    FROM information_schema.columns 
    WHERE table_name = 'user_data' 
    ORDER BY ordinal_position;
  `);
  console.log("COLUMNS OF USER_DATA IN DB:", JSON.stringify(columns, null, 2));
  process.exit(0);
}
run().catch(err => {
  console.error(err);
  process.exit(1);
});
