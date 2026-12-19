import { router } from 'expo-router';
import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Figure } from '../../components/Figure';
import { Card } from '../../components/ui';
import { MOVES, Spot } from '../../data/moves';
import { C, F } from '../../lib/theme';

const ORDER: Spot[] = ['On your back', 'On your side', 'On your front', 'On all fours', 'Kneeling', 'Plank', 'Seated', 'Standing', 'At a wall'];

export default function Moves() {
  const insets = useSafeAreaInsets();
  return (
    <ScrollView style={{ flex: 1, backgroundColor: C.bg }} contentContainerStyle={{ paddingTop: insets.top + 12, paddingHorizontal: 20, paddingBottom: 40 }}>
      <Text style={st.title}>Moves</Text>
      <Text style={st.sub}>Every move in Matlet, with how to do it well.</Text>
      {ORDER.map(spot => {
        const list = MOVES.filter(m => m.spot === spot);
        if (!list.length) return null;
        return (
          <View key={spot} style={{ marginTop: 20 }}>
            <Text style={st.group}>{spot}</Text>
            <View style={st.grid}>
              {list.map(m => (
                <Card key={m.id} style={st.tile} onPress={() => router.push({ pathname: '/move', params: { id: m.id } })}>
                  <View style={st.fig}>
                    <Figure move={m.id} size={150} />
                  </View>
                  <Text style={st.name} numberOfLines={1}>{m.name}</Text>
                  <Text style={st.lvl}>{['Gentle', 'Steady', 'Strong'][m.level - 1]}{m.sided ? ' · both sides' : ''}</Text>
                </Card>
              ))}
            </View>
          </View>
        );
      })}
    </ScrollView>
  );
}

const st = StyleSheet.create({
  title: { fontFamily: F.serif, fontSize: 30, color: C.text },
  sub: { fontFamily: F.body, fontSize: 15, color: C.dim, marginTop: 4 },
  group: { fontFamily: F.semi, fontSize: 12, letterSpacing: 1.4, color: C.faint, textTransform: 'uppercase', marginBottom: 10 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  tile: { width: '47.5%', padding: 10, borderRadius: 20 },
  fig: { backgroundColor: C.claySoft, borderRadius: 14, height: 100, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  name: { fontFamily: F.semi, fontSize: 15, color: C.text, marginTop: 10 },
  lvl: { fontFamily: F.body, fontSize: 12.5, color: C.dim, marginTop: 2 },
});
