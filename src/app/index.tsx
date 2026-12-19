import { Redirect } from 'expo-router';
import React from 'react';
import { useStore } from '../lib/store';

export default function Index() {
  const { profile } = useStore();
  return <Redirect href={profile ? '/main' : '/onboarding'} />;
}
