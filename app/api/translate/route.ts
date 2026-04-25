import { NextRequest, NextResponse } from 'next/server';
import { translateText } from '@/lib/translation';
import { prisma } from '@/lib/prisma';

export async function POST(request: NextRequest) {
  try {
    const { text, targetLanguage, sourceLanguage } = await request.json();

    if (!text || !targetLanguage) {
      return NextResponse.json(
        { error: 'Text and targetLanguage required' },
        { status: 400 }
      );
    }

    const translatedText = await translateText(
      text,
      targetLanguage,
      sourceLanguage
    );

    // Save translation history to database
    try {
      await prisma.translationHistory.create({
        data: {
          origText: text,
          translatedText,
          sourceLanguage: sourceLanguage || 'auto',
          targetLanguage
        }
      });
    } catch (dbError) {
      console.warn('Failed to save translation history:', dbError);
      // Don't fail the request if DB save fails
    }

    return NextResponse.json({
      original: text,
      translated: translatedText,
      targetLanguage,
      sourceLanguage: sourceLanguage || 'auto'
    });
  } catch (error) {
    console.error('Translation error:', error);
    return NextResponse.json(
      { error: 'Translation failed' },
      { status: 500 }
    );
  }
}
