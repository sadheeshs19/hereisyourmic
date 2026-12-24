import { Redirect, useLocalSearchParams } from 'expo-router';
import { useStore } from '../../lib/store';

// twopad://join/ABC234 from the invite page. Fills in the code; the person still taps Join.
export default function JoinLink() {
  const { code } = useLocalSearchParams<{ code: string }>();
  const { local } = useStore();
  const clean = String(code ?? '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6);
  return <Redirect href={{ pathname: local.onboarded ? '/pads' : '/onboarding', params: { code: clean } }} />;
}
