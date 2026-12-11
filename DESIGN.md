---
name: Visage
description: Barbearia clássica como mundo material — verde profundo, creme-papel, tinta esmalte e latão — vestindo um app de tarefa limpo.
colors:
  tinta-esmalte: "#1C1A12"
  creme-papel: "#F6F0E3"
  creme-elemento: "#EFE5D0"
  creme-selecionado: "#E5D8BC"
  tinta-secundaria: "#6B6350"
  verde-casca: "#16382B"
  tinta-da-casca: "#F3EBDC"
  tinta-da-casca-secundaria: "#AFC4B5"
  latao: "#A97E2F"
  latao-forte: "#7E5A1D"
  tinta-sobre-latao: "#221804"
  latao-pressionado: "#8C6625"
  fio-de-latao: "#CBB98C"
  espelho: "#122E24"
  tinta-esmalte-dark: "#ECE4D2"
  verde-noite: "#0C1D16"
  verde-noite-elemento: "#12281F"
  verde-noite-selecionado: "#1B3A2B"
  tinta-secundaria-dark: "#A3B2A0"
  casca-noite: "#081511"
  latao-dark: "#C99B4A"
  latao-forte-dark: "#D9B268"
  latao-pressionado-dark: "#B0843B"
  fio-de-latao-dark: "#6B5526"
  espelho-dark: "#0A241B"
typography:
  display:
    fontFamily: "ArchivoNarrow_700Bold"
    fontSize: "32px"
    lineHeight: 1.19
  headline:
    fontFamily: "ArchivoNarrow_700Bold"
    fontSize: "21px"
    letterSpacing: "1.6px"
  title:
    fontFamily: "ArchivoNarrow_700Bold"
    fontSize: "24px"
    lineHeight: 1.25
    letterSpacing: "1px"
  body:
    fontFamily: "system-ui (SF/Roboto)"
    fontSize: "16px"
    lineHeight: 1.44
  label:
    fontFamily: "system-ui (SF/Roboto)"
    fontSize: "11px"
    letterSpacing: "1px"
  numeric:
    fontFamily: "Archivo_700Bold"
    fontSize: "14px"
    fontWeight: 700
rounded:
  chip: "8px"
  botao: "12px"
  placa: "14px"
  moldura: "18px"
  visor: "20px"
spacing:
  half: "2px"
  one: "4px"
  two: "8px"
  three: "16px"
  four: "24px"
  five: "32px"
  six: "64px"
components:
  button-primary:
    backgroundColor: "{colors.latao}"
    textColor: "{colors.tinta-sobre-latao}"
    rounded: "{rounded.botao}"
    height: "52px"
  button-primary-pressed:
    backgroundColor: "{colors.latao-pressionado}"
    textColor: "{colors.tinta-sobre-latao}"
    rounded: "{rounded.botao}"
    height: "52px"
  chip-confianca:
    backgroundColor: "{colors.creme-selecionado}"
    textColor: "{colors.tinta-esmalte}"
    rounded: "{rounded.chip}"
    width: "86px"
    height: "28px"
  etiqueta-score:
    backgroundColor: "{colors.latao}"
    textColor: "{colors.tinta-sobre-latao}"
    rounded: "{rounded.chip}"
    height: "28px"
  placa:
    backgroundColor: "{colors.creme-elemento}"
    rounded: "{rounded.placa}"
    padding: "16px"
---

# Design System: Visage

## Overview

**Creative North Star: "A Barbearia Clássica"**

O Visage veste um app de tarefa limpo com o mundo material da barbearia clássica: casca verde profunda, superfícies de creme-papel, tinta esmalte quase-preta e latão como metal de trabalho. A estrutura segue M3/HIG (navegação em stack, alvos de 44pt+/48dp+, safe areas de cada OS); o mundo empresta o tipo, a paleta, a densidade calma de salão e os movimentos autorais. Recusa deliberada, confirmada no contrato de direção: nada de cards brancos neutros com azul de sistema e scores em badge genérico.

