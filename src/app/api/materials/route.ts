// app/api/materials/route.ts
import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";

export async function GET() {
  const materials = await prisma.material.findMany({
    include: {
      Subject: true,
    },
  });
  return NextResponse.json(materials);
}

export async function POST(req: Request) {
  try {
    const body = await req.json();

    // Validate required fields
    if (!body.itemName || !body.subjectId || !body.gradeLevel || !body.unit || !body.dateAcquired) {
      return NextResponse.json(
        { message: "Missing required fields" },
        { status: 400 }
      );
    }

    // Get the subject to get its category
    const subject = await prisma.subject.findUnique({
      where: { SubjectID: parseInt(body.subjectId) },
    });

    if (!subject) {
      return NextResponse.json(
        { message: "Invalid subject ID" },
        { status: 400 }
      );
    }

    const created = await prisma.material.create({
      data: {
        ItemName: body.itemName,
        Category: body.Category, // Use LR Type from the form
        GradeLevel: Number(body.gradeLevel),
        SubjectID: parseInt(body.subjectId),
        Unit: Number(body.unit),
        PublisherSource: body.publisherSource || null,
        FundingSource: body.fundingSource || null,
        DateAcquired: new Date(body.dateAcquired),
      },
      include: {
        Subject: true, // Include subject data in response
      },
    });

    // Revalidate the materials page so the new item appears
    revalidatePath('/inventory');

    return NextResponse.json(created);
  } catch (error) {
    console.error('Error creating material:', error);
    return NextResponse.json(
      { message: "Failed to create material" },
      { status: 500 }
    );
  }
}
