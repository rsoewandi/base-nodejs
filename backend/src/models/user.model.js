import prisma, { serializeBigInt } from "../config/prisma.js";

export async function findByEmail(email) {
  const row = await prisma.user.findUnique({ where: { email } });
  return row ? serializeBigInt(row) : null;
}

export async function create({ email, password_hash }) {
  const row = await prisma.user.create({
    data: { email, password_hash },
  });
  return serializeBigInt(row);
}

export async function findById(id) {
  const row = await prisma.user.findUnique({ where: { id: BigInt(id) } });
  return row ? serializeBigInt(row) : null;
}
