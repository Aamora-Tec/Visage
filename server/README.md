# visage-api

Classifica as fotos do scan do Visage (formato do rosto, tipo de fio, densidade, linha do cabelo, comprimento atual) com o Claude (`claude-haiku-5-5` por padrão, trocável por `MODELO_IA`; saída JSON por schema). TASK-45.

- URL: https://visage-api.aamora.com.br (`GET /health`, `POST /v1/analise`)
- VPS: `/opt/visage-api`, porta 127.0.0.1:5109, sub-rede 172.30.8.0/24, 128 MB. Sem banco e sem volume: as fotos ficam só na memória do pedido.
- Segredos (GitHub Actions do repo): `ANTHROPIC_API_KEY` e `VISAGE_APP_KEY`. A mesma `VISAGE_APP_KEY` entra no APK como `EXPO_PUBLIC_VISAGE_APP_KEY`.
- Limites: 20 análises por hora por IP e 500 por dia no total (`LIMITE_POR_IP_HORA`, `LIMITE_POR_DIA` no `deploy/vps/docker-compose.yml`).
- Custo: cada análise é uma chamada à API. Com o Haiku 5.5, menos de R$ 0,01 por scan; com o Opus 5.5, uns R$ 0,25. O log de cada análise traz os tokens de entrada e saída.

Deploy: tag `api-vX.Y.Z` (workflow `visage-api.yml`). As tags `vX.Y.Z` são do APK e não sobem o serviço.

```bash
ssh vps 'app-deploy visage-api status'       # versão no ar e imagens guardadas
ssh vps 'app-deploy visage-api up 1.0.0'     # rollback para uma imagem guardada
ssh vps 'cd /opt/visage-api && APP_VERSION=$(cat .version) docker compose logs --tail 100'
```

Mudou `deploy/vps/` (compose, deploy.conf, nginx)? Rode de novo o `preparar_app.sh` da skill deploy-vps a partir desta pasta.
