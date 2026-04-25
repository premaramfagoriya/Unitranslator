import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { auth } from '@/auth';

export async function POST(request: NextRequest) {
  try {
    const session = await auth();
    if (!session || !session.user?.email) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Get or create user ID from email (fallback if not in session)
    let userId = session.user.id;
    if (!userId) {
      const user = await prisma.user.findUnique({
        where: { email: session.user.email }
      });
      if (!user) {
        return NextResponse.json({ error: 'User not found in database' }, { status: 404 });
      }
      userId = user.id;
    }

    const { messageId } = await request.json();

    if (!messageId) {
      return NextResponse.json(
        { error: 'messageId required' },
        { status: 400 }
      );
    }

    // Get the message to verify it exists and get conversation info
    const message = await prisma.message.findUnique({
      where: { id: messageId },
      include: {
        conversation: {
          include: {
            participants: true
          }
        }
      }
    });

    if (!message || !message.conversation) {
      return NextResponse.json(
        { error: 'Message or conversation not found' },
        { status: 404 }
      );
    }

    // Don't mark own messages as read
    if (message.userId === userId) {
      return NextResponse.json({ error: 'Cannot mark own messages as read' }, { status: 400 });
    }

    // Create or update the MessageRead record
    const messageRead = await prisma.messageRead.upsert({
      where: {
        messageId_userId: {
          messageId,
          userId
        }
      },
      update: {
        readAt: new Date()
      },
      create: {
        messageId,
        userId,
        readAt: new Date()
      }
    });

    // Check if all participants (except sender) have read the message
    const participants = message.conversation.participants.filter(p => p.userId !== message.userId);
    const reads = await prisma.messageRead.findMany({
      where: { messageId }
    });

    // If all participants have read, mark message as "read"
    const allRead = participants.every(p => reads.some(r => r.userId === p.userId));
    
    if (allRead && message.status !== 'read') {
      await prisma.message.update({
        where: { id: messageId },
        data: {
          status: 'read'
        }
      });
    }

    // Return updated message with read status
    const updatedMessage = await prisma.message.findUnique({
      where: { id: messageId },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true
          }
        },
        reads: {
          select: {
            userId: true,
            readAt: true
          }
        }
      }
    });

    return NextResponse.json({
      ...updatedMessage,
      isReadByMe: true,
      readCount: updatedMessage?.reads.length || 0
    });
  } catch (error: any) {
    console.error('Mark read error:', error);
    return NextResponse.json(
      { error: error?.message || 'Internal server error' },
      { status: 500 }
    );
  }
}

// Get unread message count for a conversation
export async function GET(request: NextRequest) {
  try {
    const session = await auth();
    if (!session || !session.user?.email) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Get or create user ID from email (fallback if not in session)
    let userId = session.user.id;
    if (!userId) {
      const user = await prisma.user.findUnique({
        where: { email: session.user.email }
      });
      if (!user) {
        return NextResponse.json({ error: 'User not found in database' }, { status: 404 });
      }
      userId = user.id;
    }

    const { searchParams } = new URL(request.url);
    const conversationId = searchParams.get('conversationId');

    if (!conversationId) {
      return NextResponse.json(
        { error: 'conversationId required' },
        { status: 400 }
      );
    }

    // Get all messages in conversation that are not from the current user
    const unreadMessages = await prisma.message.findMany({
      where: {
        conversationId,
        userId: { not: userId },
        reads: {
          none: {
            userId
          }
        }
      },
      select: {
        id: true,
        content: true,
        createdAt: true,
        user: {
          select: {
            id: true,
            name: true
          }
        }
      }
    });

    return NextResponse.json({
      conversationId,
      unreadCount: unreadMessages.length,
      unreadMessages
    });
  } catch (error) {
    console.error('Get unread count error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
