import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

export async function POST(req: Request, { params }: { params: { id: string } }) {
  try {
    const issueId = Number(params.id);
    const { DateDelivered } = await req.json();
    if (!DateDelivered) {
      console.log('[DEBUG] DateDelivered missing');
      return NextResponse.json({ error: "DateDelivered is required" }, { status: 400 });
    }

    // Find the issue
    const issue = await prisma.issuance.findUnique({
      where: { IssueID: issueId },
    });
    console.log('[DEBUG] Found issue:', issue);
    if (!issue) {
      console.log('[DEBUG] Issue not found for ID:', issueId);
      return NextResponse.json({ error: "Issue not found" }, { status: 404 });
    }

    // Move to CompletedIssuance
    const completed = await prisma.completedIssuance.create({
      data: {
        OriginalIssueID: issue.IssueID,
        DateIssued: issue.DateIssued,
        DateDelivered: new Date(DateDelivered),
        SchoolID: issue.SchoolID,
        ItemID: issue.ItemID,
        QuantityIssued: issue.QuantityIssued,
      },
    });
    console.log('[DEBUG] Created completedIssuance:', completed);

    // Delete from Issuance
    const deleted = await prisma.issuance.delete({
      where: { IssueID: issueId },
    });
    console.log('[DEBUG] Deleted issuance:', deleted);

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('[DEBUG] Error completing issue:', error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function DELETE(req: Request, { params }: { params: { id: string } }) {
  try {
    const issueId = Number(params.id);
    await prisma.issuance.delete({
      where: { IssueID: issueId },
    });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error deleting issue:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
