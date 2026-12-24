import DateTimePicker from '@react-native-community/datetimepicker';
import { Platform, View } from 'react-native';
import { T, useTheme } from './ui';

export function DateBox({ value, onChange, mode, min, max }: { value: Date; onChange: (d: Date) => void; mode: 'date' | 'datetime'; min?: Date; max?: Date }) {
  const t = useTheme();
  return (
    <View style={{ backgroundColor: t.paper, borderRadius: 6, padding: 8, alignItems: 'center' }}>
      {Platform.OS === 'web' ? <T c={t.ink}>{value.toDateString()}</T>
        : <DateTimePicker value={value} mode={mode} display={mode === 'date' ? 'inline' : 'spinner'} minimumDate={min} maximumDate={max} accentColor={t.accent} themeVariant={t.dark ? 'dark' : 'light'} onChange={(_, d) => { if (d) onChange(d); }} />}
    </View>
  );
}
