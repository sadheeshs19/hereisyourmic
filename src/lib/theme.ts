import { useColorScheme } from 'react-native';

const light = { bg: '#FFFFFF', soft: '#FAE6E3', card: '#FFFFFF', text: '#2B0B14', dim: '#75505A', line: '#E6C4C1', wine: '#761631', onWine: '#FFFFFF', wineDim: '#FFE3DF', act: '#761631', onAct: '#FFFFFF', butter: '#FFD166', onButter: '#340714', good: '#17613F', bad: '#B3142E', live: '#C81E3A' };
const dark: typeof light = { bg: '#1D0A10', soft: '#34131D', card: '#2A0F18', text: '#FBECEB', dim: '#D3A9AE', line: '#64303D', wine: '#4B0C1F', onWine: '#FFFFFF', wineDim: '#FFD9D5', act: '#FFD166', onAct: '#340714', butter: '#FFD166', onButter: '#340714', good: '#8FDCB0', bad: '#FF9AA5', live: '#C81E3A' };
export const useC = () => (useColorScheme() === 'dark' ? dark : light);
export const F = { body: 'ReadexPro_400Regular', medium: 'ReadexPro_500Medium', semi: 'ReadexPro_600SemiBold', bold: 'ReadexPro_700Bold' };
