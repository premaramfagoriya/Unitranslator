import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { auth } from '@/auth';
import { translateText } from '@/lib/translation';

export async function POST(request: NextRequest) {
  try {
    const session = await auth();
    if (!session || !session.user?.email) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Get or create user ID from email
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

    const { content, conversationId, targetLanguage } = await request.json();

    if (!content || !conversationId) {
      return NextResponse.json(
        { error: 'Content and conversationId required' },
        { status: 400 }
      );
    }

    // Verify conversation exists
    const conversation = await prisma.conversation.findUnique({
      where: { id: conversationId }
    });
    if (!conversation) {
      return NextResponse.json(
        { error: 'Conversation not found' },
        { status: 404 }
      );
    }

    // Fetch all participants to know their preferred languages
    const participants = await prisma.conversationParticipant.findMany({
      where: { conversationId }
    });
    const languages = Array.from(new Set(participants.map(p => p.languagePreference)));
    
    // Create message immediately to keep UI fast
    const message = await prisma.message.create({
      data: {
        content,
        targetLanguage,
        conversationId,
        userId: userId,
        status: "delivered",
        deliveredAt: new Date(),
        translations: {}
      },
      include: {
        user: {
          select: { id: true, name: true, email: true }
        }
      }
    });

    // Run translations asynchronously
    (async () => {
      try {
        const translations: Record<string, string> = {};
        for (const lang of languages) {
          if (lang && lang !== 'auto' && lang !== '') {
            try {
              const trans = await translateText(content, lang);
              if (trans) translations[lang] = trans;
            } catch (e) {
              console.error(`Translation to ${lang} failed`, e);
            }
          }
        }

        let translatedContent = null;
        if (targetLanguage) {
          translatedContent = translations[targetLanguage] || await translateText(content, targetLanguage).catch(() => null);
        }

        if (Object.keys(translations).length > 0 || translatedContent) {
          await prisma.message.update({
            where: { id: message.id },
            data: { 
              translations,
              translatedContent
            }
          });
          // In a fully integrated system, we'd emit a socket update here
          // e.g., socket.emit('message_translated', updatedMessage)
        }
      } catch (e) {
        console.error("Background translation failed:", e);
      }
    })();

    return NextResponse.json(message);
  } catch (error: any) {
    console.error('Message error:', error);
    return NextResponse.json(
      { error: error?.message || 'Internal server error' },
      { status: 500 }
    );
  }
}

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

    const messages = await prisma.message.findMany({
      where: { conversationId },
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
      },
      orderBy: { createdAt: 'asc' }
    });

    // Mark messages as delivered to the current user if not already
    // (this happens when a user opens a conversation and loads messages)
    for (const message of messages) {
      // Skip if message sender is current user
      if (message.userId === userId) continue;
      
      // Mark as delivered if not already
      if (message.status === 'sent') {
        await prisma.message.update({
          where: { id: message.id },
          data: {
            status: 'delivered',
            deliveredAt: new Date()
          }
        });
      }
    }

    // Calculate unread count for each message
    const messagesWithReadStatus = messages.map(msg => ({
      ...msg,
      isReadByMe: msg.reads.some(r => r.userId === userId),
      readCount: msg.reads.length,
      totalReaders: msg.reads
    }));

    return NextResponse.json(messagesWithReadStatus);
  } catch (error) {
    console.error('Get messages error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
