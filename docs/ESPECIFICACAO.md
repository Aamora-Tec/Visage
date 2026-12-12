# Visage - Especificação de Engenharia de Software

Versão 0.2, 10/12/2026. Documento vivo. Diagramas em Mermaid (renderizam no GitHub, GitLab e VS Code com a extensão Markdown Preview Mermaid).

---

## 1. Visão do produto

### 1.1 Ideia refinada

O usuário fotografa o próprio rosto e a cabeça seguindo um guia na tela. O app:

1. Valida a qualidade das fotos em tempo real (luz, foco, ângulo, cabelo preso ou não).
2. Reconstrói um modelo 3D aproximado da cabeça e do rosto.
3. Analisa o formato do rosto, o formato do crânio, a linha do cabelo, o tipo de fio (liso, ondulado, cacheado, crespo), a densidade e áreas de rarefação.
4. Recomenda cortes ranqueados, cada um com justificativa ("rosto quadrado: o topo com volume alonga a silhueta").
5. Mostra o corte aplicado na cabeça 3D, que o usuário gira, e permite editar parâmetros ao vivo (comprimento do topo, altura do degradê, laterais, franja, cor).
6. Gera uma ficha para levar ao barbeiro (fotos de referência, medidas em guia/pente, passo a passo).

### 1.2 Pontos que refinei na sua ideia

- "Scanear e gerar 3D" é a parte mais difícil e mais arriscada. O cabelo é o pior caso de reconstrução 3D (fino, translúcido, oclusão). A decisão arquitetural central é: não reconstruir o cabelo real em 3D no MVP. Reconstruímos uma cabeça-base (rosto mais crânio) e aplicamos cortes de uma biblioteca de assets 3D de cabelo ajustados à cabeça. O cabelo real é só analisado (tipo, densidade, linha) em 2D.
- A recomendação deve ser explicável e baseada em regras de visagismo mais dados de preferência, não uma caixa-preta.
- O fator de realismo do preview decide a retenção. Prever expectativa: o preview é uma simulação, não promessa de resultado (cabelo cacheado encolhe, fio fino não segura volume).
- Diferenciais possíveis: ficha para o barbeiro, comparação antes e depois, histórico de cortes, modo barbeiro (B2B) com cliente e agenda.
- Dado biométrico é dado pessoal sensível na LGPD. Isso vira requisito de arquitetura (seção 5), não detalhe jurídico no fim.

### 1.3 Público e atores

- Usuário final (consumidor). Quer escolher um corte com segurança.
- Barbeiro ou cabeleireiro (fase 2, B2B). Usa o app com clientes.
- Administrador de conteúdo. Cura o catálogo de cortes e regras.
- Sistema de IA (ator secundário). Pipeline de visão e recomendação.

### 1.4 Escopo por fase

- MVP (fase 1): captura guiada, análise de rosto e cabelo, recomendação ranqueada, preview 3D com cabeça-base ajustada e 15 a 25 cortes, edição de 4 parâmetros, ficha do barbeiro, conta e histórico.
- Fase 2: cor de cabelo, barba, modo barbeiro, compartilhamento social, favoritos e lista de desejos.
- Fase 3: cabelo real em 3D (Gaussian Splatting ou strands), simulação física (movimento), recomendação personalizada por feedback, marketplace de barbeiros.
- Fora de escopo: prever resultado de química (progressiva, coloração real), diagnóstico médico de calvície, venda de produtos.

---

## 2. Requisitos funcionais

Prioridade MoSCoW: M (deve), S (deveria), C (poderia), W (não agora).

### Conta e consentimento
- RF01 (M). Cadastro e login por e-mail, Google e Apple.
- RF02 (M). Tela de consentimento específico e destacado para tratamento de dados biométricos, com opção de recusar e de revogar depois.
- RF03 (M). Perfil com preferências: gênero de apresentação do cabelo, comprimento desejado, nível de manutenção, estilo (clássico, moderno, esportivo), profissão e ocasião.

