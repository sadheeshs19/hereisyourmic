import * as Speech from 'expo-speech';
import { ExpoSpeechRecognitionModule as SR, useSpeechRecognitionEvent } from 'expo-speech-recognition';
import { useCallback, useEffect, useRef, useState } from 'react';

export const hush = () => {
  Speech.stop().catch(() => {});
};
export function say(text: string) {
  hush();
  Speech.speak(text, { language: 'de-DE', rate: 0.92 });
}

/** Turns German speech into text and adds it to whatever is already in the answer box. */
export function useVoice(text: string, setText: (s: string) => void) {
  const [live, setLive] = useState(false);
  const [problem, setProblem] = useState<'denied' | 'failed' | null>(null);
  const base = useRef('');
  const mine = useRef(false);

  useSpeechRecognitionEvent('start', () => setLive(true));
  useSpeechRecognitionEvent('end', () => {
    mine.current = false;
    setLive(false);
  });
  useSpeechRecognitionEvent('result', e => {
    if (!mine.current) return;
    const said = e.results[0]?.transcript ?? '';
    const full = `${base.current} ${said}`.replace(/\s+/g, ' ').trim();
    if (e.isFinal) base.current = full;
    setText(full);
  });
  useSpeechRecognitionEvent('error', e => {
    if (e.error === 'aborted' || e.error === 'no-speech') return;
    setProblem(e.error === 'not-allowed' ? 'denied' : 'failed');
  });

  const start = useCallback(async () => {
    setProblem(null);
    hush();
    try {
      const p = await SR.requestPermissionsAsync();
      if (!p.granted) return setProblem('denied');
      base.current = text.trim();
      mine.current = true;
      SR.start({ lang: 'de-DE', interimResults: true, continuous: true, addsPunctuation: true, contextualStrings: ['Notwehr', 'Hausrecht', 'Hausfriedensbruch', 'Strafgesetzbuch', 'vorläufige Festnahme', 'auf frischer Tat', 'Einwilligung', 'Eigensicherung', 'verhältnismäßig', 'Verschwiegenheit'] });
    } catch {
      mine.current = false;
      setProblem('failed');
    }
  }, [text]);
  const stop = useCallback(() => {
    try {
      SR.stop();
    } catch {}
  }, []);
  /** Stop and ignore anything that still arrives, before moving to another question. */
  const cancel = useCallback(() => {
    mine.current = false;
    try {
      SR.abort();
    } catch {}
    setLive(false);
  }, []);
  useEffect(
    () => () => {
      hush();
      try {
        SR.abort();
      } catch {}
    },
    [],
  );
  return { live, problem, start, stop, cancel };
}