Os títulos fazem o trabalho de navegação — caps condensadas em voz de placa esmaltada (Archivo Narrow Bold com tracking largo), chrome mínimo. O conteúdo fala na fonte do sistema (SF/Roboto), em prosa honesta, inclusive nos estados vazios e nos avisos de produto, que são linha impressa no papel, não banner. O dark mode é de primeira classe: o verde vira noite quase-preta, o creme vira marfim de baixa luz e o latão clareia para manter contraste, sem perder o papel.

**Key Characteristics:**
- Latão é a ÚNICA cor de estado vivo: interação, seleção, progresso e score.
- Caps condensadas (ArchivoNarrow_700Bold) só em títulos, rótulos de placa e números; corpo sempre na fonte do sistema.
- Placas numeradas de barbearia: o ranking distribui aparato — Nº 1 ganha prancheta completa, os seguintes placas progressivamente menores.
- Molduras de fio fino (fio-de-latao, 1px) no lugar de sombras; profundidade por tom, não por elevação.
- Densidade calma: padding de tela de 24px, gaps de 16-18px, respiro flexível que empurra a ação primária à zona do polegar.

## Colors

Paleta de materiais de barbearia: verde de couro na casca, creme de papel nas superfícies, tinta esmalte no texto e latão como único metal vivo — cada token tem par escuro próprio.