### Captura
- RF04 (M). Captura guiada com sequência de poses: frontal, 45 graus esquerda e direita, perfil esquerdo e direito, topo, nuca. Pode ser por foto ou por vídeo curto de volta na cabeça.
- RF05 (M). Validação em tempo real: detecta rosto, ângulo correto (yaw, pitch, roll), luz, desfoque, óculos, boné, cabelo cobrindo a testa, e instrui o usuário.
- RF06 (M). Captura automática quando a pose está correta, com feedback sonoro e visual.
- RF07 (S). Permitir importar fotos da galeria, com validação de qualidade.
- RF08 (S). Instruir a captura de uma referência de escala (por exemplo cartão ou distância fixa) para medidas absolutas. Sem referência, medidas são relativas.

### Análise
- RF09 (M). Detectar landmarks faciais (478 pontos) e calcular proporções (largura da testa, maçãs, mandíbula, comprimento do rosto).
- RF10 (M). Classificar formato do rosto (oval, redondo, quadrado, retangular, coração, diamante, triangular) com score de confiança.
- RF11 (M). Segmentar o cabelo e classificar tipo de fio (1A a 4C ou liso, ondulado, cacheado, crespo), densidade e linha do cabelo (entradas, risco de rarefação visível).
- RF12 (M). Estimar formato do crânio (dolicocéfalo, braquicéfalo, assimetrias, achatamentos) a partir dos ângulos laterais.
- RF13 (S). Estimar tom de pele e cor de cabelo atual para sugestão de cor.
- RF14 (M). Exibir um relatório de análise legível, com possibilidade de o usuário corrigir (ex. "meu cabelo é cacheado, não ondulado").

### Modelo 3D
- RF15 (M). Gerar cabeça 3D (malha) a partir das fotos, em até 60 segundos no MVP.
- RF16 (M). Visualizar o modelo 3D com rotação, zoom e pan por gestos, em 30 fps ou mais.
- RF17 (S). Mostrar mapa de proporções sobre o modelo (linhas de guia: terços do rosto, linha da mandíbula).
- RF18 (S). Permitir reprocessar com novas fotos sem perder o histórico.

### Recomendação
- RF19 (M). Gerar lista ranqueada dos N melhores cortes, cada um com score, motivos e nível de manutenção.
- RF20 (M). Filtrar e reordenar por preferências (comprimento, manutenção, estilo).
- RF21 (M). Informar compatibilidade com o tipo de fio e alertas (ex. "degradê baixo em cabelo crespo exige retoque semanal").
- RF22 (S). Receber feedback ("gostei", "não gostei", "já usei") para melhorar o ranking.

### Edição e simulação
- RF23 (M). Aplicar o corte escolhido sobre a cabeça 3D.
- RF24 (M). Editar parâmetros em tempo real: comprimento do topo, altura e tipo de degradê, comprimento das laterais, franja e direção do penteado.
- RF25 (S). Trocar cor do cabelo com paleta e controle de tom.
- RF26 (S). Comparar antes e depois lado a lado e comparar até 3 cortes.
- RF27 (C). Barba e bigode como camada separada.
- RF28 (M). Desfazer e refazer das edições.

### Saída e histórico
- RF29 (M). Salvar looks no perfil (nome, parâmetros, thumbnail).
- RF30 (M). Gerar ficha do barbeiro em PDF e imagem (vistas frontal, lateral e traseira, medidas, passo a passo em linguagem de barbearia).
- RF31 (S). Compartilhar imagem do preview (sem expor o modelo 3D bruto).
- RF32 (M). Excluir fotos, modelo 3D e conta a qualquer momento, com remoção efetiva em até 30 dias (idealmente imediata).

### Administração
- RF33 (M). CRUD de cortes no catálogo (metadados, tags de compatibilidade, asset 3D, imagens de referência).
- RF34 (S). Editor de regras de recomendação com versionamento.
- RF35 (S). Painel de métricas (conversão de captura, tempo de geração, cortes mais escolhidos).

### Fase 2 (B2B)
- RF36 (S). Conta de barbeiro com carteira de clientes e compartilhamento do look pelo cliente.
- RF37 (C). Agendamento no estabelecimento.

---

## 3. Regras de negócio

