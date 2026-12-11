---
version: 1
slug: "mobile-src-app-index-tsx"
primary_target: "mobile/src/app/index.tsx"
related_targets: ["mobile/src/app/captura.tsx","mobile/src/app/analise.tsx","mobile/src/app/recomendacoes.tsx"]
---

# Surface brief: app Visage (mobile/src/app — home, captura, análise, recomendações)

Escopo: as 4 telas do MVP do app React Native/Expo. Modo: Operate (o usuário cumpre a tarefa de escanear, entender e escolher). Estrutura e controles seguem M3/HIG; o mundo empresta tipo, paleta, densidade e um movimento-assinatura.

Audiência: consumidor jovem adulto escolhendo corte antes da barbearia, sozinho, em casa. Tarefa: scan → análise → escolha. Conteúdo real: poses de captura, perfil capilar com confiança %, cortes ranqueados com motivos. Constraints: RN03 (motivos visíveis), RN05 (aviso de simulação integrado), WCAG AA, alvos 44pt+/48dp+, dark mode de primeira classe.

Decisão registrada em rodada autônoma autorizada pelo usuário (10/12/2026): direção sorteada construída sem página de decisão; feed vertical registrado como alternativa competitiva (forte identificação de público; perde clareza de categoria).

## Direction contract

THESIS: A barbearia clássica como mundo material — couro verde, latão, esmalte, creme — vestindo um app de tarefa limpo. Recusa o arranjo-padrão da categoria: cards brancos neutros com um azul de sistema e scores em badge genérico.

OWN-WORLD: Chão verde-barbearia profundo (#143D2E família) em casca/headers; superfície creme-papel; tinta esmalte quase-preta; latão (#B98A3C família) é a ÚNICA cor de estado vivo — interação, seleção, progresso, score (raise: Saville). Display em caps condensadas voz-placa-esmaltada (Archivo família, via expo-google-fonts); corpo e controles na stack do sistema (SF/Roboto). Densidade calma de salão. Dark mode: verde-noite quase preto, creme vira marfim de baixa luz, latão mantém. Confiança % sempre como preenchimento parcial do mesmo chip — uma lei visual única (raise: labanotation). Títulos de seção grandes fazem o trabalho de navegação, chrome mínimo (raise: Metro).

STORY: O usuário entende em segundos: "me escaneia, me explica, me mostra o que fica bom em mim e por quê" — e confia no app com o próprio rosto (controle e privacidade visíveis).

FIRST VIEWPORT (home, phone): faixa superior verde profunda com VISAGE em caps-placa e subtítulo curto; centro: cartão-convite do scan com moldura dupla fio-de-latão e o botão primário "Novo scan" (latão, 48dp, largura total do cartão); abaixo, seção "Seus looks" com estado vazio honesto em uma linha. Ação primária no terço inferior, alcançável com o polegar.

Movimento-assinatura: resultados como PLACAS NUMERADAS DE BARBEARIA — cada corte recomendado é uma placa esmaltada com número e score em latão; o ranking distribui aparato: o 1º corte ganha prancheta completa (foto, motivos, tags), os seguintes placas progressivamente menores (raise: léxico). Nos controles deslizantes futuros, leitura numérica viva em mono (raise: specimen).

FORM: Mundo material da barbearia clássica — candidato 4 da lista fundamentada, atribuído pelo sorteio. seed:d451bd3d77e73eb2

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance.

## Pendências
- Fotos reais de cortes: não existem ainda; placeholders autorais rotulados como ilustrativos, nunca foto de pessoa real inventada.
- Alternativa registrada: feed vertical full-bleed para a tela de recomendações (fase 2, quando houver fotos/3D por corte).