### Primary
- **Latão** (#A97E2F claro, #C99B4A escuro): a única cor de estado vivo. Fundo do botão primário, preenchimento do chip de confiança, etiqueta de score, marcadores de progresso da captura e moldura de destaque do Nº 1.
- **Latão Forte** (#7E5A1D claro, #D9B268 escuro): latão em forma de tinta — números de placa ("Nº 1"), rótulo do cartão de scan e scores compactos. Note a inversão: no claro escurece para ler sobre creme; no escuro clareia para ler sobre verde-noite.
- **Latão Pressionado** (#8C6625 claro, #B0843B escuro): estado pressed do botão primário.
- **Tinta sobre Latão** (#221804 nos dois temas): texto sobre qualquer superfície de latão; nunca branco sobre latão.

### Neutral
- **Creme-Papel** (#F6F0E3 claro, Verde-Noite #0C1D16 escuro): fundo de tela.
- **Creme-Elemento** (#EFE5D0 claro, #12281F escuro): superfície de placas, pranchetas e quadros.
- **Creme-Selecionado** (#E5D8BC claro, #1B3A2B escuro): trilho do chip de confiança e estados selecionados.
- **Tinta Esmalte** (#1C1A12 claro, #ECE4D2 escuro): texto principal.
- **Tinta Secundária** (#6B6350 claro, #A3B2A0 escuro): texto de apoio, instruções, avisos.
- **Verde-Casca** (#16382B claro, #081511 escuro): headers e casca do app; recebe Tinta da Casca (#F3EBDC / #ECE4D2) e a secundária esverdeada (#AFC4B5 / #8FA694).
- **Fio-de-Latão** (#CBB98C claro, #6B5526 escuro): todas as bordas, molduras, divisórias hairline e fios de aviso.
- **Espelho** (#122E24 claro, #0A241B escuro): poço escuro do visor da câmera e dos retratos de corte.

### Named Rules
**A Lei do Latão.** Latão é a única cor de estado vivo do sistema. Todo elemento interativo, selecionado, de progresso ou de score é latão; nenhuma outra cor assume esses papéis, e o latão não aparece em elementos inertes além do fio das molduras.

**A Regra do Par Escuro.** Cada token tem valor próprio por tema; nunca derive o escuro invertendo o claro. O latão clareia no escuro (#C99B4A) e a hierarquia forte/normal se inverte junto.

## Typography

**Display Font:** Archivo Narrow Bold (ArchivoNarrow_700Bold, via expo-google-fonts)
**Body Font:** fonte do sistema (SF no iOS, Roboto no Android)
**Numeric/Semibold Font:** Archivo_700Bold para números vivos (scores, %), Archivo_600SemiBold para valores e texto de botão

**Character:** Voz de placa esmaltada — caps condensadas com tracking largo dão nome às coisas como letreiros de barbearia; o corpo responde na fonte do sistema, neutra e nativa.

### Hierarchy
- **Display** (ArchivoNarrow_700Bold, 32px/38px): título de abertura da home, sem caps forçadas.
- **Headline de seção** (ArchivoNarrow_700Bold, 21-22px, tracking 1.6px, CAPS): "SEUS LOOKS", "SEU PERFIL CAPILAR", rótulo de pose. Títulos grandes fazem a navegação.
- **Title de placa** (ArchivoNarrow_700Bold, 24px/30px, tracking 1px, CAPS): nome do corte Nº 1; placas menores descem a 15px com tracking 0.6px.
- **Header de navegação** (ArchivoNarrow_700Bold, 17px, CAPS): títulos de tela na casca verde ("VISAGE", "CAPTURA").
- **Body** (sistema, 14-16px, line-height 20-23px): prosa, motivos, instruções.
- **Body semibold** (Archivo_600SemiBold, 16-17px): valores da análise e texto de botão.
- **Numeric** (Archivo_700Bold, 13-17px): scores e porcentagens — número vivo sempre em Archivo Bold.
- **Label** (sistema, 11-13px, tracking 1px, CAPS nos avisos): linha impressa de simulação e notas de rodapé.

### Named Rules
**A Regra da Voz de Placa.** ArchivoNarrow_700Bold aparece só onde a barbearia escreveria uma placa: títulos, rótulos, números de ranking. Parágrafos, motivos e instruções ficam na fonte do sistema — nunca prosa em condensada.

## Layout

Coluna única com padding de tela de 24px e gap vertical de 16-18px; conteúdo limitado a 800px (MaxContentWidth) em telas largas. A escala de espaçamento é 2/4/8/16/24/32/64. Densidade calma de salão: um quadro por assunto, linhas internas com padding 16px horizontal e 13-14px vertical, divisórias hairline em fio-de-latão. Nas telas de ação (home, análise, captura), um respiro flexível (flexGrow) empurra o botão primário para o terço inferior, na zona do polegar. A casca verde ocupa o header de navegação; o corpo da tela é sempre creme-papel (ou verde-noite).

## Elevation & Depth

Sem sombras. A profundidade vem de três tons de superfície (fundo, elemento, selecionado) e de molduras de fio fino em fio-de-latão; o header declara `headerShadowVisible: false`. O único poço de profundidade é o Espelho — o painel escuro do visor da câmera e dos retratos, um tom de verde mais fundo que o fundo.

### Named Rules
**A Regra do Fio.** Onde outro sistema poria sombra, o Visage põe um fio de 1px em fio-de-latão. Destaque maior = segunda moldura (ver Shapes), nunca elevação.

## Shapes

Cantos gentilmente arredondados em escala crescente com o tamanho do objeto: 8px em chips e etiquetas, 12px no botão, 14px em placas e quadros, 18px na moldura externa, 20px no visor. A forma-assinatura é a **moldura dupla**: um fio externo (raio 18px, padding 4-5px) envolvendo a superfície interna (raio 14px) — fio-de-latão no convite de scan, latão vivo (1.5px) na prancheta Nº 1. Estados vazios usam borda tracejada (dashed, 1px, raio 14px). Divisórias internas são hairline. Sem cantos retos e sem círculos perfeitos como linguagem; os marcadores de progresso são pílulas (26x8px, raio 4px).

## Components

### Botão primário
Latão maciço, voz calma: largura total do contêiner, sem caps.
- **Shape:** raio 12px, altura mínima 52px.
- **Primary:** fundo latao, texto tinta-sobre-latao (#221804) em Archivo_600SemiBold 17px.
- **Pressed:** fundo troca para latao-pressionado; sem outra transição.
- Único nível de botão no app; não existe secundário nem ghost.

### Chip de confiança (assinatura)
A lei única da confiança: todo percentual de confiança é o MESMO chip de 86x28px (raio 8px) com preenchimento parcial em latão proporcional ao valor. Duas camadas de rótulo mantêm AA: o número em tinta-esmalte sobre o trilho (creme-selecionado) e em tinta-sobre-latao dentro do preenchimento, recortado por overflow. Na entrada, o preenchimento anima de 0 ao valor em 700ms com Easing.out(exp) — o momento autoral da tela — e salta direto ao valor quando Reduzir Movimento está ativo. Acessibilidade: `accessibilityLabel` "Confiança N por cento".

### Etiqueta de score
Pastilha de latão com o número em Archivo_700Bold e tinta-sobre-latao: 28px de altura (raio 8px, minWidth 44px) nas placas, 34px/17px na prancheta Nº 1. Nas linhas compactas o score degrada para texto puro em latao-forte.

### Placas numeradas (assinatura)
O ranking distribui aparato. Nº 1: prancheta completa em moldura dupla de latão vivo (1.5px, raio 18px) — número grande, etiqueta grande, nome 24px, retrato no Espelho (150px, raio 10px), motivos com travessão, linha de manutenção. Nº 2-3: placas médias (raio 14px, padding 16px) com número, nome 15px, etiqueta e um motivo. Nº 4-5: linhas compactas num quadro único com divisórias hairline e score em texto. Motivos sempre visíveis, prefixados por travessão (RN03).

### Quadros / Containers
Superfície creme-elemento com fio de 1px em fio-de-latao, raio 14px; linhas internas separadas por hairline. Estado vazio: borda tracejada, texto secundário centrado, prosa honesta.

### Linha de aviso (RN05)
Aviso de simulação como linha impressa: texto 11px CAPS com tracking 1px em tinta-secundária, entre dois fios hairline de fio-de-latao. Parte do produto, nunca banner ou toast.

### Navigation
Stack do expo-router com header na casca verde (shell), título em ArchivoNarrow_700Bold 17px CAPS na tinta da casca, sem sombra, back nativo ("Voltar"). O tema de navegação mapeia primary→latao e border→fio-de-latao.

### Progresso de captura
Fileira centrada de pílulas 26x8px com borda de latão 1.5px; as cumpridas preenchem de latão. Rótulo de acessibilidade "Pose N de 5".

## Do's and Don'ts

### Do:
- **Do** usar latão para todo estado vivo — pressed troca para latao-pressionado, nada de opacidade.
- **Do** dar a cada superfície seu par escuro do tema; o latão clareia no dark (#C99B4A) e tinta-sobre-latao permanece (#221804).
- **Do** escrever títulos e números em ArchivoNarrow_700Bold com tracking de 1-2px, e todo o resto na fonte do sistema.
- **Do** distribuir aparato por ranking: quanto mais abaixo na lista, menos moldura, menos texto, menos latão.
- **Do** manter botões primários com 52px de altura mínima e alcançáveis pelo polegar (respiro flexível acima).
- **Do** animar o chip de confiança (700ms, ease-out exp) e respeitar Reduzir Movimento com salto direto ao valor.

### Don't:
- **Don't** usar azul de sistema, badges genéricos ou cards brancos neutros — é a recusa fundadora da direção.
- **Don't** usar sombras ou elevação; profundidade é tom + fio de 1px (A Regra do Fio).
- **Don't** pôr texto claro sobre latão; sobre latão só tinta-sobre-latao (#221804).
- **Don't** usar a condensada em prosa, nem a fonte do sistema em títulos de seção.
- **Don't** esconder o aviso de simulação (RN05) ou os motivos do score (RN03); são parte da composição.
- **Don't** introduzir uma segunda cor de estado (sucesso, erro decorativo, destaque) sem revisão do mundo — a raridade do latão é o ponto.
