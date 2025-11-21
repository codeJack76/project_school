import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

export async function GET() {
    const issues = await prisma.issuance.findMany({
        include: {
            School: true,
            Material: {
                include: {
                    Subject: true
                }
            }
        }
    });
    return NextResponse.json(issues);
}

export async function POST(req: Request) {
    try {
        const body = await req.json();
        const { DateIssued, SchoolID, ItemID, QuantityIssued } = body;

        // Validate required fields
        if (!DateIssued || !SchoolID || !ItemID || !QuantityIssued) {
            return NextResponse.json(
                { error: 'All fields are required' },
                { status: 400 }
            );
        }

        // Validate data types
        if (isNaN(Number(SchoolID)) || isNaN(Number(ItemID)) || isNaN(Number(QuantityIssued))) {
            return NextResponse.json(
                { error: 'Invalid data types for SchoolID, ItemID, or QuantityIssued' },
                { status: 400 }
            );
        }

        if (Number(QuantityIssued) <= 0) {
            return NextResponse.json(
                { error: 'Quantity must be greater than 0' },
                { status: 400 }
            );
        }

        // Check if school exists
        const school = await prisma.school.findUnique({
            where: { SchoolID: Number(SchoolID) }
        });

        if (!school) {
            return NextResponse.json(
                { error: 'School not found' },
                { status: 404 }
            );
        }

        // Check if material exists and has enough inventory
        const material = await prisma.material.findUnique({
            where: { ItemID: Number(ItemID) }
        });

        if (!material) {
            return NextResponse.json(
                { error: 'Material not found' },
                { status: 404 }
            );
        }

        // Check if there's enough inventory
        if (material.Unit < Number(QuantityIssued)) {
            return NextResponse.json(
                { error: `Insufficient inventory. Available: ${material.Unit}, Requested: ${QuantityIssued}` },
                { status: 400 }
            );
        }

        // Create the issue and update material inventory in a transaction
        const result = await prisma.$transaction(async (tx) => {
            // Create the issue
            const issue = await tx.issuance.create({
                data: {
                    DateIssued: new Date(DateIssued),
                    SchoolID: Number(SchoolID),
                    ItemID: Number(ItemID),
                    QuantityIssued: Number(QuantityIssued),
                },
                include: {
                    School: true,
                    Material: {
                        include: {
                            Subject: true
                        }
                    }
                }
            });

            // Update material inventory by subtracting the issued quantity
            await tx.material.update({
                where: { ItemID: Number(ItemID) },
                data: {
                    Unit: material.Unit - Number(QuantityIssued)
                }
            });

            return issue;
        });

        return NextResponse.json(result, { status: 201 });
    } catch (error) {
        console.error('Error creating issue:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}