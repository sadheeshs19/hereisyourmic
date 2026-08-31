'use client'

import { useEffect, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'

const RECORD_SECONDS = 60

type Topic = { id: string; category: string; prompt: string }

type Analysis = {
  transcript: string
  duration_seconds: number
  word_count: number
  wpm: number
  clarity_score: number
  confidence_score: number
  filler_score: number
  structure_score: number
  feedback: string
  tip: string
  filler_words: string[]
  grammar_issues: string[]
}

type Step = 'loading-topic' | 'ready' | 'recording' | 'processing' | 'results' | 'error'

function totalDaysFor(type: string | null) {
  return type === '14-day' ? 14 : 7
}

function pickMimeType() {
  const candidates = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4', 'audio/ogg']
  for (const c of candidates) {
    if (typeof MediaRecorder !== 'undefined' && MediaRecorder.isTypeSupported(c)) return c
  }
  return ''
}

export default function RecordFlow({
  challengeId,
  challengeType,
  dayNumber,
}: {
  challengeId: string | null
  challengeType: string | null
  dayNumber: number | null
}) {
  const router = useRouter()
  const [step, setStep] = useState<Step>('loading-topic')
  const [topic, setTopic] = useState<Topic | null>(null)
  const [secondsLeft, setSecondsLeft] = useState(RECORD_SECONDS)
  const [analysis, setAnalysis] = useState<Analysis | null>(null)
  const [errorMessage, setErrorMessage] = useState('')
  const [saving, setSaving] = useState(false)

  const mediaRecorderRef = useRef<MediaRecorder | null>(null)
  const chunksRef = useRef<Blob[]>([])
  const streamRef = useRef<MediaStream | null>(null)
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null)

  useEffect(() => {
    fetchTopic()
    return () => {
      if (timerRef.current) clearInterval(timerRef.current)
      streamRef.current?.getTracks().forEach((t) => t.stop())
    }
  }, [])

  async function fetchTopic() {
    setStep('loading-topic')
    try {
      const res = await fetch('/api/record/topic')
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Could not load a topic')
      setTopic(data)
      setStep('ready')
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Could not load a topic')
      setStep('error')
    }
  }

  async function handleStart() {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      streamRef.current = stream
      chunksRef.current = []

      const mimeType = pickMimeType()
      const recorder = new MediaRecorder(stream, mimeType ? { mimeType } : undefined)
      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data)
      }
      recorder.onstop = () => handleRecordingStopped(mimeType)
      mediaRecorderRef.current = recorder
      recorder.start()

      setSecondsLeft(RECORD_SECONDS)
      setStep('recording')
      timerRef.current = setInterval(() => {
        setSecondsLeft((s) => {
          if (s <= 1) {
            handleStop()
            return 0
          }
          return s - 1
        })
      }, 1000)
    } catch {
      setErrorMessage('Microphone access is required to record. Please allow mic access and try again.')
      setStep('error')
    }
  }

  function handleStop() {
    if (timerRef.current) clearInterval(timerRef.current)
    mediaRecorderRef.current?.stop()
    streamRef.current?.getTracks().forEach((t) => t.stop())
  }

  async function handleRecordingStopped(mimeType: string) {
    setStep('processing')
    try {
      const blob = new Blob(chunksRef.current, { type: mimeType || 'audio/webm' })
      const formData = new FormData()
      formData.append('audio', blob, 'take.webm')
      formData.append('topic', topic?.prompt || '')

      const res = await fetch('/api/record/analyze', { method: 'POST', body: formData })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Analysis failed')

      setAnalysis(data)
      setStep('results')
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Analysis failed')
      setStep('error')
    }
  }

  async function handleSave() {
    if (!analysis || !topic) return
    setSaving(true)
    try {
      const res = await fetch('/api/record/save', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          topic: topic.prompt,
          ...analysis,
          challengeId,
        }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Could not save your take')
      router.push('/dashboard')
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Could not save your take')
      setSaving(false)
    }
  }

  return (
    <div style={{
      minHeight: '100vh', background: '#1A1714', color: '#F5F0E8',
      fontFamily: "'DM Sans', system-ui, sans-serif",
    }}>
      <div style={{
        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
        padding: '18px 24px', maxWidth: 640, margin: '0 auto',
      }}>
        <Link href="/dashboard" style={{ color: 'rgba(245,240,232,0.4)', fontSize: 14, textDecoration: 'none' }}>← Back</Link>
        <div style={{ fontFamily: "'Playfair Display', Georgia, serif", fontSize: 18, fontWeight: 700, fontStyle: 'italic' }}>
          Here Is Your <span style={{ color: '#C9A4E8' }}>Mic</span>
        </div>
        <div style={{ width: 40 }} />
      </div>

      <div style={{ maxWidth: 560, margin: '0 auto', padding: '20px 24px 60px' }}>
        <div style={{ textAlign: 'center', marginBottom: 24 }}>
          <span style={{
            fontSize: 12, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.15em',
            color: '#C9A4E8', background: 'rgba(201,164,232,0.1)', border: '1px solid rgba(201,164,232,0.25)',
            borderRadius: 20, padding: '6px 16px',
          }}>
            {challengeId && dayNumber !== null
              ? `Day ${dayNumber} of ${totalDaysFor(challengeType)}`
              : 'Practice take'}
          </span>
        </div>

        {step === 'loading-topic' && (
          <div style={{ textAlign: 'center', padding: '60px 0', color: 'rgba(245,240,232,0.4)' }}>
            Drawing a topic…
          </div>
        )}

        {(step === 'ready' || step === 'recording') && topic && (
          <>
            <div style={{
              background: '#242018', border: '1px solid rgba(245,240,232,0.08)',
              borderRadius: 20, padding: '36px 28px', textAlign: 'center', marginBottom: 32,
            }}>
              <span style={{
                fontSize: 11, fontWeight: 700, letterSpacing: '0.15em', textTransform: 'uppercase',
                color: 'rgba(245,240,232,0.35)',
              }}>{topic.category}</span>
              <p style={{
                fontFamily: "'Playfair Display', Georgia, serif", fontStyle: 'italic',
                fontSize: 'clamp(20px, 6vw, 26px)', fontWeight: 600, color: '#F5F0E8', margin: '12px 0 0', lineHeight: 1.35,
              }}>&ldquo;{topic.prompt}&rdquo;</p>
            </div>

            <div style={{ textAlign: 'center' }}>
              {step === 'ready' ? (
                <>
                  <button
                    onClick={handleStart}
                    style={{
                      width: 96, height: 96, borderRadius: '50%', border: '3px solid #C9A4E8',
                      background: '#242018', color: '#F5F0E8', fontSize: 32, cursor: 'pointer',
                      marginBottom: 16,
                    }}
                  >🎙️</button>
                  <p style={{ color: 'rgba(245,240,232,0.4)', fontSize: 14, margin: 0 }}>
                    Tap to start · 60 seconds, no retakes
                  </p>
                </>
              ) : (
                <>
                  <div style={{
                    display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 4, height: 40, marginBottom: 16,
                  }}>
                    {[0, 0.08, 0.16, 0.24, 0.32, 0.4, 0.48, 0.56].map((delay, i) => (
                      <div key={i} style={{
                        width: 4, background: '#E85D5D', borderRadius: 4, height: 24,
                        animation: `waveform-bar 0.9s ease-in-out ${delay}s infinite`,
                      }} />
                    ))}
                  </div>
                  <p style={{
                    fontFamily: "'Playfair Display', Georgia, serif", fontSize: 40, fontWeight: 700,
                    margin: '0 0 16px', color: secondsLeft <= 10 ? '#E85D5D' : '#F5F0E8',
                  }}>
                    0:{String(secondsLeft).padStart(2, '0')}
                  </p>
                  <button
                    onClick={handleStop}
                    style={{
                      background: 'rgba(232,93,93,0.12)', border: '1px solid rgba(232,93,93,0.4)',
                      color: '#E85D5D', borderRadius: 50, padding: '10px 28px', fontSize: 14, fontWeight: 700,
                      cursor: 'pointer',
                    }}
                  >Stop</button>
                </>
              )}
            </div>
          </>
        )}

        {step === 'processing' && (
          <div style={{ textAlign: 'center', padding: '60px 0' }}>
            <p style={{ fontSize: 36, margin: '0 0 12px' }}>🎧</p>
            <p style={{ color: 'rgba(245,240,232,0.5)', fontSize: 15 }}>Transcribing &amp; analyzing your take…</p>
          </div>
        )}

        {step === 'results' && analysis && (
          <div>
            <div style={{
              background: '#242018', border: '1px solid rgba(245,240,232,0.06)',
              borderRadius: 16, padding: '20px 24px', marginBottom: 16,
            }}>
              <p style={{ fontSize: 15, lineHeight: 1.7, color: 'rgba(245,240,232,0.6)', margin: 0 }}>
                {analysis.transcript}
              </p>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 16 }}>
              {[
                { label: 'Clarity', score: analysis.clarity_score, color: '#C9A4E8' },
                { label: 'Confidence', score: analysis.confidence_score, color: '#60A5FA' },
                { label: 'Filler Control', score: analysis.filler_score, color: '#F2C94C' },
                { label: 'Structure', score: analysis.structure_score, color: '#34D399' },
              ].map((s) => (
                <div key={s.label} style={{
                  background: '#242018', border: '1px solid rgba(245,240,232,0.06)',
                  borderRadius: 14, padding: '14px 16px',
                }}>
                  <p style={{ fontSize: 11, color: 'rgba(245,240,232,0.4)', textTransform: 'uppercase', letterSpacing: '0.1em', margin: '0 0 6px' }}>
                    {s.label}
                  </p>
                  <p style={{ fontSize: 26, fontWeight: 800, color: s.color, margin: 0 }}>{s.score}</p>
                </div>
              ))}
            </div>

            {analysis.feedback && (
              <blockquote style={{
                borderLeft: '2px solid #C9A4E8', paddingLeft: 16, margin: '0 0 24px',
                fontStyle: 'italic', color: 'rgba(245,240,232,0.75)', fontSize: 14, lineHeight: 1.6,
              }}>
                &ldquo;{analysis.feedback}&rdquo;{analysis.tip ? ` ${analysis.tip}` : ''}
              </blockquote>
            )}

            <button
              onClick={handleSave}
              disabled={saving}
              style={{
                width: '100%', background: '#F5F0E8', color: '#1A1714', fontWeight: 700, fontSize: 16,
                padding: 16, borderRadius: 16, border: 'none', cursor: saving ? 'wait' : 'pointer',
                opacity: saving ? 0.7 : 1,
              }}
            >{saving ? 'Saving…' : 'Save & Continue'}</button>
          </div>
        )}

        {step === 'error' && (
          <div style={{ textAlign: 'center', padding: '40px 0' }}>
            <p style={{ fontSize: 36, margin: '0 0 12px' }}>⚠️</p>
            <p style={{ color: 'rgba(245,240,232,0.5)', fontSize: 15, marginBottom: 20 }}>{errorMessage}</p>
            <button
              onClick={fetchTopic}
              style={{
                background: 'rgba(201,164,232,0.1)', border: '1px solid rgba(201,164,232,0.3)',
                color: '#C9A4E8', borderRadius: 50, padding: '12px 28px', fontSize: 14, fontWeight: 700,
                cursor: 'pointer',
              }}
            >Try Again</button>
          </div>
        )}
      </div>
    </div>
  )
}
