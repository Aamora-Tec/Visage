import { DarkTheme, DefaultTheme, ThemeProvider, Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useColorScheme } from 'react-native';

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const colorScheme = useColorScheme();
  return (
    <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
      <Stack
        screenOptions={{
          headerTitleStyle: { fontWeight: '600' },
          headerBackTitle: 'Voltar',
        }}
      >
        <Stack.Screen name="index" options={{ title: 'Visage' }} />
        <Stack.Screen name="captura" options={{ title: 'Captura guiada' }} />
        <Stack.Screen name="analise" options={{ title: 'Análise' }} />
        <Stack.Screen name="recomendacoes" options={{ title: 'Cortes para você' }} />
      </Stack>
    </ThemeProvider>
  );
}
