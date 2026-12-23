import { Redirect, router, useLocalSearchParams } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React, { useEffect, useRef, useState } from 'react';
import { Alert, KeyboardAvoidingView, Linking, Platform, Pressable, ScrollView, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Feedback } from '../components/feedback';
import { Scene } from '../components/scene';
import { Button, Cross, IconBtn, LinkBtn, Mic, Row, tap, Txt } from '../components/ui';
import { fill, useT } from '../lib/i18n';
import { usePro } from '../lib/pro';
import { byId, FREE, MAIN, mockExam, translation, withFollowUps } from '../lib/questions';
import { score } from '../lib/score';
import { Answer, pctOf, Session as Sess, useStore } from '../lib/store';
import { F, useC } from '../lib/theme';
import { hush, say, useVoice } from '../lib/voice';

const EXAM_SECONDS = 15 * 60;

export default function SessionScreen() {
  const p = useLocalSearchParams<{ mode?: string; topic?: string }>();
  const { isPro } = usePro();
  const mode: Sess['mode'] = p.mode === 'mock' || p.mode === 'topic' ? p.mode : 'free';
  const [ids] = useState(() => (mode === 'mock' ? mockExam() : mode === 'topic' ? withFollowUps(MAIN.filter(q => q.t === p.topic)) : FREE.map(q => q.id)));
  if ((mode !== 'free' && !isPro) || !ids.length) return <Redirect href="/paywall" />;
  return <Run mode={mode} ids={ids} />;
}

