import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { auth } from '@/auth';

export async function POST(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.email) {
      return NextResponse.json({ error: 'Unauthorized - no session' }, { status: 401 });
    }

    console.log('POST /api/conversations - session user:', {
      email: session.user.email,
      userId: session.user.id,
      userName: session.user.name
    });

    // Get or find user - with better error handling
    let userId = session.user.id;
    let user = null;
    
    if (!userId) {
      console.log('No session user ID, looking up by email:', session.user.email);
      // Fallback: lookup user by email
      user = await prisma.user.findUnique({
        where: { email: session.user.email }
      });
      
      if (!user) {
        console.error('User not found in database for email:', session.user.email);
        return NextResponse.json({ error: 'User not found in database. Please try signing in again.' }, { status: 404 });
      }
      userId = user.id;
      console.log('Found user by email - userId:', userId);
    } else {
      // Verify the user exists in database
      user = await prisma.user.findUnique({
        where: { id: userId }
      });
      
      if (!user) {
        // User ID is in session but not in database - try to find by email
        console.warn('User ID from session not found in database, looking up by email:', session.user.email);
        user = await prisma.user.findUnique({
          where: { email: session.user.email }
        });
        
        if (!user) {
          return NextResponse.json({ error: 'User not found. Please sign in again.' }, { status: 404 });
        }
        userId = user.id;
        console.log('Found user by email after session ID failed - userId:', userId);
      }
    }

    const { title, participantId, participantIds } = await request.json();

    if (participantIds && Array.isArray(participantIds)) {
      console.log('Creating group conversation:', { title, participantIds });
      
      const conversation = await prisma.conversation.create({
        data: {
          title: title || 'New Group',
          userId: userId
        }
      });

      const participantsData = [
        { conversationId: conversation.id, userId: userId },
        ...participantIds.map((id: string) => ({ conversationId: conversation.id, userId: id }))
      ];

      for (const pData of participantsData) {
        await prisma.conversationParticipant.create({ data: pData });
      }

      const fullConversation = await prisma.conversation.findUnique({
        where: { id: conversation.id },
        include: {
          user: { select: { id: true, name: true, email: true, image: true } },
          participants: { include: { user: { select: { id: true, name: true, email: true, image: true } } } },
          messages: true
        }
      });
      return NextResponse.json(fullConversation);
    }

    if (participantId) {
      console.log('Creating conversation with participant:', { participantId, currentUserId: userId });
      // Check if a 1-on-1 conversation exists between the two users
      const existingConv = await prisma.conversation.findFirst({
        where: {
          AND: [
            { participants: { some: { userId: userId } } },
            { participants: { some: { userId: participantId } } }
          ]
        },
        include: {
          user: {
            select: { id: true, name: true, email: true, image: true }
          },
          participants: {
            include: {
              user: {
                select: { id: true, name: true, email: true, image: true }
              }
            }
          },
          messages: true
        }
      });
      if (existingConv) {
        console.log('Existing conversation found:', existingConv.id);
        return NextResponse.json(existingConv);
      }
    }

    // Verify userId is a valid string before creating conversation
    if (!userId || typeof userId !== 'string') {
      console.error('Invalid userId:', { userId, type: typeof userId });
      return NextResponse.json({ error: 'Invalid user ID' }, { status: 400 });
    }

    // Create conversation
    console.log('Creating new conversation with userId:', userId);
    const conversation = await prisma.conversation.create({
      data: {
        title: title || 'New Conversation',
        userId: userId
      }
    });

    // Create participants
    const participantsData = [
      { conversationId: conversation.id, userId: userId }
    ];
    
    if (participantId) {
      participantsData.push({ conversationId: conversation.id, userId: participantId });
    }

    for (const pData of participantsData) {
      await prisma.conversationParticipant.create({ data: pData });
    }

    // Fetch and return with participants
    const fullConversation = await prisma.conversation.findUnique({
      where: { id: conversation.id },
      include: {
        user: {
          select: { id: true, name: true, email: true, image: true }
        },
        participants: {
          include: {
            user: {
              select: { id: true, name: true, email: true, image: true }
            }
          }
        },
        messages: true
      }
    });

    if (!fullConversation) {
      throw new Error('Failed to fetch created conversation');
    }

    console.log('Conversation created successfully:', fullConversation.id);
    return NextResponse.json(fullConversation);
  } catch (error: any) {
    console.error('Conversation error:', error);
    return NextResponse.json(
      { error: error?.message || 'Internal server error', stack: error?.stack },
      { status: 500 }
    );
  }
}

export async function GET(request: NextRequest) {
  try {
    const session = await auth();
    console.log('Session in GET conversations:', {
      email: session?.user?.email,
      userId: session?.user?.id,
      userName: session?.user?.name
    });
    
    if (!session?.user?.email) {
      return NextResponse.json({ error: 'Unauthorized - no session' }, { status: 401 });
    }

    // Find user by email if id is not set
    let userId = session.user.id;
    if (!userId) {
      console.log('No session user ID, looking up by email:', session.user.email);
      const user = await prisma.user.findUnique({
        where: { email: session.user.email }
      });
      if (!user) {
        console.log('User not found for email:', session.user.email);
        return NextResponse.json([], { status: 200 }); // Return empty list if user doesn't exist
      }
      userId = user.id;
      console.log('Found user by email:', { userId, email: session.user.email });
    }

    console.log('Fetching conversations for userId:', userId);

    // Fetch conversations where user is a participant (not just owner)
    const conversations = await prisma.conversation.findMany({
      where: {
        participants: {
          some: {
            userId: userId
          }
        }
      },
      include: {
        user: {
          select: { id: true, name: true, email: true, image: true }
        },
        participants: {
          include: {
            user: {
              select: { id: true, name: true, email: true, image: true }
            }
          }
        },
        messages: {
          include: {
            reads: {
              select: {
                userId: true,
                readAt: true
              }
            },
            user: {
              select: { id: true, name: true, email: true, image: true }
            }
          },
          orderBy: { createdAt: 'asc' }
        }
      },
      orderBy: { updatedAt: 'desc' }
    });

    console.log(`Found ${conversations.length} conversations for user ${userId}`);

    // Filter out conversations with null users (data integrity - shouldn't happen but handle gracefully)
    const validConversations = conversations.filter(conv => conv.user !== null);

    if (validConversations.length < conversations.length) {
      console.warn(`Filtered out ${conversations.length - validConversations.length} conversations with null users`);
    }

    // Calculate unread count for each conversation
    const conversationsWithUnreadCount = validConversations.map(conv => {
      // Count messages from other users that current user hasn't read
      const unreadCount = conv.messages.filter(msg => {
        // Skip messages from current user
        if (msg.userId === userId) return false;
        // Check if current user has read this message
        return !msg.reads.some(read => read.userId === userId);
      }).length;

      // Get the latest message (last item since we ordered by asc)
      const lastMessage = conv.messages[conv.messages.length - 1] || null;

      return {
        ...conv,
        unreadCount,
        lastMessage: lastMessage ? {
          id: lastMessage.id,
          content: lastMessage.content,
          createdAt: lastMessage.createdAt,
          senderName: lastMessage.user?.name || 'Unknown',
          senderId: lastMessage.userId,
          status: lastMessage.status
        } : null,
        // Remove full messages array to reduce payload size
        messages: undefined
      };
    });

    return NextResponse.json(conversationsWithUnreadCount);
  } catch (error: any) {
    console.error('Get conversations error:', error);
    return NextResponse.json(
      { error: error?.message || 'Internal server error' },
      { status: 500 }
    );
  }
}
