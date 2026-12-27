import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();
const email = process.env.CHECK_USER_EMAIL;
const password = process.env.CHECK_USER_PASSWORD;
if (!email || !password) throw new Error("Defina CHECK_USER_EMAIL e CHECK_USER_PASSWORD.");

const user = await prisma.user.findUnique({ where: { email } });
console.log("user:", user ? { id: user.id, email: user.email, name: user.name, role: user.role, hashStart: user.password.slice(0, 7) } : null);

if (user) {
  const ok = await bcrypt.compare(password, user.password);
  console.log("bcrypt.compare:", ok);
}
await prisma.$disconnect();
