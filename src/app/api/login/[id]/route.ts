import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

// PATCH /api/login/[id] - Update user profile
export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const userId = parseInt(params.id, 10);
    if (isNaN(userId)) {
      return new NextResponse('Invalid ID', { status: 400 });
    }

    const body = await req.json();

    // Store password as plain text (not recommended for production)
    let plainPassword = undefined;
    if (body.password) {
      plainPassword = body.password;
    }

    const updatedUser = await prisma.user.update({
      where: { userID: userId },
      data: {
        username: body.username,
        ...(plainPassword && { password: plainPassword }),
      },
    });

    // Don't return the password in the response
    const { password, ...userWithoutPassword } = updatedUser;
    return NextResponse.json(userWithoutPassword);
  } catch (error) {
    console.error('Error updating user profile:', error);
    return new NextResponse('Internal Server Error', { status: 500 });
  }
}
