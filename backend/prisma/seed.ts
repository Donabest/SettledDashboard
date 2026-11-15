import { prisma } from "../src/lib/client";
import { hash } from "bcrypt-ts";

(async () => {
  const email = process.env.ADMIN_EMAIL!;
  const password = process.env.ADMIN_PASS!;

  await prisma.user.upsert({
    where: { email },
    update: {},
    create: {
      name: "ADMIN",
      email,
      password: await hash(password, 12),
      role: "Admin",
    },
  });

  console.log("ADMIN IS READY");
  await prisma.$disconnect();
})();
