import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

export async function GET() {
  try {
    const completed = await prisma.completedIssuance.findMany({
      include: {
        School: true,
        Material: {
          include: {
            Subject: true,
          },
        },
      },
      orderBy: {
        DateDelivered: "desc",
      },
    });
    return NextResponse.json(completed);
  } catch (error) {
    console.error("Error fetching completed issuances:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
} 