- RN01. Nenhuma foto sai do aparelho sem consentimento biométrico registrado (data, versão do termo, finalidade).
- RN02. Menores de 18 anos: exigir consentimento de responsável ou bloquear no MVP (decisão jurídica pendente).
- RN03. Todo score de recomendação mostra pelo menos duas razões legíveis.
- RN04. Corte incompatível com o fio (ex. cabelo crespo curto com "franja de fio liso") não aparece na lista, ou aparece rotulado como "exige alisamento".
- RN05. Preview sempre traz o aviso "simulação, o resultado real depende do cabelo e do profissional".
- RN06. O modelo 3D e as fotos originais pertencem ao usuário e não são usados para treinar modelos sem consentimento separado e opcional.
- RN07. Regras de visagismo são versionadas. Uma recomendação guarda a versão que a gerou, para auditoria.

---

## 4. Requisitos não funcionais

Cada um com meta mensurável.

### Desempenho
- RNF01. Feedback da validação de captura: no máximo 100 ms por frame (processamento no aparelho).
- RNF02. Geração da cabeça 3D: p50 de 25 s e p95 de 60 s, incluindo upload e fila.
- RNF03. Recomendação: no máximo 2 s após a análise.
- RNF04. Visualização 3D: 30 fps ou mais em aparelho médio (Snapdragon 700 ou Apple A13 ou superior), 60 fps em aparelhos topo.
- RNF05. Troca de parâmetro de corte atualiza a tela em até 100 ms.
- RNF06. Tempo de abertura do app (frio) abaixo de 3 s.

### Qualidade do resultado
- RNF07. Erro de landmarks e proporções: NME abaixo de 4 por cento no conjunto de validação.
- RNF08. Acurácia da classificação de formato de rosto: 80 por cento ou mais contra rótulo de 3 avaliadores humanos (concordância reportada).
- RNF09. Satisfação do preview: 70 por cento dos testadores avaliam o preview como "parecido comigo" (nota 4 ou 5 em 5).
- RNF10. Mesma pessoa, mesmas fotos: resultado determinístico (mesma classificação, mesma malha dentro de tolerância).

### Segurança e privacidade
- RNF11. Dados em trânsito com TLS 1.3. Dados em repouso com AES-256, chaves em KMS.
- RNF12. Processamento no aparelho sempre que viável (detecção e validação). Só envia ao servidor o necessário: 2 fotos reduzidas para a classificação por IA (Worker visage-ia na Cloudflare, TASK-45) e, no futuro, para a reconstrução 3D. O Worker não grava as fotos; o resultado da classificação fica salvo no aparelho junto do scan.
- RNF13. Fotos brutas no servidor com retenção máxima de 24 horas após a geração do modelo, salvo se o usuário optar por guardar.
- RNF14. Conformidade com LGPD (art. 5 inciso II e art. 11, dado biométrico). Relatório de impacto (RIPD), encarregado (DPO) indicado, registro de consentimento, direitos de acesso, correção e exclusão.
- RNF15. Autenticação com OAuth 2.1 mais refresh token rotativo. Autorização por escopo, isolamento por usuário em todas as consultas.
- RNF16. URLs de assets privados assinadas e com expiração curta.
- RNF17. Sem dado biométrico em logs. Mascaramento obrigatório.

### Disponibilidade e escalabilidade
- RNF18. API com 99,5 por cento de disponibilidade mensal no MVP.
- RNF19. Pipeline de IA assíncrono (fila), escala horizontal de workers, tolerância a falha com reprocesso automático.
- RNF20. Capacidade inicial: 1.000 usuários ativos por dia, 5.000 gerações 3D por dia, com autoscaling até 10 vezes.

### Usabilidade e acessibilidade
- RNF21. Primeira captura concluída em até 3 minutos por 80 por cento dos usuários novos, sem ajuda.
- RNF22. WCAG 2.2 AA nas telas de interface (contraste, leitor de tela, alvos de toque de 44 pontos). Captura com alternativa por voz.
- RNF23. Idiomas: português do Brasil no MVP, i18n pronta para inglês e espanhol.
- RNF24. Tom de pele e tipos de cabelo diversos: o conjunto de validação precisa ter representação balanceada (escala Fitzpatrick de I a VI e tipos 1 a 4C). Meta: diferença de acurácia entre grupos menor que 5 pontos percentuais.

