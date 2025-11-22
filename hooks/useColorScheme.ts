import { useColorScheme as useRNColorScheme } from 'react-native';
import { Colors } from '../constants/Colors';

export function useColorScheme() {
  const colorScheme = useRNColorScheme() ?? 'light';
  return colorScheme;
}

export function useThemeColors() {
  const colorScheme = useColorScheme();
  return Colors[colorScheme];
}
