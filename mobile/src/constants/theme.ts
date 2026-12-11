/**
 * Mundo visual do Visage: barbearia clássica (contrato em .impeccable/surfaces/).
 * Verde profundo na casca, creme-papel nas superfícies, tinta esmalte,
 * e LATÃO como única cor de estado vivo (interação, seleção, progresso, score).
 */

import '@/global.css';

import { Platform } from 'react-native';

export const Colors = {
  light: {
    text: '#1C1A12',
    background: '#F6F0E3',
    backgroundElement: '#EFE5D0',
    backgroundSelected: '#E5D8BC',
    textSecondary: '#6B6350',
    shell: '#16382B',
    shellInk: '#F3EBDC',
    shellInkSecondary: '#AFC4B5',
    brass: '#A97E2F',
    brassStrong: '#7E5A1D',
    brassInk: '#221804',
    brassPressed: '#8C6625',
    frame: '#CBB98C',
    mirror: '#122E24',
  },
  dark: {
    text: '#ECE4D2',
    background: '#0C1D16',
    backgroundElement: '#12281F',
    backgroundSelected: '#1B3A2B',
    textSecondary: '#A3B2A0',
    shell: '#081511',
    shellInk: '#ECE4D2',
    shellInkSecondary: '#8FA694',
    brass: '#C99B4A',
    brassStrong: '#D9B268',
    brassInk: '#221804',
    brassPressed: '#B0843B',
    frame: '#6B5526',
    mirror: '#0A241B',
  },
} as const;

export type ThemeColor = keyof typeof Colors.light & keyof typeof Colors.dark;

/** Voz de placa esmaltada (caps condensadas) para títulos; corpo fica na fonte do sistema. */
export const Display = {
  family: 'ArchivoNarrow_700Bold',
  familySemi: 'Archivo_600SemiBold',
  familyBold: 'Archivo_700Bold',
  tracking: 1.2,
} as const;

export const Fonts = Platform.select({
  ios: {
    sans: 'system-ui',
    serif: 'ui-serif',
    rounded: 'ui-rounded',
    mono: 'ui-monospace',
  },
  default: {
    sans: 'normal',
    serif: 'serif',
    rounded: 'normal',
    mono: 'monospace',
  },
  web: {
    sans: 'var(--font-display)',
    serif: 'var(--font-serif)',
    rounded: 'var(--font-rounded)',
    mono: 'var(--font-mono)',
  },
});

export const Spacing = {
  half: 2,
  one: 4,
  two: 8,
  three: 16,
  four: 24,
  five: 32,
  six: 64,
} as const;

export const BottomTabInset = Platform.select({ ios: 50, android: 80 }) ?? 0;
export const MaxContentWidth = 800;
