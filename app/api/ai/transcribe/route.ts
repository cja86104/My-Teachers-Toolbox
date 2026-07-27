export const maxDuration = 120

import { createClient } from '@/lib/supabase/server';
import { NextRequest, NextResponse } from 'next/server';
import OpenAI from 'openai';
import { requireActiveSubscription } from '@/lib/supabase/subscription';

// Using Groq's Whisper - Production-ready, 10x cheaper than OpenAI
// OpenAI Whisper: $0.006/minute
// Groq Whisper: $0.0006/minute (distil-whisper) or $0.001/minute (whisper-large-v3)
const groq = new OpenAI({
  apiKey: process.env.GROQ_API_KEY || '',
  baseURL: 'https://api.groq.com/openai/v1',
});

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient();
    
    // Check authentication
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Check subscription — active paid or valid trial required
    const subscriptionBlock = await requireActiveSubscription(supabase, user.id);
    if (subscriptionBlock) return subscriptionBlock;

    // Get the audio file from the request
    const formData = await request.formData();
    const audioFile = formData.get('audio') as File;

    if (!audioFile) {
      return NextResponse.json(
        { error: 'No audio file provided' },
        { status: 400 }
      );
    }

    // Validate MIME type — only formats Groq's Whisper API accepts
    const ALLOWED_MIME_TYPES = [
      'audio/mpeg',
      'audio/mp4',
      'audio/wav',
      'audio/webm',
      'audio/ogg',
      'audio/flac',
      'audio/x-m4a',
    ];
    if (!ALLOWED_MIME_TYPES.includes(audioFile.type)) {
      return NextResponse.json(
        { error: 'Unsupported audio format' },
        { status: 400 }
      );
    }

    // Validate file size (max 25MB — Groq's Whisper hard limit)
    const MAX_SIZE = 25 * 1024 * 1024; // 25MB
    if (audioFile.size > MAX_SIZE) {
      return NextResponse.json(
        { error: 'Audio file exceeds 25 MB limit' },
        { status: 413 }
      );
    }

    // Transcribe with Groq Whisper (production-ready, 10x cheaper)
    const transcription = await groq.audio.transcriptions.create({
      file: audioFile,
      model: 'whisper-large-v3',
      language: 'en',
      response_format: 'text',
      prompt: 'This is a teacher reflecting on their school day, discussing classroom activities, student behavior, lessons, and teaching experiences.',
    });

    // Calculate cost - Groq whisper-large-v3 is $0.001/minute
    const estimatedMinutes = audioFile.size / (1024 * 1024);
    const estimatedCost = estimatedMinutes * 0.001;

    // Log API usage
    await supabase.from('api_usage_logs').insert({
      user_id: user.id,
      feature: 'voice_transcription',
      model: 'groq-whisper-large-v3',
      input_tokens: Math.round(estimatedMinutes * 100),
      output_tokens: transcription.length,
      cost_estimate: estimatedCost,
    });

    return NextResponse.json({
      success: true,
      transcript: transcription,
      estimatedCost,
    });

  } catch (error) {
    console.error('Transcription error:', error);
    
    if (error instanceof Error) {
      if (error.message.includes('Invalid file format')) {
        return NextResponse.json(
          { error: 'Invalid audio format. Please use MP3, WAV, M4A, or WebM.' },
          { status: 400 }
        );
      }
    }

    return NextResponse.json(
      { error: 'Failed to transcribe audio' },
      { status: 500 }
    );
  }
}