### Compatibilidade e portabilidade
- RNF25. MVP como app mobile nas lojas: iOS 16 ou superior e Android 10 (API 29) ou superior, cobrindo 90 por cento ou mais da base ativa alvo.
- RNF26. Funcionar com câmera frontal e traseira, resoluções de 720p a 4K.
- RNF27. Modo offline parcial: ver looks salvos e fichas sem rede.

### Manutenibilidade e observabilidade
- RNF28. Cobertura de testes de 80 por cento ou mais no domínio, testes de contrato na API.
- RNF29. Logs estruturados, métricas (RED) e tracing distribuído. Alerta em p95 acima da meta.
- RNF30. Infra como código. Deploy por pipeline com rollback automático.
- RNF31. Modelos de IA versionados e reproduzíveis (registro de modelo, dados e métricas).

### Custo
- RNF32. Custo de infraestrutura por geração 3D abaixo de US$ 0,05 no MVP (GPU serverless com cold start controlado).

---

## 5. Atores e casos de uso

### 5.1 Diagrama de casos de uso (visão geral)

```mermaid
flowchart LR
  U([Usuário final])
  B([Barbeiro])
  A([Administrador])
  IA([Sistema de IA])

  subgraph HairScan
    UC1(Cadastrar e consentir)
    UC2(Capturar fotos guiadas)
    UC3(Analisar rosto e cabelo)
    UC4(Gerar cabeça 3D)
    UC5(Ver recomendações)
    UC6(Aplicar e editar corte)
    UC7(Comparar cortes)
    UC8(Salvar look)
    UC9(Gerar ficha do barbeiro)
    UC10(Excluir meus dados)
    UC11(Gerir catálogo de cortes)
    UC12(Gerir regras de recomendação)
    UC13(Atender cliente no modo barbeiro)
  end

  U --- UC1
  U --- UC2
  U --- UC5
  U --- UC6
  U --- UC7
  U --- UC8
  U --- UC9
  U --- UC10
  UC2 -. inclui .-> UC3
  UC3 -. inclui .-> UC4
  UC5 -. estende .-> UC6
  UC6 -. estende .-> UC7
  UC3 --- IA
  UC4 --- IA
  UC5 --- IA
  A --- UC11
  A --- UC12
  B --- UC13
  UC13 -. usa .-> UC9
```

### 5.2 Casos de uso principais (descrição)

UC02 Capturar fotos guiadas
- Ator: usuário final. Pré-condição: consentimento aceito e permissão de câmera.
- Fluxo principal: o app mostra a pose da vez, valida em tempo real, captura automática, avança até completar todas as poses, mostra revisão com miniaturas.
- Fluxos alternativos: A1) luz ruim, o app pede para mudar de local. A2) cabelo cobrindo a testa, pede para afastar. A3) usuário refaz uma pose isolada. A4) usuário importa da galeria (RF07).
- Pós-condição: conjunto de imagens válidas enviado para análise.

UC04 Gerar cabeça 3D
- Fluxo principal: o app envia imagens, o backend enfileira o job, o worker de GPU ajusta o modelo 3D, valida a malha, devolve o resultado e notifica o app.
- Alternativo: falha de qualidade da malha, o sistema pede novas fotos específicas ("falta o perfil direito") em vez de erro genérico.
- Exceção: timeout acima de 120 s, job reagendado uma vez, depois mensagem ao usuário com opção de tentar de novo.

UC06 Aplicar e editar corte
- Fluxo principal: usuário escolhe um corte na lista, o app carrega o asset, ajusta à malha da cabeça (fitting), usuário altera sliders, vê o resultado em tempo real, salva.
- Regra: RN04 e RN05 aplicam-se.

UC10 Excluir meus dados
- Fluxo principal: usuário confirma, o sistema apaga fotos, malhas, análises e perfil, registra o evento de exclusão (sem conteúdo) e envia confirmação por e-mail.

---

## 6. Arquitetura

### 6.1 Decisão de arquitetura

Monólito modular na API (domínio separado por módulos) mais um serviço de IA separado, porque os dois têm runtime, escalabilidade e custo muito diferentes (CPU leve versus GPU intermitente). Microsserviços completos seriam over-engineering no MVP.

