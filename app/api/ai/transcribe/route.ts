import { createClient } from '@/lib/supabase/server';
import { NextRequest, NextResponse } from 'next/server';
import OpenAI from 'openai';

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

// Whisper pricing: $0.006 per minute of audio
// Average reflection: 2-3 minutes = ~$0.015-0.02 per reflection

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient();
    
    // Check authentication
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Check for Professional subscription
    const { data: profile } = await supabase
      .from('profiles')
      .select('subscription_tier, subscription_status')
      .eq('id', user.id)
      .single();

    const isPro = profile?.subscription_tier === 'professional' && 
                  profile?.subscription_status === 'active';

    if (!isPro) {
      return NextResponse.json(
        { error: 'Voice transcription requires a Professional subscription' },
        { status: 403 }
      );
    }

    // Get the audio file from the request
    const formData = await request.formData();
    const audioFile = formData.get('audio') as File;

    if (!audioFile) {
      return NextResponse.json(
        { error: 'No audio file provided' },
        { status: 400 }
      );
    }

    // Validate file size (max 25MB for Whisper)
    const MAX_SIZE = 25 * 1024 * 1024; // 25MB
    if (audioFile.size > MAX_SIZE) {
      return NextResponse.json(
        { error: 'Audio file too large. Maximum size is 25MB.' },
        { status: 400 }
      );
    }

    // Transcribe with Whisper
    const transcription = await openai.audio.transcriptions.create({
      file: audioFile,
      model: 'whisper-1',
      language: 'en', // Optimize for English
      response_format: 'text',
      prompt: 'This is a teacher reflecting on their school day, discussing classroom activities, student behavior, lessons, and teaching experiences.',
    });

    // Calculate approximate cost for logging
    // Whisper charges per minute, estimate based on file size
    // Average: ~1MB per minute of audio at reasonable quality
    const estimatedMinutes = audioFile.size / (1024 * 1024);
    const estimatedCost = estimatedMinutes * 0.006;

    // Log API usage
    await supabase.from('api_usage_logs').insert({
      user_id: user.id,
      feature: 'voice_transcription',
      model: 'whisper-1',
      input_tokens: Math.round(estimatedMinutes * 100), // Rough estimate for logging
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
      // Handle specific OpenAI errors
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