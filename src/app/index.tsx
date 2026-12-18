import { Redirect } from 'expo-router';

import { useStore } from '@/lib/store';

export default function Index() {
  const { business } = useStore();
  return <Redirect href={business?.name ? '/home' : '/onboarding'} />;
}
