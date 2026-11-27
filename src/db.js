import { PrismaClient } from "@prisma/client";

// Бүх controller энэ нэг client-ийг ашиглана
export const prisma = new PrismaClient();
