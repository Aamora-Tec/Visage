# visage-ia

Cloudflare Worker que classifica as fotos do scan do Visage (formato do rosto, tipo de fio, densidade, linha do cabelo, comprimento atual) com um modelo de visão do Workers AI, no plano grátis. TASK-45.

- URL: https://visage-ia.visage-ia.workers.dev (`GET /health`, `POST /v1/analise` com header `x-visage-chave`)
- Modelo: `@cf/mistralai/mistral-small-3.1-24b-instruct`, saída JSON por schema. Trocável pela var `MODELO` no `wrangler.toml`.
- Custo: zero. A conta está no plano Free, sem cartão: a cota é de 10 mil neurônios por dia, e cada análise com 2 fotos gasta ~123 (cerca de 80 scans por dia). Passou disso, o Worker responde 503 e o app cai na escolha manual.
- Limite por IP: 6 análises por minuto (binding `LIMITE`).
- Segredo: `VISAGE_APP_KEY` (no Worker por `wrangler secret put` e no repositório como secret do GitHub, que entra no APK como `EXPO_PUBLIC_VISAGE_APP_KEY`).
- Privacidade: as fotos ficam só na memória do pedido; o log guarda contagem, tempo e uso de tokens.

## Teste dos modelos (12/12/2026)

Duas fotos de domínio público: uma com cabelo médio ondulado, outra com cabelo curto crespo. Só a frontal, salvo indicação.

- `mistral-small-3.1-24b-instruct`: leu ondulado e cacheado (o mais perto de crespo); ~4 s; ~71 neurônios por foto, ~123 com duas fotos. Aceita várias fotos e `response_format` json_schema. Escolhido.
- `llama-4-scout-17b-16e-instruct`: chamou o crespo de liso; ~65 neurônios.
- `llama-3.2-11b-vision-instruct`: resposta cortada na segunda foto; exige aceitar a licença da Meta.
- `gemma-3-12b-it`: conta sem acesso.
- `gemma-4-26b-a4b-it`: gastou os 400 tokens raciocinando e não devolveu resposta.

## Publicar

```bash
set -a; . ~/.aamora/visage-cloudflare.env; set +a   # CLOUDFLARE_ACCOUNT_ID e CLOUDFLARE_API_TOKEN
npx wrangler@4 deploy
```
