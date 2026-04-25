import { NextResponse } from 'next/server';
import { auth } from '@/auth';
import { prisma } from '@/lib/prisma';

export async function GET() {
  try {
    const session = await auth();
    
    if (!session?.user?.email) {
      return NextResponse.json({
        status: 'not-authenticated',
        message: 'No session found'
      });
    }

    // Get user
    const user = await prisma.user.findUnique({
      where: { email: session.user.email },
      include: {
        conversations: {
          include: {
            participants: {
              include: {
                user: {
                  select: { id: true, name: true, email: true }
                }
              }
            }
          }
        }
      }
    });

    // Get all users count
    const userCount = await prisma.user.count();
    const conversationCount = await prisma.conversation.count();

    return NextResponse.json({
      status: 'ok',
      session: {
        email: session.user?.email,
        id: session.user?.id,
        name: session.user?.name
      },
      user: user ? {
        id: user.id,
        name: user.name,
        email: user.email,
        conversationCount: user.conversations.length,
        conversations: user.conversations.map(c => ({
          id: c.id,
          title: c.title,
          participantCount: c.participants.length
        }))
      } : null,
      database: {
        totalUsers: userCount,
        totalConversations: conversationCount
      }
    });
  } catch (error: any) {
    return NextResponse.json({
      status: 'error',
      error: error.message,
      stack: error.stack
    }, { status: 500 });
  }
}