function Run({ mode, ids }: { mode: Sess['mode']; ids: string[] }) {
  const C = useC();
  const { t, lang } = useT();
  const { finish, ai } = useStore();
  const { userId, isPro } = usePro();
  const ins = useSafeAreaInsets();
  const mock = mode === 'mock';
  const [i, setI] = useState(0);
  const [text, setText] = useState('');
  const [tr, setTr] = useState(!mock);
  const [warn, setWarn] = useState(false);
  const [busy, setBusy] = useState(false);
  const [fb, setFb] = useState<Answer | null>(null);
  const [left, setLeft] = useState(EXAM_SECONDS);
  const answers = useRef<(Answer | Promise<Answer>)[]>([]);
  const ended = useRef(false);
  const scroll = useRef<React.ComponentRef<typeof ScrollView>>(null);
  const voice = useVoice(text, setText);
  const q = byId(ids[i]);
  const opts = { ai: ai && isPro, userId, lang };

  useEffect(() => {
    const id = setTimeout(() => say(q.q), 450);
    return () => clearTimeout(id);
  }, [q]);

  const end = async (late?: boolean) => {
    if (ended.current) return;
    ended.current = true;
    voice.cancel();
    hush();
    setBusy(true);
    const done = await Promise.all(answers.current);
    // Questions the learner did not reach count as empty, as they would in the exam.
    const all = ids.map((id, n) => done[n] ?? { id, text: '', hits: byId(id).p.map(() => false) });
    finish({ at: Date.now(), mode, pct: pctOf(all), answers: all });
    router.replace(late ? '/result?late=1' : '/result');
  };

  // The clock uses real time, so leaving the app does not stop it.
  const timeUp = useRef(() => {});
  timeUp.current = () => {
    if (!answers.current[i] && text.trim()) answers.current[i] = score(q, text, opts);
    end(true);
  };
  useEffect(() => {
    if (!mock) return;
    const stopAt = Date.now() + EXAM_SECONDS * 1000;
    const id = setInterval(() => {
      const s = Math.max(0, Math.round((stopAt - Date.now()) / 1000));
      setLeft(s);
      if (!s) {
        clearInterval(id);
        timeUp.current();
      }
    }, 1000);
    return () => clearInterval(id);
  }, [mock]);

  const next = () => {
    hush();
    if (i === ids.length - 1) return end();
    setText('');
    setFb(null);
    setWarn(false);
    setI(i + 1);
    scroll.current?.scrollTo({ y: 0, animated: false });
  };
  const answer = async (value: string) => {
    if (busy) return;
    voice.cancel();
    hush();
    if (mock) {
      answers.current[i] = score(q, value, opts);
      return next();
    }
    setBusy(true);
    const a = await score(q, value, opts);
    answers.current[i] = a;
    setBusy(false);
    setFb(a);
    scroll.current?.scrollTo({ y: 0, animated: false });
  };
  const leave = () =>
    Alert.alert(t.leave, t.leaveB, [
      { text: t.stay, style: 'cancel' },
      { text: t.leaveOk, style: 'destructive', onPress: () => ((ended.current = true), router.back()) },
    ]);
  const help = translation(q, lang);
  const last = i === ids.length - 1;

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1, backgroundColor: C.bg }}>
      <StatusBar style="auto" />
      <View style={{ backgroundColor: C.soft, paddingTop: ins.top + 4 }}>
        <Row style={{ paddingHorizontal: 12, gap: 8 }}>
          <IconBtn label={t.close} onPress={leave}><Cross color={C.text} /></IconBtn>
          <View style={{ flex: 1, flexDirection: 'row', gap: 4 }}>{ids.map((id, n) => <View key={id} style={{ flex: 1, height: 6, borderRadius: 3, backgroundColor: n <= i ? C.act : C.line }} />)}</View>
          {mock ? <Txt de w="semi" size={17} color={left < 60 ? C.bad : C.text} style={{ width: 62, textAlign: 'center', fontVariant: ['tabular-nums'] }}>{`${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}`}</Txt> : <View style={{ width: 12 }} />}
        </Row>
      </View>
      <ScrollView ref={scroll} keyboardShouldPersistTaps="handled" contentContainerStyle={{ paddingBottom: 24 }} style={{ flex: 1 }}>
        <View style={{ backgroundColor: C.soft }}>
          <View style={{ paddingHorizontal: 22, paddingTop: 10 }}>
            <Txt size={14} color={C.dim}>{q.after ? t.fu : fill(t.q, { a: i + 1, b: ids.length })}</Txt>
            <Txt de w="semi" size={24} style={{ marginTop: 4 }} accessibilityRole="header">{q.q}</Txt>
            <Row style={{ gap: 22 }}>
              <LinkBtn label={t.listen} onPress={() => (voice.cancel(), say(q.q))} />
              {help ? <LinkBtn label={tr ? t.hide : t.show} onPress={() => setTr(!tr)} /> : null}
            </Row>
            {help && tr ? <Txt color={C.dim} style={{ paddingBottom: 6 }}>{help}</Txt> : null}
          </View>
          {fb ? <View style={{ height: 12 }} /> : <Scene />}
        </View>
        <View style={{ padding: 22, gap: 12 }}>
          {fb ? (
            <Feedback a={fb} />
          ) : (
            <>
              <Pressable accessibilityRole="button" accessibilityLabel={voice.live ? t.stop : t.speak} onPress={() => (tap(), setWarn(false), voice.live ? voice.stop() : voice.start())} style={({ pressed }) => ({ minHeight: 84, borderRadius: 20, backgroundColor: voice.live ? C.live : C.butter, opacity: pressed ? 0.8 : 1, justifyContent: 'center', paddingHorizontal: 18 })}>
                <Row style={{ gap: 14, justifyContent: 'center' }}>
                  <Mic color={voice.live ? '#fff' : C.onButter} />
                  <Txt w="bold" size={18} color={voice.live ? '#fff' : C.onButter} style={{ flexShrink: 1 }}>{voice.live ? t.stop : t.speak}</Txt>
                </Row>
              </Pressable>
              {voice.problem ? (
                <View>
                  <Txt size={15} color={C.bad} accessibilityRole="alert">{voice.problem === 'denied' ? t.noMic : t.micFail}</Txt>
                  {voice.problem === 'denied' ? <LinkBtn label={t.openSettings} onPress={() => Linking.openSettings()} /> : null}
                </View>
              ) : null}
              <Txt w="semi" size={15}>{t.type}</Txt>
              <TextInput value={text} onChangeText={s => (setText(s), setWarn(false))} editable={!voice.live} multiline autoCorrect={false} spellCheck={false} maxLength={1500} accessibilityLabel={t.type} style={{ minHeight: 110, borderWidth: 1.5, borderColor: C.line, borderRadius: 16, padding: 14, fontFamily: F.body, fontSize: 17, color: C.text, textAlign: 'left', textAlignVertical: 'top', writingDirection: 'ltr' }} />
              {warn ? <Txt size={15} color={C.bad} accessibilityRole="alert">{t.empty}</Txt> : null}
            </>
          )}
        </View>
      </ScrollView>
      <Row style={{ gap: 10, paddingHorizontal: 22, paddingTop: 10, paddingBottom: ins.bottom + 12, borderTopWidth: 1, borderTopColor: C.line }}>
        {fb ? (
          <Button style={{ flex: 1 }} busy={busy} label={last ? t.result : t.nextQ} onPress={next} />
        ) : (
          <>
            <Button style={{ flex: 1.5 }} busy={busy} label={mock ? (last ? t.result : t.submit) : t.check} onPress={() => (text.trim() ? answer(text) : setWarn(true))} />
            <Button style={{ flex: 1 }} kind="quiet" label={t.idk} onPress={() => answer('')} />
          </>
        )}
      </Row>
    </KeyboardAvoidingView>
  );
}
