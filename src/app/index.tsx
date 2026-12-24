import { Redirect } from 'expo-router';
import { useStore } from '../lib/store';

export default function Index() {
  return <Redirect href={useStore().local.onboarded ? '/main' : '/onboarding'} />;
}
