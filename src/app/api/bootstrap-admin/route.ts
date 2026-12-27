import { NextResponse } from "next/server";
import crypto from "node:crypto";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

// Rota de PRIMEIRO acesso. Fica DESLIGADA (404) a menos que o ambiente defina os tres valores:
// BOOTSTRAP_TOKEN, BOOTSTRAP_ADMIN_EMAIL e BOOTSTRAP_ADMIN_PASSWORD. Depois de criar o admin,
// remova essas variaveis. Nenhum valor fica escrito no codigo e a senha nunca e devolvida.
function igual(a: string, b: string) {
  const x = Buffer.from(a);
  const y = Buffer.from(b);
  return x.length === y.length && crypto.timingSafeEqual(x, y);
}

async function bootstrap(req: Request) {
  const esperado = process.env.BOOTSTRAP_TOKEN;
  const adminEmail = process.env.BOOTSTRAP_ADMIN_EMAIL;
  const adminPassword = process.env.BOOTSTRAP_ADMIN_PASSWORD;
  if (!esperado || !adminEmail || !adminPassword) {
    return NextResponse.json({ error: "not found" }, { status: 404 });
  }
  const token = new URL(req.url).searchParams.get("token") || "";
  if (!igual(token, esperado)) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  const passwordHash = await bcrypt.hash(adminPassword, 10);
  const user = await prisma.user.upsert({
    where: { email: adminEmail },
    update: {},
    create: {
      email: adminEmail,
      password: passwordHash,
      name: "Administrador",
      role: "ADMIN",
    },
  });

  return NextResponse.json({
    ok: true,
    user: { email: user.email, role: user.role },
    message: "Admin criado. Remova as variaveis BOOTSTRAP_* do ambiente.",
  });
}

export const GET = bootstrap;
export const POST = bootstrap;
