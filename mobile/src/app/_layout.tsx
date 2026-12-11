import { Archivo_600SemiBold, Archivo_700Bold } from '@expo-google-fonts/archivo';
import { ArchivoNarrow_700Bold } from '@expo-google-fonts/archivo-narrow';
import { useFonts } from 'expo-font';
import { NavigationBar } from 'expo-navigation-bar';
import { DarkTheme, DefaultTheme, ThemeProvider, Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect } from 'react';
import { useColorScheme } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Colors, Display } from '@/constants/theme';
import { verificarFalhaAnterior } from '@/lib/guarda-gl';

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const scheme = useColorScheme();
  const cores = Colors[scheme === 'dark' ? 'dark' : 'light'];
  const [fontesProntas] = useFonts({
    ArchivoNarrow_700Bold,
    Archivo_600SemiBold,
    Archivo_700Bold,
  });

  const insets = useSafeAreaInsets();

  // TASK-40: antes de qualquer tela 3D, descobre se o app morreu dentro do GL
  // na última vez e liga a proteção correspondente.
  useEffect(() => {
    void verificarFalhaAnterior();
  }, []);

  useEffect(() => {
    if (fontesProntas) SplashScreen.hideAsync();
  }, [fontesProntas]);

  if (!fontesProntas) return null;

  const base = scheme === 'dark' ? DarkTheme : DefaultTheme;
  const tema = {
    ...base,
    colors: {
      ...base.colors,
      background: cores.background,
      card: cores.shell,
      text: cores.text,
      primary: cores.brass,
      border: cores.frame,
    },
  };

  return (
    <ThemeProvider value={tema}>
      {/* TASK-36: a barra de 3 botões do Android cobria o rodapé (edge-to-edge do
          SDK 58). Escondida no app inteiro; volta com um deslize de baixo para cima. */}
      <NavigationBar hidden />
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: cores.shell },
          headerTintColor: cores.shellInk,
          headerTitleStyle: {
            fontFamily: Display.family,
            fontSize: 17,
          },
          headerBackTitle: 'Voltar',
          headerShadowVisible: false,
          // Se a barra reaparecer (gesto), o conteúdo nunca fica atrás dela.
          contentStyle: { backgroundColor: cores.background, paddingBottom: insets.bottom },
        }}
      >
        <Stack.Screen name="index" options={{ title: 'VISAGE' }} />
        <Stack.Screen name="consentimento" options={{ title: 'PRIVACIDADE' }} />
        <Stack.Screen name="captura" options={{ title: 'CAPTURA' }} />
        <Stack.Screen name="analise" options={{ title: 'ANÁLISE' }} />
        <Stack.Screen name="modelo" options={{ title: 'SEU MODELO 3D' }} />
        <Stack.Screen name="recomendacoes" options={{ title: 'CORTES PARA VOCÊ' }} />
        <Stack.Screen name="corte" options={{ title: 'FICHA DO CORTE' }} />
        <Stack.Screen name="preview" options={{ title: 'PREVIEW 3D' }} />
      </Stack>
    </ThemeProvider>
  );
}
