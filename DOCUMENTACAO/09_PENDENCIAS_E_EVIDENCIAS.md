# Pendências e evidências

Auditoria de **11/11/2026**, horário de referência America/Sao_Paulo. Branch `master`. HEAD `2a13bc3c30fb1a517fc5d362633cbdf1b4391d12`. O objeto auditado é a árvore de trabalho, que contém implementação posterior ao HEAD.

## Estado Git anterior à entrega

O primeiro `git status --short` identificou 41 caminhos rastreados modificados e 22 entradas não rastreadas (o Git agrupa diretórios). Entre os rastreados estão `AGENTS.md`, `CONTEXTO_RETICULA71.md`, schema Prisma, server e rotas auth/data, além de `index.html`, App, main, vite.config, telas e utilitários do frontend. As entradas não rastreadas incluíam:

- `Iniciar Reticula 71.cmd`, `Parar Reticula 71.ps1`, `LEIA-ME_RETICULA71.md` e `scripts/`.
- `reticula71-backend/src/routes/creative.ts`, `reticula71-backend/scripts/` e as duas pastas de migrations de outubro.
- Logos e símbolos Retícula em PNG e SVG, componentes AppBar, Brand, CreativeHub, SectionHeading e SignupFrame, e cinco arquivos `reticula*.css`.

Os estados pré-existentes integram a evidência atual. O hash identifica a base Git, não uma versão imutável dos arquivos locais.

## Matriz de evidências

Caminhos de backend abaixo são relativos a `reticula71-backend/`, e os de frontend, a `reticula71-frontend/`.

| Funcionalidade | Status | Arquivo/evidência | Observação |
| --- | --- | --- | --- |
| Cadastro e login | Integrado | Backend `src/routes/auth.ts`; frontend `src/components/Register.tsx` e `src/App.tsx` | Fluxo ativo por email |
| Avatar no cadastro | Interface parcial | Frontend `Register.tsx` e `App.tsx`, handler handleRegister; backend `auth.ts` | Formulário coleta avatar e outros dados de perfil, mas o payload enviado no cadastro não os inclui. Use editor após login |
| OAuth | Ausente no fluxo ativo | Frontend `SignupMethod.tsx`, `RegisterProfile.tsx`; backend `auth.ts` | Handler aceita somente provider email; enums e UI residual não são integração real |
| Perfil, busca, seguir | Integrados | `src/routes/data.ts`, frontend `Profile.tsx`, `Search.tsx` | Listagens públicas de perfis individuais e seguidores na API |
| Pulso, Histórias, posts e obras | Integrados | Frontend `Home.tsx`, `Stories.tsx`, `PublishNew.tsx`; backend `data.ts` | Feeds usam dados reais. Constantes mockUserWorks/mockPages/mockComments permanecem declaradas sem consumo no caminho encontrado |
| Capítulos e leitor | Integrados para imagens | Frontend `Reader.tsx`, `PublishNew.tsx`; backend `data.ts` | Primeiro capítulo aceita PDF no input/handler, mas leitor usa img. Problema de compatibilidade provável por inspeção |
| Visualização única | Implementada, risco de privacidade | `src/routes/data.ts`, POST /works/:id/views | Consulta qualquer obra por ID e retorna DTO com capítulos, sem checagem de rascunho de outro autor. A listagem normal filtra; rota alternativa pode contornar esse controle com ID conhecido |
| Curtidas, comentários, salvos | Integrados, cobertura parcial de legados | `src/routes/data.ts`, utilitários e `CommentsModal.tsx` | PUT direto de likes do comentário contorna unicidade por conta e validação do alvo; contagem pública não checa visibilidade |
| Projetos e obra vinculada | Integrados | `src/routes/creative.ts`, `src/components/CreativeHub.tsx` | Vínculo valida autoria da obra, porém aceita rascunho do titular. Texto e seletor sugerem obra publicada |
| Equipe, chamados e candidaturas | Integrados | `src/routes/creative.ts`, schema e `CreativeHub.tsx` | Equipe pode listar o mesmo colaborador por chamados distintos. Filtro “Meus / participando” de projetos aplica só proprietário; Colab considera manifestações próprias |
| Decisão de candidatura | Integrada com divergência UI/API | `src/routes/creative.ts`, PUT /interests/:id e `CreativeHub.tsx` | UI permite decidir pendentes. Handler não exige situação pendente e pode emitir aviso a cada alteração |
| DMs | Integradas via HTTP | `src/components/ChatWindow.tsx`, `src/utils/messagesManager.ts`, `src/routes/data.ts` | Histórico de 4 s diverge da cópia atual. Carrega na abertura/troca de interlocutor e depois de envio. Contador não lido fixo em 0 |
| Conversas alternativas | Encoberta/legada | `src/routes/data.ts` | GET /messages/conversations está após /messages/:other_user_id; app usa GET /messages |
| Notificações | Parcial | `src/components/Notifications.tsx`, `creative.ts`, `data.ts` | Colab e DM persistem avisos. Sem categorias sociais completas, push ou deeplink preciso |
| Radar e mapa | Integrados | `src/components/Explore.tsx`, `MapComponent.tsx`, `PublishNew.tsx`, `src/utils/geocoding.ts`, `data.ts` | Rede externa para mapa/geocodificação. Itens sem coordenadas podem ficar sem pin. Datas SQL DATE exibidas em hora local merecem reteste de dia no fuso de Salvador |
| Presença e candidatura externa | Mock legado / ausente | `EventOpportunityModal.tsx` e `Explore.tsx` | Modal legado tem ação visual e não está montado no Radar atual. Interesse real no Radar é registro pessoal |
| Jornada | Integrada no escopo enxuto | `CreativeHub.tsx` | Marcos conferem bio, projeto próprio, chamado próprio e obra própria carregada. Descrição sugere vínculo, condição não verifica vínculo e listagem geral omite rascunhos |
| Configurações | Integradas no escopo presente | `Settings.tsx`, `auth.ts`, `data.ts` | Preferências carregam e salvam, troca credenciais de verdade; token anterior segue válido até expirar |
| Interface acessível | Parcial | `AppBar.tsx`, `CommentsModal.tsx`, `CreativeHub.tsx`, `reticula.css` | Alguns nomes, foco e Escape. Sem teste WCAG |
| Estado físico do banco | Sem confirmação atual | `prisma/schema.prisma`, migrations, tentativa Prisma descrita em 07 | Consulta somente de leitura falhou; validar metadados no ambiente de demonstração |
| Build, typecheck e schema | Verificados | Comandos e resultados em 07 | Build estático aprovado com avisos. Teste de fluxos permanece histórico |

