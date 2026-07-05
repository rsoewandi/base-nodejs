import prisma, { serializeBigInt } from "../config/prisma.js";

export async function getAll() {
  const rows = await prisma.item.findMany({ orderBy: { id: "asc" } });
  return serializeBigInt(rows);
}

export async function getById(id) {
  const row = await prisma.item.findUnique({ where: { id: BigInt(id) } });
  return row ? serializeBigInt(row) : null;
}

export async function create({ name }) {
  const row = await prisma.item.create({ data: { name } });
  return serializeBigInt(row);
}

export async function update(id, { name }) {
  const row = await prisma.item.update({
    where: { id: BigInt(id) },
    data: { name },
  });
  return serializeBigInt(row);
}

export async function remove(id) {
  await prisma.item.delete({ where: { id: BigInt(id) } });
  return true;
}