Processamento dividido por onde roda:
- No aparelho (app mobile): detecção facial, landmarks, validação de captura, segmentação de cabelo leve, renderização 3D. Latência baixa e privacidade.
- No servidor (GPU): reconstrução 3D da cabeça (ajuste de modelo paramétrico), análise pesada de fio e crânio, geração de assets.
- API de domínio: usuários, consentimento, catálogo, regras, recomendação, looks, ficha.

### 6.2 Visão de contêineres

```mermaid
flowchart TB
  subgraph Cliente
    PWA[App mobile React Native com câmera, MediaPipe nativo e Three.js]
  end

  subgraph Backend
    GW[API Gateway e Auth]
    API[API de domínio .NET 10]
    REC[Motor de recomendação]
    Q[(Fila de jobs)]
    DB[(PostgreSQL)]
    CACHE[(Redis)]
    OBJ[(Armazenamento de objetos S3)]
  end

  subgraph IA
    W[Worker GPU Python com PyTorch]
    REG[(Registro de modelos)]
  end

  PWA --> GW
  GW --> API
  API --> DB
  API --> CACHE
  API --> REC
  API --> OBJ
  API --> Q
  Q --> W
  W --> OBJ
  W --> REG
  W --> API
  PWA -- URL assinada --> OBJ
```

### 6.3 Pipeline de IA

```mermaid
flowchart LR
  F[Fotos multi-ângulo] --> V[Validação de qualidade]
  V --> L[Landmarks 478 pontos]
  V --> S[Segmentação de cabelo e pele]
  L --> P[Ajuste do modelo paramétrico de cabeça FLAME]
  S --> P
  P --> M[Malha da cabeça mais textura]
  L --> R1[Proporções e formato do rosto]
  S --> R2[Tipo de fio, densidade, linha do cabelo]
  M --> R3[Formato do crânio]
  R1 --> E[Motor de recomendação]
  R2 --> E
  R3 --> E
  E --> K[Cortes ranqueados com motivos]
  K --> A[Fitting do asset de cabelo na malha]
  A --> X[Render 3D com parâmetros editáveis]
```

### 6.4 Sequência: do scan ao preview

```mermaid
sequenceDiagram
  actor U as Usuário
  participant App as App mobile
  participant API as API .NET
  participant Q as Fila
  participant W as Worker GPU
  participant S as Storage

  U->>App: Inicia captura
  App->>App: Valida poses no aparelho
  App->>API: Solicita upload (job)
  API-->>App: URLs assinadas e jobId
  App->>S: Envia imagens
  App->>API: Confirma upload
  API->>Q: Enfileira reconstrução
  Q->>W: Entrega job
  W->>S: Lê imagens
  W->>W: Ajusta cabeça 3D e analisa
  W->>S: Grava malha e relatório
  W->>API: Webhook de conclusão
  API->>API: Executa recomendação
  API-->>App: Notifica (SSE ou push)
  App->>S: Baixa malha e assets
  App-->>U: Mostra cabeça 3D e recomendações
  U->>App: Escolhe corte e edita
  App->>API: Salva look
```

### 6.5 Estados do scan

```mermaid
stateDiagram-v2
  [*] --> Criado
  Criado --> Capturando
  Capturando --> Enviando: poses completas
  Enviando --> Enfileirado
  Enfileirado --> Processando
  Processando --> Concluido: malha válida
  Processando --> RequerNovasFotos: qualidade insuficiente
  RequerNovasFotos --> Capturando
  Processando --> Falhou: erro ou timeout
  Falhou --> Enfileirado: tentar de novo
  Concluido --> Excluido: usuário apaga
  Falhou --> Excluido
  Excluido --> [*]
```

### 6.6 Modelo de domínio

