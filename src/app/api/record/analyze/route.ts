import { createClient } from '@/lib/supabase/server'
import { NextRequest, NextResponse } from 'next/server'
import Anthropic from '@anthropic-ai/sdk'

const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY })

type DeepgramResponse = {
  metadata?: { duration?: number }
  results?: {
    channels?: Array<{
      alternatives?: Array<{ transcript?: string }>
    }>
  }
}

type Analysis = {
  clarity_score: number
  confidence_score: number
  filler_score: number
  structure_score: number
  feedback: string
  tip: string
  filler_words: string[]
  grammar_issues: string[]
}

async function transcribeAudio(audio: Blob): Promise<{ transcript: string; duration_seconds: number }> {
  const buffer = Buffer.from(await audio.arrayBuffer())

  const res = await fetch(
    'https://api.deepgram.com/v1/listen?model=nova-2&smart_format=true&punctuate=true',
    {
      method: 'POST',
      headers: {
        Authorization: `Token ${process.env.DEEPGRAM_API_KEY}`,
        'Content-Type': audio.type || 'audio/webm',
      },
      body: buffer,
    }
  )

  if (!res.ok) {
    throw new Error(`Deepgram request failed: ${res.status} ${await res.text()}`)
  }

  const json: DeepgramResponse = await res.json()
  const transcript = json.results?.channels?.[0]?.alternatives?.[0]?.transcript ?? ''
  const duration_seconds = Math.round(json.metadata?.duration ?? 0)

  if (!transcript.trim()) {
    throw new Error('No speech detected in the recording')
  }

  return { transcript, duration_seconds }
}

async function analyzeTranscript(topic: string, transcript: string): Promise<Analysis> {
  const message = await anthropic.messages.create({
    model: 'claude-haiku-4-5-20251001',
    max_tokens: 1024,
    system: `You are a speech coach scoring a 60-second impromptu speaking take. Respond with ONLY a single valid JSON object, no markdown fences, no commentary, matching this exact shape:
{"clarity_score": number 0-100, "confidence_score": number 0-100, "filler_score": number 0-100 (higher = fewer fillers), "structure_score": number 0-100, "feedback": "1-2 sentence coaching note", "tip": "one specific actionable tip for next time", "filler_words": ["distinct filler/hedge words or phrases actually used, e.g. um, like, kind of"], "grammar_issues": ["short descriptions of grammar issues, empty array if none"]}`,
    messages: [{
      role: 'user',
      content: `Topic: "${topic}"\n\nTranscript:\n"${transcript}"`,
    }],
  })

  const block = message.content[0]
  const text = block.type === 'text' ? block.text : ''
  const jsonText = text.trim().replace(/^```(?:json)?/i, '').replace(/```$/, '').trim()

  const parsed = JSON.parse(jsonText)
  return {
    clarity_score: Math.round(parsed.clarity_score ?? 0),
    confidence_score: Math.round(parsed.confidence_score ?? 0),
    filler_score: Math.round(parsed.filler_score ?? 0),
    structure_score: Math.round(parsed.structure_score ?? 0),
    feedback: parsed.feedback ?? '',
    tip: parsed.tip ?? '',
    filler_words: Array.isArray(parsed.filler_words) ? parsed.filler_words : [],
    grammar_issues: Array.isArray(parsed.grammar_issues) ? parsed.grammar_issues : [],
  }
}

export async function POST(request: NextRequest) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Not authenticated' }, { status: 401 })

  try {
    const formData = await request.formData()
    const audio = formData.get('audio')
    const topic = formData.get('topic')

    if (!(audio instanceof Blob) || typeof topic !== 'string' || !topic) {
      return NextResponse.json({ error: 'Missing audio or topic' }, { status: 400 })
    }

    const { transcript, duration_seconds } = await transcribeAudio(audio)
    const word_count = transcript.trim().split(/\s+/).filter(Boolean).length
    const wpm = duration_seconds > 0 ? Math.round(word_count / (duration_seconds / 60)) : 0

    const analysis = await analyzeTranscript(topic, transcript)

    return NextResponse.json({
      transcript,
      duration_seconds,
      word_count,
      wpm,
      ...analysis,
    })
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Analysis failed'
    console.error('Record analyze error:', err)
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
