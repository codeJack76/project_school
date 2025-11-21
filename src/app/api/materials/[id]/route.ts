import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { Prisma } from '@prisma/client';

// PATCH /api/materials/[id]
export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const materialId = parseInt(params.id, 10);
    if (isNaN(materialId)) {
      return new NextResponse('Invalid ID', { status: 400 });
    }

    const body = await req.json();

    const updatedMaterial = await prisma.material.update({
      where: { ItemID: materialId },
      data: {
        ItemName: body.ItemName,
        Category: body.Category,
        GradeLevel: body.GradeLevel,
        SubjectID: body.Subject.SubjectID, // Use SubjectID from the selected subject
        Unit: body.Unit,
        PublisherSource: body.PublisherSource ?? null,
        FundingSource: body.FundingSource ?? null,
        DateAcquired: new Date(body.DateAcquired),
      },
      include: {
        Subject: true, // Include the subject relation in the response
      },
    });

    return NextResponse.json(updatedMaterial);
  } catch (error) {
    console.error('Error updating material:', error);
    return new NextResponse('Internal Server Error', { status: 500 });
  }
}


export async function DELETE(request: Request, { params }: { params: { id: string } }) {
  const id = parseInt(params.id, 10);

  if (isNaN(id)) {
    return NextResponse.json({ error: 'Invalid ID' }, { status: 400 });
  }

  try {
    // Debug: Log related records
    const relatedIssuances = await prisma.issuance.findMany({
      where: { ItemID: id },
    });
    const relatedCompletedIssuances = await prisma.completedIssuance.findMany({
      where: { ItemID: id },
    });
    console.log('[DEBUG] Related active issuances:', relatedIssuances);
    console.log('[DEBUG] Related completed issuances:', relatedCompletedIssuances);

    if (relatedIssuances.length > 0) {
      return NextResponse.json({
        error: 'Cannot delete material. It has related pending issuances. Please delete all related pending issuances first.',
        debug: { relatedIssuances }
      }, { status: 400 });
    }
    if (relatedCompletedIssuances.length > 0) {
      return NextResponse.json({
        error: 'Cannot delete material. It has related completed issuances. Please delete all related completed issuances first.',
        debug: { relatedCompletedIssuances }
      }, { status: 400 });
    }

    await prisma.material.delete({
      where: { ItemID: id },
    });
    return NextResponse.json({ message: 'Deleted successfully' });
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === 'P2025'
    ) {
      // Record not found
      return NextResponse.json({ error: 'Material not found' }, { status: 404 });
    }
    console.error('Error deleting material:', error);
    // Return full error message for debugging
    return NextResponse.json({ error: 'Error deleting material', details: String(error) }, { status: 500 });
  }
}
