import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/auth';
import { prisma } from '@/lib/prisma';

export async function GET(request: NextRequest) {
  try {
    const session = await auth();

    if (!session?.user?.id) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const userId = session.user.id;

    // Get total translations (we'll count from TranslationHistory if it exists, otherwise estimate from messages)
    let totalTranslations = 0;
    try {
      // Try to get from TranslationHistory
      totalTranslations = await prisma.translationHistory.count();
    } catch (error) {
      // Fallback: estimate from messages with translations
      totalTranslations = await prisma.message.count({
        where: {
          translatedContent: { not: null },
          userId: userId
        }
      });
    }

    // Get active conversations (conversations with recent activity)
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const activeConversations = await prisma.conversation.count({
      where: {
        userId: userId,
        updatedAt: {
          gte: thirtyDaysAgo
        }
      }
    });

    // Get unique languages used (from messages and translation history)
    let languagesUsed = new Set<string>();

    try {
      // From TranslationHistory
      const translationLanguages = await prisma.translationHistory.findMany({
        select: {
          targetLanguage: true,
          sourceLanguage: true
        }
      });

      translationLanguages.forEach(record => {
        if (record.targetLanguage) languagesUsed.add(record.targetLanguage);
        if (record.sourceLanguage) languagesUsed.add(record.sourceLanguage);
      });
    } catch (error) {
      // Fallback: from message translations
      const messageLanguages = await prisma.message.findMany({
        where: {
          userId: userId,
          targetLanguage: { not: null }
        },
        select: {
          targetLanguage: true
        }
      });

      messageLanguages.forEach(msg => {
        if (msg.targetLanguage) languagesUsed.add(msg.targetLanguage);
      });
    }

    // Get total conversations
    const totalConversations = await prisma.conversation.count({
      where: { userId: userId }
    });

    // Get total notes
    const totalNotes = await prisma.note.count({
      where: { userId: userId }
    });

    return NextResponse.json({
      totalTranslations,
      activeConversations,
      languagesUsed: languagesUsed.size,
      totalConversations,
      totalNotes
    });
  } catch (error) {
    console.error('Dashboard stats error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch dashboard statistics' },
      { status: 500 }
    );
  }
}