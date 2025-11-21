// app/api/login/route.ts
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(req: Request) {
  const { username, password } = await req.json();

  const user = await prisma.user.findFirst({
    where: { username },
  });

  if (!user || user.password !== password) {
    return NextResponse.json({ success: false, message: "Invalid credentials" }, { status: 401 });
  }

  return NextResponse.json({ success: true, message: "Login successful", userID: user.userID });
}