## Superfícies sem par equivalente

- O inventário identifica 48 declarações de rotas de negócio e infraestrutura, incluindo a rota alternativa de conversas encoberta. OPTIONS de CORS e HEAD implícito do Express são comportamentos de middleware/framework e não endpoints de negócio separados.
- `/api/health` é diagnóstico do lançador, sem tela de produto. `GET /api/projects?mine=true` tem filtro no backend, mas CreativeHub carrega lista geral e filtra no cliente. `PUT /api/comments/:id/likes` é alternativa legada ao toggle de likes; conferir chamadores antes de remover.
- Chapter é suportado como alvo de bookmark na API, com representação visual mais restrita. Os tipos de DM image/voice existem no modelo, com fluxo textual ativo.
- Cadastro social residual, presença/candidatura externa e componentes de publicação antigos não devem constar como fluxos ativos. Elementos de orientação e tooltips nativos não comprovam onboarding integral.
- Posts, eventos e oportunidades aceitam qualquer papel autenticado na API. A interface destaca Publicar para artista, mas o botão Divulgar oportunidade do Radar abre o seletor de publicação mesmo para leitor. Criar obra continua restrito pelo backend.

## Divergências com materiais de planejamento

- Trechos históricos do contexto ainda descrevem ausência de Projetos, Colab e notificações persistidas. O código atual comprova essas integrações no escopo dos arquivos 02 e 04.
- O guia local e o contexto registram polling de DMs. `ChatWindow.tsx` nesta árvore carrega por montagem/alteração de IDs e envio, sem timer encontrado. A demo deve reabrir conversa para conferir nova mensagem.
- PostgreSQL/MongoDB e storage Cloudinary de materiais anteriores não correspondem ao runtime atual. Mídia usa JSON e campos de texto.
- Metas, estimativas de negócio e simulação com cenários dos documentos acadêmicos não são métricas medidas nem evidência de participantes externos.

Antes da apresentação, confirme se a API e o banco de demo estão disponíveis, quais migrations estão aplicadas, se há dados de demonstração autorizados, e valide fluxos com dois artistas e um leitor. Para mapa, confirme conectividade e escolha itens com coordenadas. Para o leitor, prefira imagens. Pontos de segurança acima são achados estáticos, sem exploração em execução.
