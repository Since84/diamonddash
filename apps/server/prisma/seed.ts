import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  const players = [
    {
      firstName: "Ava",
      lastName: "Johnson",
      number: 4,
      positionsCsv: "SS,2B",
      throws: "R",
      bats: "R",
    },
    {
      firstName: "Mia",
      lastName: "Lopez",
      number: 7,
      positionsCsv: "P,1B",
      throws: "R",
      bats: "L",
    },
    {
      firstName: "Zoe",
      lastName: "Nguyen",
      number: 12,
      positionsCsv: "CF",
      throws: "R",
      bats: "R",
    },
  ];
  await prisma.player.createMany({ data: players });
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
