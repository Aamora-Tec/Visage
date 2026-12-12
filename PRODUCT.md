# Product

<!-- impeccable:product-schema 1 -->

> Registro escrito em modo autônomo autorizado pelo usuário (sessão de 10/12/2026); itens marcados [inferido] vêm da especificação (docs/ESPECIFICACAO.md) e do briefing, não de entrevista.

## Platform

adaptive

(React Native/Expo, um app só para iOS e Android; respeita affordances de cada OS — safe areas, gesto de voltar — com uma linguagem visual própria da marca.)

## Stack

Delegada pelo usuário: React Native + Expo SDK 58, TypeScript, expo-router. Já implementada em `mobile/`.

## Users

Primário: consumidor de qualquer gênero (decisão do usuário em 11/12/2026: o app é multi-gênero; cortes não têm gênero no Visage — a preferência útil do perfil é o comprimento desejado) que quer escolher um corte de cabelo com segurança antes de ir ao salão ou à barbearia. Situação de uso: sozinho, em casa, com o celular na mão, frequentemente antes de agendar o corte. Secundário (fase 2): barbeiro atendendo cliente no salão.

## Product Purpose

O usuário fotografa o rosto e a cabeça seguindo um guia; o app analisa formato de rosto, tipo de fio, densidade e formato de crânio, e recomenda cortes ranqueados com justificativa, com preview 3D editável e uma ficha para levar ao barbeiro. Sucesso: o usuário sai do corte satisfeito porque escolheu com informação — métrica da especificação: 70% avaliam o preview como "parecido comigo".

## Positioning

Recomendação explicável baseada em visagismo (RN03: todo score traz motivos legíveis) + preview 3D editável por parâmetros, em vez de filtro 2D estático. A ficha do barbeiro traduz a escolha para a linguagem de barbearia — a ponte app→cadeira é o diferencial.

## Operating Context

- Captura guiada com câmera frontal, 5+ poses, validação em tempo real no aparelho.
- Processamento pesado no servidor (classificação de rosto e cabelo por IA hoje, reconstrução 3D depois); validação de captura no aparelho (privacidade e latência).
- Gestão do projeto: Nexus (workspace Visage) espelhado em issues no GitHub (Aamora-Tec/Visage).

## Capabilities and Constraints

- MVP: captura, análise, recomendação por regras, preview 3D com cabeça-base + assets de corte, edição por sliders, ficha do barbeiro. Cabelo real em 3D fica para a fase 3.
- Dado biométrico sob LGPD: consentimento específico, retenção curta, exclusão efetiva. O design precisa comunicar confiança e controle sobre as fotos.
- RN05: todo preview carrega o aviso de simulação — obrigação de produto, o design o integra sem escondê-lo.
- Metas de desempenho que limitam o design: 30 fps no 3D em aparelho médio, resposta de slider em 100 ms, validação de captura em 100 ms/frame.
- Decisões abertas [registradas, não inventar]: origem dos assets/fotos do catálogo real; iOS e Android juntos ou beta Android primeiro. (Gênero: decidido — multi-gênero, cortes sem rótulo de gênero, preferência por comprimento.)

## Brand Commitments

Nome: Visage (decidido). Produto da Aamora (Aamora-Tec). Sem logo, paleta ou tipografia definidos ainda [a definir no trabalho visual]. Idioma do MVP: português do Brasil.

## Evidence on Hand

- Especificação completa de engenharia: docs/ESPECIFICACAO.md (RFs, RNFs, regras de negócio, riscos).
- Nenhuma foto real de usuário, depoimento ou métrica de mercado — não fabricar.
- Telas atuais em mobile/src/app (scaffold funcional com conteúdo de contrato: análise e recomendações com dados fixos até TASK-14/15).

## Product Principles

1. Confiança antes de conversão: o app pede o rosto do usuário; cada tela que toca foto ou dado biométrico explicita o que acontece e quem controla.
2. Explicável, nunca oracular: recomendação sempre com motivos legíveis; confiança (%) visível e corrigível pelo usuário.
3. Expectativa honesta: é simulação, não promessa — o aviso é parte do produto, não letra miúda.
4. O resultado vive na cadeira do barbeiro: tudo converge para a ficha que o profissional entende.
5. Rápido no aparelho médio: fluidez percebida vale mais que efeito visual caro.

## Accessibility & Inclusion

- WCAG 2.2 AA nas telas (RNF22): contraste, alvos de 44 pt, leitor de tela.
- RNF24: o produto precisa funcionar igualmente bem para todos os tons de pele (Fitzpatrick I-VI) e tipos de cabelo (1-4C) — vale também para a representação visual: imagens e ilustrações do app não podem assumir um único fenótipo.
