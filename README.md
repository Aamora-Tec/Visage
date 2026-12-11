# Visage

App mobile (Android e iOS) que escaneia o rosto e a cabeça do usuário, mede as proporções no próprio aparelho e recomenda cortes de cabelo com explicação — com preview 3D do corte na cabeça medida e ficha para levar ao barbeiro. Produto da Aamora.

Gestão do projeto: workspace Visage no Nexus (as tasks viram issues aqui automaticamente). Especificação completa: docs/ESPECIFICACAO.md. Design system: DESIGN.md (mundo "barbearia clássica").

## O fluxo do MVP

consentimento LGPD → scan guiado (câmera frontal, 5 poses, validação de pose na foto) → análise (formato do rosto, tipo de fio, densidade e linha do cabelo preenchidos pela IA a partir das fotos, com o ML Kit como reserva para o formato; tudo corrigível, mais o comprimento desejado) → modelo 3D confirmável (cabeça nas medidas) → recomendações por regras de visagismo (21 cortes, motivos e alertas, placas com preview 3D) → ficha do corte (3D editável com sliders e cores, salvar look, compartilhar).

As fotos ficam no aparelho. Na tela de análise, até 3 fotos reduzidas vão ao `visage-api` (pasta `server/`, em https://visage-api.aamora.com.br), que as classifica com o Claude e não grava nada. O termo de consentimento diz isso ao usuário.

## Estrutura

- `mobile/` — o app (Expo SDK 58, TypeScript, expo-router)
  - `src/app/` — telas (uma por rota)
  - `src/lib/` — domínio puro e testável: motor de recomendação, geometria facial, cabeça/cortes 3D, validação de pose, consentimento, looks, scan
  - `src/components/` — visor da câmera (nativo + web), cena 3D compartilhada, slider de latão, blindagem GL
- `docs/ESPECIFICACAO.md` — engenharia de software completa (RFs, RNFs, diagramas, riscos)
- `.github/workflows/ci-cd.yml` — validações em PR (com relatório de testes e cobertura comentado) e APK automático na release por tag
- `.impeccable/` — contratos de design (PRODUCT.md e DESIGN.md na raiz)

## Rodar

```bash
cd mobile
npm ci
npm run typecheck
npm test            # suíte node:test (domínio puro)
npx expo start      # web/preview (câmera e ML Kit são simulados fora do aparelho)
```

No aparelho (câmera e ML Kit reais exigem development build):

```bash
npx expo run:android   # com Android SDK local
# ou EAS: npx eas-cli build --profile development --platform android
```

## Release

Tag `vX.Y.Z` na main → o CI valida, compila o APK (arm64 + arm32) e anexa na GitHub Release. Instalável direto no Android (assinatura de debug nesta fase).

## Convenções

- Domínio em `src/lib` é puro e coberto por testes (`npm test`); regra de negócio nova entra com teste.
- Regras de recomendação são versionadas (`VERSAO_REGRAS`) — mudou regra, sobe a versão.
- Latão é a única cor de estado vivo da interface; ver DESIGN.md antes de mexer em tela.