```mermaid
classDiagram
  class Usuario {
    +Guid id
    +string email
    +PerfilPreferencias preferencias
  }
  class Consentimento {
    +Guid id
    +string versaoTermo
    +DateTime aceitoEm
    +DateTime revogadoEm
    +string finalidade
  }
  class Scan {
    +Guid id
    +StatusScan status
    +DateTime criadoEm
    +DateTime expiraEm
  }
  class Foto {
    +Guid id
    +Pose pose
    +string chaveObjeto
    +float qualidade
  }
  class ModeloCabeca3D {
    +Guid id
    +string chaveMalha
    +string versaoModelo
  }
  class AnaliseFacial {
    +FormatoRosto formato
    +float confianca
    +TipoFio tipoFio
    +Densidade densidade
    +FormatoCranio cranio
  }
  class Corte {
    +Guid id
    +string nome
    +string[] tags
    +string chaveAsset3D
    +Manutencao manutencao
  }
  class RegraRecomendacao {
    +Guid id
    +int versao
    +string expressao
  }
  class Recomendacao {
    +Guid id
    +float score
    +string[] motivos
    +int versaoRegras
  }
  class Look {
    +Guid id
    +string nome
    +json parametros
    +string miniatura
  }
  class FichaBarbeiro {
    +Guid id
    +string chavePdf
  }

  Usuario "1" --> "*" Consentimento
  Usuario "1" --> "*" Scan
  Scan "1" --> "*" Foto
  Scan "1" --> "0..1" ModeloCabeca3D
  Scan "1" --> "0..1" AnaliseFacial
  AnaliseFacial "1" --> "*" Recomendacao
  Recomendacao "*" --> "1" Corte
  Recomendacao "*" --> "1" RegraRecomendacao
  Usuario "1" --> "*" Look
  Look "*" --> "1" Corte
  Look "1" --> "0..1" FichaBarbeiro
```

### 6.7 Motor de recomendação

Em três camadas, de simples para sofisticada:

1. Regras de visagismo (MVP). Tabela de compatibilidade formato do rosto, tipo de fio, formato do crânio e linha do cabelo contra tags do corte. Gera score e motivos. Transparente e auditável (RN03, RN07).
2. Ranking por preferência. Pondera manutenção, comprimento e estilo do perfil.
3. Aprendizado (fase 3). Com feedback de milhares de usuários, treinar um ranker (gradient boosting, depois two-tower) mantendo as regras como restrição. Sem dados, não existe modelo melhor que as regras.

### 6.8 Fitting do cabelo no 3D

- Assets de cabelo em formato glTF (cartas de cabelo, "hair cards"), cada um com parâmetros expostos (comprimento, altura do degradê, volume) via blend shapes e máscaras de textura.
- Ajuste à cabeça por deformação baseada em landmarks do couro cabeludo (RBF ou skinning contra a malha FLAME).
- Degradê por shader: opacidade e comprimento em função da altura em relação à orelha e à nuca.
- Fase 3: cabelo em strands com simulação (Gaussian Splatting de fios, por exemplo).

---

## 7. Stack tecnológica recomendada

### 7.1 Recomendação

Cliente (MVP): app mobile nativo via React Native com Expo (TypeScript), publicado na App Store e no Google Play desde o início.
- Câmera: react-native-vision-camera, com frame processors (worklets) para validar pose, luz e foco frame a frame sem travar a UI.
- Visão no aparelho: MediaPipe nativo (Face Landmarker com 478 pontos e Image Segmenter de cabelo) exposto por módulo nativo ou plugin de frame processor; alternativa: modelos em TFLite/Core ML rodando no delegate de GPU ou Neural Engine.
- 3D: Three.js com react-three-fiber (suporte RN via expo-gl); se o fps em aparelho médio ficar abaixo da meta (RNF04), trocar o visualizador por uma view nativa com Filament (Google) ou SceneKit (iOS), encapsulada como componente RN — decisão no fim da fase 0.
- glTF com compressão Draco e KTX2.
- Estado: Zustand. Dados do servidor: TanStack Query. Formulários: React Hook Form e Zod.
- Build e distribuição: Expo EAS (build, submit e update OTA para JS).
- Testes: Jest (unidade), Maestro ou Detox (E2E em aparelho e emulador).

Observação: vision-camera e MediaPipe nativo exigem Expo com development builds (prebuild), não o Expo Go. Isso é o fluxo normal de projeto Expo sério, só muda o setup inicial.

API de domínio: .NET 10 Web API com DDD (alinhado aos seus templates).
- EF Core com PostgreSQL. Redis para cache e rate limit.
- Autenticação: ASP.NET Core Identity com OpenIddict, ou Keycloak se precisar de B2B.
- Fila: RabbitMQ no início (simples), com Outbox pattern para consistência.
- Testes: xUnit, Testcontainers.

