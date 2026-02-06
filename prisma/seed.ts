import prisma from "../src/lib/prisma";
import { hashPassword } from "../src/lib/hash";

async function main() {
  const barberShop = await prisma.barberShop.create({
    data: { name: "Barber Flow" }
  });

  const passwordHash = await hashPassword("changeme123");

  await prisma.user.create({
    data: {
      barberShopId: barberShop.id,
      email: "owner@barberflow.test",
      name: "Owner",
      passwordHash,
      role: "OWNER"
    }
  });
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
