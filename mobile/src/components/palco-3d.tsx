import { Component, type ReactNode } from 'react';
import { ScrollView, StyleSheet, Text } from 'react-native';

/**
 * Blindagem dos palcos 3D (TASK-29): uma exceção do GL/three não pode fechar
 * o app — vira esta tela, com a mensagem do erro legível para o teste de
 * aparelho reportar a causa exata.
 */
type Props = { children: ReactNode; compacto?: boolean };
type State = { erro: Error | null };

export class Palco3DSeguro extends Component<Props, State> {
  state: State = { erro: null };

  static getDerivedStateFromError(erro: Error): State {
    return { erro };
  }

  componentDidCatch(erro: Error) {
    console.warn('palco 3D falhou:', erro);
  }

  render() {
    const { erro } = this.state;
    if (!erro) return this.props.children;
    if (this.props.compacto) {
      return <Text style={styles.compacto}>3D indisponível neste aparelho</Text>;
    }
    return (
      <ScrollView contentContainerStyle={styles.tela}>
        <Text style={styles.titulo}>O 3D FALHOU NESTE APARELHO</Text>
        <Text style={styles.texto}>
          O app continua funcionando — copie ou fotografe o erro abaixo e mande para o
          desenvolvimento:
        </Text>
        <Text selectable style={styles.erro}>
          {String(erro?.message || erro)}
          {'\n\n'}
          {String(erro?.stack || '').slice(0, 600)}
        </Text>
      </ScrollView>
    );
  }
}

const styles = StyleSheet.create({
  tela: { padding: 16, gap: 10 },
  titulo: { fontSize: 14, fontWeight: '700', letterSpacing: 1, color: '#ECE4D2' },
  texto: { fontSize: 13, lineHeight: 19, color: '#A3B2A0' },
  erro: { fontSize: 11, lineHeight: 16, color: '#D9B268', fontFamily: 'monospace' },
  compacto: { fontSize: 12, color: '#8FA694', textAlign: 'center', padding: 16 },
});