Serviço de IA: Python 3.12, FastAPI e PyTorch.
- Reconstrução da cabeça: ajuste de modelo paramétrico FLAME com DECA, EMOCA ou MICA (rosto) e extensão de crânio com múltiplas vistas.
- Segmentação e tipo de fio: SegFormer ou BiSeNet fine-tuned, mais classificador próprio treinado.
- Execução em GPU serverless (Modal, RunPod ou Replicate) para pagar por uso. Fallback para GPU dedicada se o volume justificar.
- Export em ONNX para rodar parte no navegador via onnxruntime-web quando possível.

Infra: Docker, GitHub Actions, Cloudflare R2 ou S3 para objetos (URLs assinadas), VPS ou Kubernetes gerenciado para API, Grafana, Loki e Prometheus, Sentry.

### 7.2 Alternativas avaliadas

- Flutter. Desempenho de UI excelente, mas o ecossistema de 3D (nada equivalente a react-three-fiber) e de MediaPipe é mais fraco, e não reaproveita React e seus templates. Ficaria dependente de plugins nativos escritos à mão para câmera com ML e para o visualizador.
- Nativo puro (Swift + Kotlin). Melhor desempenho e acesso direto a ARKit/MediaPipe, mas duas bases de código dobram o custo de um produto que ainda vai validar hipótese. ARKit com TrueDepth (iPhones com Face ID) entra como "modo premium" na fase 2 por módulo nativo dentro do app RN: o mapa de profundidade real melhora muito o ajuste do rosto.
- PWA. Mais barata de distribuir, mas descartada por decisão de produto: experiência de câmera e ML no navegador (sobretudo no iOS/Safari) é inferior, sem acesso a Neural Engine, push limitado e sem presença nas lojas.
- Unity ou Unreal (como view embutida no app). Render melhor para cabelo, peso e fricção altos. Só se a fase 3 exigir.
- Pipeline 100 por cento no cliente (sem GPU de servidor). Ótimo para privacidade e custo, e mais viável no mobile (TFLite/Core ML com aceleração) do que no navegador; ainda assim o ajuste 3D de cabeça com crânio continua pesado para aparelho médio. Manter como meta para reduzir custo ao longo do tempo.

### 7.3 Decisão de preview realista: 2D generativo como atalho

Existe um caminho paralelo ao 3D: edição de cabelo por IA generativa em 2D (transferência de penteado com difusão ou GAN, por exemplo HairFastGAN e Stable-Hair). Entrega fotorrealismo rápido, mas não é rotacionável e é difícil de parametrizar com sliders.
Recomendação: MVP com 3D paramétrico (cumpre o seu requisito de editar e girar) e, em paralelo, um experimento 2D generativo como "visualização realista" opcional para comparar a satisfação do usuário. Decida com dados no fim da fase 1.

---

## 8. Dados de IA: onde está o maior risco

- Dados de treino para tipo de fio e crânio precisam de conjuntos diversos. Fontes públicas: CelebAMask-HQ, FFHQ, K-Hairstyle, CelebV-HQ (conferir licenças, várias são só pesquisa). Para produção, planeje coleta própria com consentimento e rotulagem.
- O modelo FLAME tem licença não comercial por padrão. Para uso comercial é necessário licenciar com o Max Planck, ou usar alternativa aberta (por exemplo modelos treinados em dados com licença livre). Item de bloqueio jurídico antes de lançar.
- Viés: tons de pele escuros e cabelos crespos são sub-representados em quase todos os datasets públicos. RNF24 existe por isso. Testar por subgrupo desde o primeiro protótipo.

---

## 9. Riscos

