import React from 'react';
import { View } from 'react-native';
import { useT } from '../lib/i18n';
import { byId, helpIndex } from '../lib/questions';
import type { Answer } from '../lib/store';
import { useC } from '../lib/theme';
import { say } from '../lib/voice';
import { LinkBtn, Mark, Row, Txt } from './ui';

/** What the learner covered, what was missing, and a strong answer. */
export function Feedback({ a }: { a: Answer }) {
  const C = useC();
  const { t, lang } = useT();
  const q = byId(a.id);
  const k = helpIndex[lang];
  return (
    <View style={{ gap: 18 }}>
      <Row style={{ gap: 12 }}>
        <Txt de w="bold" size={40}>{`${a.hits.filter(Boolean).length}/${a.hits.length}`}</Txt>
        <Txt style={{ flex: 1 }}>{t.pts}</Txt>
      </Row>
      <View style={{ gap: 14 }}>
        {q.p.map((p, i) => (
          <Row key={i} style={{ gap: 10, alignItems: 'flex-start' }}>
            <Mark ok={a.hits[i]} />
            <View style={{ flex: 1 }}>
              <Txt de w="semi">{p[0]}</Txt>
              <Txt size={15} color={C.dim}>{(a.hits[i] ? t.said : t.miss) + (k ? '. ' + p[k] : '')}</Txt>
            </View>
          </Row>
        ))}
      </View>
      {a.tip ? (
        <View>
          <Txt w="semi">{t.tip}</Txt>
          <Txt>{a.tip}</Txt>
        </View>
      ) : null}
      <View style={{ backgroundColor: C.soft, borderRadius: 18, padding: 16 }}>
        <Txt w="semi" size={17}>{t.model}</Txt>
        <Txt de style={{ marginTop: 6 }}>{q.m}</Txt>
        {q.law ? <Txt de size={14} color={C.dim} style={{ marginTop: 6 }}>{q.law}</Txt> : null}
        <LinkBtn label={t.listen} onPress={() => say(q.m)} />
      </View>
      <Txt size={14} color={C.dim}>{a.ai ? t.ai : t.auto}</Txt>
    </View>
  );
}
