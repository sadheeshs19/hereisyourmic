import { Image } from 'expo-image';
import { router, useLocalSearchParams } from 'expo-router';
import React from 'react';
import { Alert, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Back } from '../../components/icons';
import { MealDetail } from '../../components/meal';
import { GhostButton, IconButton } from '../../components/ui';
import { useStore } from '../../lib/store';
import { C, F } from '../../lib/theme';

export default function MealScreen() {
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { meals, updateMeal, deleteMeal } = useStore();
  const meal = meals.find(m => m.id === id);

  if (!meal) {
    return (
      <View style={{ flex: 1, paddingTop: insets.top + 8, paddingHorizontal: 20 }}>
        <IconButton label="Atrás" onPress={() => router.back()}>
          <Back />
        </IconButton>
        <Text style={st.missing}>Esta comida ya no está en tu diario.</Text>
      </View>
    );
  }

  const remove = () =>
    Alert.alert('¿Borrar esta comida?', 'Se quitará de tu diario.', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Borrar',
        style: 'destructive',
        onPress: () => {
          router.back();
          deleteMeal(meal.id);
        },
      },
    ]);

  return (
    <ScrollView style={{ flex: 1, backgroundColor: C.bg }} contentContainerStyle={{ paddingTop: insets.top + 8, paddingHorizontal: 20, paddingBottom: insets.bottom + 30 }}>
      <IconButton label="Atrás" onPress={() => router.back()} style={{ marginBottom: 12 }}>
        <Back />
      </IconButton>
      {meal.photo ? <Image source={{ uri: meal.photo }} style={st.photo} contentFit="cover" /> : null}
      <MealDetail
        meal={meal}
        factor={meal.factor}
        onFactor={f => updateMeal(meal.id, { factor: f })}
        onRemoveItem={i => updateMeal(meal.id, { items: meal.items.filter((_, j) => j !== i) })}
      />
      <GhostButton label="Borrar comida" onPress={remove} textStyle={{ color: C.tomatoDeep }} style={{ marginTop: 10 }} />
    </ScrollView>
  );
}

const st = StyleSheet.create({
  photo: { width: '100%', aspectRatio: 1.15, borderRadius: 24, marginBottom: 18 },
  missing: { color: C.dim, fontFamily: F.medium, fontSize: 16, marginTop: 30 },
});