- R1 (alto). Reconstrução 3D com qualidade ruim em cabelo volumoso ou cacheado. Mitigação: cabeça-base mais assets, foto com cabelo preso opcional, rótulo de simulação.
- R2 (alto). Licença do FLAME e de datasets. Mitigação: validar no início, orçar licença ou alternativa.
- R3 (alto). LGPD e dado biométrico. Mitigação: privacidade por padrão, retenção curta, processamento no aparelho, RIPD e parecer jurídico antes do lançamento.
- R4 (médio). Viés de desempenho por tom de pele e tipo de cabelo. Mitigação: RNF24, auditoria de subgrupos.
- R5 (médio). Custo de GPU. Mitigação: serverless, fila, cache de resultados, mover etapas para o aparelho.
- R6 (médio). Expectativa do usuário versus resultado real. Mitigação: avisos, ficha do barbeiro, feedback pós-corte.
- R7 (médio). Desempenho do render em aparelhos fracos. Mitigação: níveis de detalhe, compressão de texturas, degradação graciosa.
- R8 (médio). Fragmentação Android (câmera, GPU, drivers) quebrando a captura ou o render em aparelhos específicos. Mitigação: matriz de aparelhos de referência (baixo, médio, topo), telemetria de fps e falha de captura por modelo, degradação graciosa.
- R9 (baixo). Revisão das lojas (Apple e Google) atrasando release ou exigindo ajustes na coleta de dado biométrico. Mitigação: preencher as declarações de privacidade das lojas desde o primeiro build, releases pequenos e frequentes, OTA do Expo para correções de JS.

---

## 10. Estratégia de testes e qualidade

- Unidade e domínio: regras de recomendação com testes tabulados (formato do rosto, fio, saída esperada).
- Contrato: OpenAPI como fonte de verdade, testes de contrato entre PWA e API e entre API e serviço de IA.
- IA: conjunto de validação congelado, métricas por subgrupo, regressão de modelo no CI (um modelo novo só entra se não piorar nenhum subgrupo mais que 1 ponto).
- Desempenho: k6 na API, benchmark de fps em 3 aparelhos de referência (baixo, médio, topo).
- E2E: Maestro ou Detox em emulador e aparelho real, com câmera simulada (vídeo injetado no emulador) para o fluxo de captura; smoke test em aparelho físico antes de cada release.
- Usabilidade: 10 usuários por rodada, tarefa "da captura ao corte escolhido".
- Segurança: SAST, dependências, teste de autorização por usuário, revisão do fluxo de exclusão.

---

## 11. Roadmap sugerido

- Fase 0 (2 a 3 semanas). Descoberta: parecer sobre licenças (FLAME e datasets), protótipo RN de captura (vision-camera + MediaPipe) medindo fps da validação em aparelho médio, benchmark do visualizador 3D (expo-gl versus Filament nativo) contra o RNF04, decisão 3D paramétrico versus 2D generativo em um teste com 10 pessoas.
- Fase 1 (8 a 10 semanas). MVP: conta e consentimento, captura guiada, análise, cabeça 3D, 15 cortes, recomendação por regras, edição de parâmetros, ficha do barbeiro, exclusão de dados.
- Fase 2 (6 a 8 semanas). Cor de cabelo, barba, modo iPhone com TrueDepth (módulo ARKit), modo barbeiro.
- Fase 3 (contínua). Cabelo real em 3D, ranker treinado com feedback, simulação física.

Marcos de decisão: fim da fase 0 (go ou no-go técnico), fim da fase 1 (retenção e satisfação do preview definem investir em 3D realista).

---

## 12. Backlog inicial (épicos)

- E1 Fundação: repositório, CI, templates, ambientes.
- E2 Conta, consentimento e LGPD.
- E3 Captura guiada e validação.
- E4 Análise facial e de cabelo.
- E5 Reconstrução 3D (serviço de IA).
- E6 Catálogo de cortes e assets 3D.
- E7 Motor de recomendação.
- E8 Visualizador e editor 3D.
- E9 Looks, comparação e ficha do barbeiro.
- E10 Administração e métricas.
- E11 Observabilidade e segurança.

---

## 13. Perguntas em aberto para você decidir

1. Plataforma alvo do MVP: decidido, app mobile (React Native com Expo) nas duas lojas desde o início. Sub-decisão pendente: lançar iOS e Android juntos ou um primeiro (beta fechado via TestFlight costuma ser o caminho mais rápido para feedback).
2. Público: só masculino (cortes e barba) ou todos os gêneros e tipos de cabelo desde o MVP? Impacta o catálogo e o volume de assets 3D.
3. Quem produz os assets 3D de cabelo: comprar bibliotecas, contratar artista 3D ou gerar por procedimento?
4. É produto próprio (B2C), ferramenta para barbearias (B2B) ou ambos?
5. Orçamento mensal de nuvem e GPU aceitável no MVP.
6. Nome e marca: decidido, Visage.
