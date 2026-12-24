import { router } from 'expo-router';
import { useState } from 'react';
import { DateBox } from '../components/date';
import { Btn, Screen, T } from '../components/ui';
import { say, useStore } from '../lib/store';

const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
export default function Since() {
  const { snap, act } = useStore();
  const [d, setD] = useState(() => (snap?.pad.since ? new Date(`${snap.pad.since}T12:00:00`) : new Date()));
  const [error, setError] = useState('');
  return (
    <Screen close title="Your day one">
      <DateBox mode="date" value={d} max={new Date()} onChange={setD} />
      {error ? <T center style={{ marginTop: 12 }}>{error}</T> : null}
      <Btn title="Save the date" style={{ marginTop: 18 }} onPress={() => { act('set_pad', { p_pad: snap!.pad.id, p_key: 'since', p_value: iso(d) }).then(() => router.back()).catch((e) => setError(say(e))); }} />
    </Screen>
  );
}
