import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

export async function DELETE(request: Request, { params }: { params: { id: string } }) {
  const id = parseInt(params.id, 10);

  if (isNaN(id)) {
    return NextResponse.json({ error: 'Invalid ID' }, { status: 400 });
  }

  try {
    await prisma.completedIssuance.delete({
      where: { CompletedID: id },
    });
    return NextResponse.json({ message: 'Completed issuance deleted successfully' });
  } catch (error) {
    console.error('Error deleting completed issuance:', error);
    return NextResponse.json({ error: 'Error deleting completed issuance', details: String(error) }, { status: 500 });
  }
}
