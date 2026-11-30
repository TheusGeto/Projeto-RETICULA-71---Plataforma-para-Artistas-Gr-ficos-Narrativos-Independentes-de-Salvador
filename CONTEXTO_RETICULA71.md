# Contexto da Retícula 71

Última atualização: 21/10/2026, America/Sao_Paulo.

Este documento guarda o conceito, as decisões e o diagnóstico inicial da transformação do AxéLab em Retícula 71. Deve ser lido junto com `AGENTS.md` antes de novas tarefas. O diagnóstico foi feito sobre esta pasta de trabalho, não sobre uma suposição de que o ZIP histórico ou o banco instalado sejam idênticos a ela.

## 1. Situação e autorização atual

Em 13/10/2026, Matheus solicitou a leitura de todo o histórico e dos 17 materiais indicados, a conferência do código-fonte, dependências e `schema.prisma`, e a criação de dois arquivos permanentes na raiz: `AGENTS.md` e este documento. Aquela etapa autorizou somente documentação. Em 21/10/2026, solicitou começar a transformação. O trabalho começou pela estabilização; na continuação de 21/10 Matheus autorizou a implementação do MVP, a modelagem proposta e banco separado com cópia dos dados. O resumo atual abaixo prevalece sobre as pendências históricas.

Os dois arquivos não existiam na raiz no início do diagnóstico. Não foram encontradas instruções AGENTS.md nos diretórios ancestrais consultados ou nos subprojetos pesquisados. A raiz não é reconhecida como repositório Git nesta cópia. Não presumir que o repositório histórico do GitHub esteja conectado a esta pasta.

**Hierarquia de evidências:** instrução atual de Matheus define o escopo; documentos Retícula 71 definem produto e planejamento; código e schema indicam o que foi implementado; execução e testes comprovam comportamento. Documentos AxéLab servem como histórico técnico. Quando as fontes discordarem, registrar a divergência e pedir confirmação antes de mudar arquitetura.

**Limite do diagnóstico:** leitura documental, inspeção de código, dependências instaladas, schema/migration e checagens locais de tipos/build/schema. Não foram executados fluxos ponta a ponta com usuários, requisições de escrita na API, inspeção de dados do MySQL, migrations, instalação de dependências ou deploy. “Existe no código” não significa “validado em produção”.

## Estado atual — implementação de 21/10/2026

Este resumo prevalece sobre descrições históricas de ausência de implementação nas seções seguintes.

- **Autorização:** Matheus autorizou implementar o MVP, reformular visual, criar banco separado com cópia dos dados e abrir automaticamente no navegador. Adotados Projetos separados de Obras (vínculo opcional 1:1) e Chamados próprios vinculados ao Projeto. Execução local e privada.
- **Feedback visual:** a primeira direção foi rejeitada por ser minimalista/genérica. A segunda usa as duas logos PNG entregues por Matheus, sem recriação, em src/assets/reticula-logo.png e reticula-symbol.png. Base off-white/carvão, coral e verde ácido presentes, azul #1E4E8C e amarelo #D9A404 como apoio; retículas, cartazes, marcações de impressão, sombras deslocadas e linguagem da cena criativa de Salvador. Ícones sociais autorais reaproveitados e navegação em SVG própria. Não criar conteúdo fictício para parecer ativo.
- **Banco real:** MariaDB 10.4.32 do XAMPP, provider MySQL no Prisma. Original reticula71 preservado; reticula71_db criado e importado. Comparadas contagens das 14 tabelas antes das migrations: 6 usuários, 7 obras, 7 capítulos, 3 posts, 7 comentários, 7 mensagens, 8 likes, 4 bookmarks, 1 follow, 1 evento, 0 oportunidades, 2 settings, 1 work_view e 1 migration. Essa é a baseline da cópia, não contagem futura.
- **Preservação:** C:/Users/Mathe/reticula71-backups/pre-transformacao-20261021/ contém source, configuração privada anterior, dump lógico e cópia fria dos arquivos MySQL. SHA256 do dump: 564f60ff8846677ae3ca18fa9954991d56a80c342b422aefdaa1992382e9606e. Git local inicializado com commit da base antes das alterações extensas; sem publicação remota.
- **Migrations:** 202610210001_reticula71 cria projects, collaboration_calls, collaboration_interests, notifications e radar_interests; adiciona coordenadas/local, amplia mídia e reconcilia work_views. 202610210002_event_image amplia imagem de evento para LongText. Aplicadas somente no banco novo; Prisma 5.22 regenerado. DDL retirado da rota de visualização.
- **Backend novo:** src/routes/creative.ts implementa Projetos, Chamados, interesse único por conta/chamado, aceite/recusa, equipe derivada de aceites, notificações e interesses do Radar. Edição somente pelo proprietário; artista exigido para projetos/interesses/obras. Colaborador aceito não ganha edição automática. auth.ts permite alteração de email/senha com senha atual. JWT local aleatório em configuração privada. API vinculada a loopback e CORS local.
- **Frontend:** Pulso real; acesso e navegação Retícula; CreativeHub para Projetos/Colab/Jornada; Radar com mapa opcional e sem localização pessoal; notificações de Colab/DM; preferências de mensagens e acesso persistidas. Jornada deriva quatro marcos dos dados. Compartilhamento de perfil usa hash local resolvido após login, sem QR fictício ou domínio inventado.
- **Correções:** atualização de capítulos em transação, preservando IDs e removendo ausentes; novo capítulo mantém anteriores; uploads de páginas ordenados. Rascunhos filtrados por proprietário e alvos de interação verificados; perfil público sem email/nome real; busca MySQL corrigida; enum de obra traduzido. Cache de likes separado por usuário. Conversa atualiza a cada quatro segundos e respeita bloqueio de mensagens. Mocks retirados do caminho principal de Pulso, Leituras, Radar e notificações.
- **Inicialização:** Iniciar Reticula 71.cmd chama scripts/start.cjs, verifica banco/API/frontend e abre navegador. Detecta serviços já ativos e conflitos de porta. XAMPP inicialmente falhou com assertion slot em os0file.cc; iniciou com --innodb-use-native-aio=0, sem editar configuração global ou forçar recuperação. O iniciador aplica essa opção. Referência consultada: https://mariadb.com/docs/server/server-usage/storage-engines/innodb/innodb-system-variables .
- **Validação:** TypeScript frontend/backend aprovado; build aprovado com aviso de chunk grande; schema validado. Smoke com 44 verificações HTTP cobriu contas distintas, autenticação, autorização, rascunhos, capítulos, colaboração/aceite, DMs/privacidade, likes/comentários/salvos, Radar, imagem maior que TEXT e alteração de senha. Contas do smoke removidas. Navegador confirmou login, criação de projeto e chamado. Layout inspecionado a 390px/1440px sem overflow horizontal. Iniciador testado com API/frontend parados e ativos.
- **Dados visuais de teste:** conta e projeto de inspeção UI preservados, pois houve interação manual adicional no navegador durante a sessão. Não excluir dados de sessão compartilhada automaticamente.
- **Limites:** base64 e limite JSON total 25 MB; sem storage externo, OAuth, recuperação por email, publicação pública, moderação avançada ou cobrança. Radar registra interesse local, não inscrição externa. Notificações completas de todas as categorias sociais ainda pendentes; Colab e DMs implementadas. Contadores legados de likes/follows/views ainda precisam testes adicionais de concorrência/transações. Rota alternativa /messages/conversations permanece legado; UI usa GET /messages. Não declarar auditoria de segurança ou ausência de todos os defeitos.

## 2. Origem, propósito e responsável

O AxéLab foi desenvolvido para um TCC anterior de Desenvolvimento de Sistemas. Segundo o histórico fornecido, Matheus precisa reapresentar o projeto com nome, aparência e funcionalidades adicionais, preservando a base programada e o público. A intenção é produzir uma evolução consistente sem reconstruir a aplicação nem trocar a linguagem desnecessariamente.

O AxéLab se apresentava como plataforma social/hub cultural para artistas gráficos narrativos independentes de Salvador, com publicação, comunidade e oportunidades. A Retícula 71 organiza essas capacidades ao redor do desenvolvimento do projeto autoral, desde a ideia até a publicação e a conexão profissional.

**Responsável atual e único integrante:** Matheus Gabriel de Alcantara Oliveira. Os demais integrantes dos documentos do AxéLab pertencem ao projeto anterior. Docentes, futuros parceiros e possíveis participantes de testes não integram a equipe executora atual.

Matheus prefere manter o projeto privado durante o desenvolvimento e não depender de colegas para avançar. Validação externa aparece nos planos como etapa futura; não está autorizada sua realização ou divulgação automática. O sistema funcional é a prioridade; Figma serve como referência de protótipo, não substitui a implementação.

## 3. Conceito do produto

**Definição:** Retícula 71 é uma plataforma web para desenvolvimento, publicação e conexão profissional de criadores independentes de narrativas visuais, com foco inicial em Salvador e Região Metropolitana.

**Problema central:** o criador usa ferramentas diferentes para organizar a obra, montar equipe, publicar capítulos, divulgar o trabalho, conversar e encontrar oportunidades. Essa fragmentação dificulta acompanhar a produção e transformar uma ideia em publicação, portfólio e carreira.

**Proposta de valor:** centralizar essa jornada em uma experiência especializada em narrativas visuais. A integração entre projetos, colaboração, serialização e oportunidades locais é o diferencial pretendido. Não alegar exclusividade mundial nem comprovação de demanda que os materiais não sustentam.

**Nome:** retícula é a composição gráfica de pontos que formam uma imagem; representa a ligação entre criadores, leitores, projetos e oportunidades. O 71 remete ao DDD de Salvador, sem impedir expansão futura.

**Slogan presente no histórico e fluxograma:** “Cada ponto constrói uma história.” A frase “Da ideia à publicação. Da publicação à oportunidade.” aparece como alternativa de apresentação.

### Públicos

- Principal: quadrinistas, mangakás, ilustradores narrativos, roteiristas, criadores de personagens, coloristas, letristas, revisores e outros criadores independentes, inclusive iniciantes.
- Leitores/fãs: descobrem histórias, acompanham artistas, leem, comentam e salvam obras.
- Colaboradores criativos: procuram projetos e equipes compatíveis com suas especialidades.
- Instituições de ensino, estúdios, editoras, empresas, coletivos e organizadores de eventos: possíveis divulgadores de oportunidades e parceiros futuros.

Os perfis de produto são Artista e Leitor. O banco atual persiste `artist` e `fan`; não existe perfil institucional separado implementado.

### Cinco pilares

| Pilar | Papel no produto |
| --- | --- |
| Criar | Organizar projetos, sinopse, gênero, etapas, capítulos planejados, progresso e equipe. |
| Publicar | Disponibilizar obras e capítulos, ordenar páginas e oferecer leitura vertical. |
| Conectar | Encontrar colaboradores, interagir com leitores e conversar por DMs. |
| Explorar | Descobrir eventos, cursos, editais, vagas e oportunidades no Radar. |
| Evoluir | Usar orientação simples, acompanhar etapas e construir portfólio profissional. |

### Jornada de demonstração pretendida

Cadastro/login → perfil → criar projeto → definir sinopse, gênero e estágio → abrir chamado para colorista → outro artista manifesta interesse → conversa por DM → desenvolvimento → publicação do capítulo → leitura/interação → descoberta de oportunidade no Radar.

O fluxograma organiza o ciclo em Acesso, Perfil, Projetos, Comunidade e Oportunidades. Os principais pontos de melhoria nele registrados são onboarding guiado e organização das notificações.

## 4. Módulos previstos e critérios de produto

| Módulo | Experiência pretendida | Prioridade relativa |
| --- | --- | --- |
| Acesso e perfil | E-mail/senha, Artista/Leitor, nome artístico, username, bio, interesses, especialidades, links e localização aproximada. | Base a preservar e estabilizar. |
| Projetos | Criar/editar projeto; capa, título, sinopse, gênero, status, progresso, capítulos planejados/produzidos, equipe e última atualização. Detalhe com visão geral, capítulos, equipe, processo e publicação. | Principal evolução do MVP. |
| Colab/Chamados | Chamado ligado a projeto, função procurada, responsabilidades, estilo, prazo e eventual remuneração; filtros e manifestação de interesse; acesso ao perfil e DMs. | Principal evolução do MVP. |
| Publicação e leitura | Obra pública e capítulos com páginas ordenadas; rascunhos, edição, publicação e navegação sequencial; comentários, curtidas e favoritos. | Caminho crítico a integrar. |
| Pulso | Feed editorial de novos capítulos, atualizações de projetos, processo criativo, chamados, eventos e oportunidades. | Evolução da Home após contratos básicos. |
| Radar | Mapa e listagens de oportunidades, eventos e cursos; filtros por região/tipo e localização consentida. | Reutilizar Explore e corrigir integração. |
| Perfil/portfólio | Projetos, obras, processo, colaborações e sobre; especialidades e histórico criativo. | Evolução dos perfis existentes. |
| Mensagens | DMs entre usuários e contexto do chamado/projeto quando aplicável. | Integrar com Colab; não pressupor tempo real. |
| Notificações | Categorias Social, Projetos, Colaborações, Obras e Oportunidades, com preferências. | Recurso real ainda a desenvolver. |
| Jornada | Trilhas curtas com etapas concluídas, como primeira HQ e primeiro portfólio. | Versão enxuta após os diferenciais centrais. |
| Configurações/onboarding | Conta, privacidade, localização, notificações e orientação inicial. | Transversal, com comportamento efetivo. |

**Status de projeto previstos no protótipo:** Conceito, Pré-produção, Em produção, Publicando e Concluído. O histórico também contém uma versão de quatro estados. Esses estados não são o enum atual das obras. Precisam de definição do contrato antes da modelagem.

**Funções dos chamados:** roteiro, ilustração/desenho, colorização, letreiramento, revisão, design e outros. Os filtros propostos incluem remoto/Salvador, remunerado/colaboração e duração. Não existe ainda decisão técnica fechada para candidaturas, aceite de integrantes, permissões da equipe e vínculo com DMs.

**Projeto e obra são conceitos distintos para o usuário:** o projeto pode existir antes da publicação. A obra é o conteúdo disponibilizado para leitura. A separação conceitual está estabelecida; sua representação em tabelas ainda precisa ser confirmada.

**Critério de aceite:** caminho principal integrado, persistência quando necessária, autorização, validações, estados de erro/carregamento, responsividade e demonstração sem mocks no caminho crítico. O encerramento do MVP exige zero bugs críticos abertos no fluxo de apresentação.

### Fora do MVP acadêmico

Aplicativos nativos em lojas, cobrança/assinaturas efetivas, intermediação financeira de freelances, LMS completo, recomendações por IA/matching avançado, verificação automática de instituições e operação nacional. A Jornada completa e integrações externas extensas ficam para depois. Não transformar os detalhes do prompt de protótipo em compromisso de implementar tudo no primeiro ciclo.

## 5. Identidade visual e usabilidade

Direção escolhida no histórico: editorial independente, zines, quadrinhos, impressão, retículas e design urbano contemporâneo. Usar grids, margens, numeração, etiquetas, marcações técnicas e recortes com legibilidade.

O AxéLab atual utiliza azul `#1E3A8A`, amarelo `#FBBF24`, rosa `#DB2777`, creme, bordas pretas grossas, manchas de tinta e símbolos locais. A transformação pretende alterar a linguagem visual e a organização da experiência, além de nome e cores.

**Paleta sugerida no prompt histórico do Figma, ainda não comprovada como especificação final:** off-white `#F4F0E8`, carvão `#171717`, cinza `#D8D5CD`, verde ácido `#B8F23D` e coral `#E9553F`. Tipografia: sans-serif forte para interface e display condensada/editorial para títulos, sem família definitiva indicada.

O fluxograma anexado já apresenta um wordmark preto condensado com marcas de canto em vermelho/coral. Isso é uma referência visual existente, mas o histórico também adiava a criação do logo definitivo. Não inventar que a paleta ou um arquivo final de logo foram aprovados. O azul do Canvas e das capas SENAI é apresentação documental e não determina a paleta da aplicação.

Evitar aparência genérica de dashboard, glassmorphism, excesso de gradientes e cards arredondados, reprodução da interface do Instagram e referências turísticas como decoração principal. Preservar padrões familiares de interação: coração, marcador de favoritos, balão de mensagem, avatar e rótulos claros.

No mobile, navegação prevista: Pulso, Projetos, Radar, Colab e Perfil, com criação contextual. No desktop, menu lateral ou superior com Jornada, Mensagens e Notificações acessíveis. Tooltips devem complementar rótulos, não esconder funções essenciais. Adotar onboarding curto para Projetos, Colab e Radar; feedback real após ações e diferenciação clara entre Projeto e Obra.

Protótipo citado nos documentos: https://www.figma.com/make/6pDvhfF7biDJwOV3swKsfE/Prototipo-plataforma-Ret%C3%ADcula-71?t=ygpdE4WVull7amuR-1 . O conteúdo remoto não foi acessado neste diagnóstico; sua descrição foi lida nos anexos. Exemplos como Cidade de Vidro, Vértice, Maré Morta e Quarto 71 são dados fictícios de prototipação.

## 6. Base técnica constatada nesta cópia

### Estrutura

| Local | Responsabilidade constatada |
| --- | --- |
| `reticula71-frontend/src/App.tsx` | Tipos User/Work/Chapter/Post, sessão, seleção de telas e callbacks de publicação/perfil. |
| `reticula71-frontend/src/main.tsx` | Inicialização React, BrowserRouter e import de `styles/globals.css`. |
| `reticula71-frontend/src/services/api.ts` | Chamadas REST via fetch, base fixa `http://localhost:3000/api`, token Bearer. |
| `reticula71-frontend/src/components` | Telas de acesso, Home, perfil, publicação, Reader, Explore, busca, DMs, notificações e configurações. |
| `reticula71-frontend/src/utils` | Integração de interações/mensagens e geocodificação. |
| `reticula71-backend/src/server.ts` | Express, CORS, JSON/urlencoded com limite de 25 MB, `/api/auth` e `/api`. |
| `reticula71-backend/src/routes/auth.ts` | Cadastro, login e `/me`, bcrypt e JWT. |
| `reticula71-backend/src/routes/data.ts` | Rotas de dados, autenticação e mapeamento dos modelos para contratos do frontend. |
| `reticula71-backend/prisma/schema.prisma` | Schema MySQL ativo, gerador `prisma-client-js`. |
| `reticula71-backend/prisma/migrations` | Uma migration inicial `20260511123314_add_profile_fields`, que cria as tabelas da base. |
| `reticula71-backend/generated/prisma` | Cliente legado gerado em Prisma 7.8, não importado pelas rotas atuais. |

A navegação principal depende de estado `currentScreen` e callbacks no App, embora exista BrowserRouter. Não há rotas de página completas para cada tela. Links públicos/deep links não podem ser presumidos funcionais só porque existe uma tela de compartilhamento.

### Dependências e execução

Frontend: React/ReactDOM 18.3.1, Vite 6.3.5, TypeScript declarado `^5.6.0` e instalado 5.9.3, Tailwind 3.4.19, react-leaflet 4.2.1, Leaflet 1.9.4, Radix UI, Lucide e Sonner. React Router, Axios e outras bibliotecas também constam no manifesto; a camada API usa fetch. Há `@tailwindcss/vite` 4.1.12 instalado, mas `vite.config.ts` só registra o plugin React; existem duas configurações PostCSS. Não fazer upgrade/consolidação como parte automática do rebranding.

Backend: Express 5.2.1, Prisma e `@prisma/client` 5.22.0, bcryptjs 3.0.3, jsonwebtoken 9.0.3, cors, dotenv, nodemon, ts-node e TypeScript 6.0.3. As rotas importam `@prisma/client`. O cliente gerado em `node_modules/.prisma/client` também não contém `work_views`, embora o schema fonte contenha.

A raiz tem package.json/lockfile e node_modules separados, com react-leaflet 5 e React instalado 19.2.7. Não existe configuração de workspaces nem scripts na raiz. Instalações devem respeitar as pastas dos subprojetos e seus lockfiles.

- Frontend: `npm run dev`, porta 5173 com `strictPort: true`; `npm run build` executa somente `vite build`.
- Backend: `npm run dev` executa `nodemon src/server.ts`; porta `PORT` ou 3000. Não há scripts de build/teste.
- Schema usa `DATABASE_URL`; autenticação usa `JWT_SECRET`. Existe `.env` no backend, cujo conteúdo não foi transcrito. Há segredo JWT fallback fixo no código, inadequado como configuração de implantação.
- Tokens e tela são armazenados no localStorage com prefixo `axlab_*`; preservar ou migrar conscientemente ao renomear.
- Não foram confirmados servidor MySQL ativo, versão do servidor, conteúdo do banco, hospedagem ou domínio.

### Modelo de dados atual

Treze modelos no schema: `users`, `works`, `chapters`, `posts`, `likes`, `comments`, `bookmarks`, `follows`, `messages`, `events`, `opportunities`, `settings` e `work_views`.

- Usuário tem obras, posts, interações, relações de seguidores, mensagens, eventos, oportunidades e configurações.
- Obra pertence a um artista e possui capítulos; `chapters.pages` guarda array serializado em String/LongText. Não há tabela de páginas individuais.
- Tags, mídia, especialidades, links sociais e configurações usam JSON serializado em campos de texto conforme o modelo.
- Curtidas/comentários/favoritos usam `target_type` e `target_id`; o alvo não tem FK polimórfica, exigindo validação de aplicação.
- `work_views` representa visualização única por usuário/obra; não é progresso de leitura por página/capítulo.
- IDs principais são strings de 36 caracteres geradas via UUID pela API. Relações usam cascatas que devem ser consideradas antes de exclusões.
- Tipos: usuário `artist/fan`; obra `serial/post`; oportunidade `Vaga/Edital/Concurso`; mensagem `text/image/voice`.
- Status de obra no Prisma: `Em_andamento`, `Conclu_da`, `Hiato`, com mapeamento para valores MySQL acentuados. O frontend usa rótulos com espaços/acentos. O contrato precisa de revisão antes de reaproveitar esses estados em Projetos.
- Não há entidades de projetos, equipe de projeto, chamados, candidaturas, presença em eventos, notificações, trilhas/progresso da Jornada, denúncias ou progresso de leitura.

### Funcionalidades presentes e limites

| Área | Evidência no código | Limitação constatada |
| --- | --- | --- |
| Cadastro/login | `auth.ts`, Login/Register/App, bcrypt e JWT de 7 dias. | Fluxo por e-mail existe; OAuth de SignupMethod é popup simulado, sem validação de provedor. |
| Perfis | Edição, leitura e campos adicionais via API; checagem de proprietário no PUT. | Exposição pública de e-mail/nome real pelo mapUser; revisão de privacidade necessária. |
| Obras/capítulos | GET/POST/PUT de works e criação de capítulos aninhados. | Sem projeto/equipe; atualização/exclusão de capítulos tem incompatibilidade descrita abaixo. |
| Leitor | Páginas reais do capítulo recebido, rolagem e próximo capítulo. Seletor ajustado para capítulos reais em 21/10. | Sem persistência da posição de leitura. Correção de comentários removeu callback inválido; fluxo com banco ainda requer validação. |
| Posts/feed | Home carrega obras e posts pela API; publicação de mídia e texto. | Recomendações estáticas e rascunhos com filtros incompletos. |
| Descoberta | Stories e Search consultam APIs. | Stories mistura obras reais e mockStories; Search filtra dados carregados, sem motor avançado. |
| Interações | Rotas e utilitários para curtir, salvar, comentar e seguir. | Contadores sem transação; curtida de comentário possui caminho que altera contador diretamente. |
| DMs | Persistência via messages, lista de conversas e ChatWindow. | Carrega ao abrir/enviar; sem WebSocket/SSE/polling de recepção, unreadCount fixo em zero. |
| Eventos/oportunidades | Formulários, criação e listagem via API. | Sem candidaturas/presença persistidas, cursos como entidade ou coordenadas gravadas. |
| Mapa | Leaflet/OpenStreetMap, geolocalização do navegador, Nominatim e coordenadas por bairro. | Pins de eventos/oportunidades dependem de campos que a API descarta; artistas usam dados fictícios/fixos. |
| Notificações | Tela Notifications. | Somente mockNotifications, sem API/modelo persistente. |
| Configurações | GET/PUT em settings, JSON serializado. | Tela não restaura preferências pela API; troca de senha/e-mail só dá alerta; consentimento de mapa usa chaves divergentes. |
| Mídia | FileReader gera data URLs; EditProfile também comprime via canvas. | Sem integração Multer, Cloudinary ou S3; dados trafegam no JSON e ficam em campos de texto. |

## 7. Divergências e problemas técnicos

Os itens abaixo registram o diagnóstico original. T09 e T10 receberam correções no frontend em 21/10/2026, descritas no registro de continuidade; os demais permanecem pendentes. Impactos derivados da leitura não representam resultados de testes com banco.

| ID | Divergência/evidência | Consequência e tratamento futuro |
| --- | --- | --- |
| T01 | Documentos antigos citam PostgreSQL/MongoDB; schema e dependências atuais usam MySQL/Prisma. | Preservar MySQL, já alinhado aos planos Retícula. Não migrar por referência histórica. |
| T02 | SQL avulso começa com `REATE DATABASE`, usa `reticula71`, campos JSON e omite campos de perfil/work_views. Documentação menciona `reticula71_db`; MVP propõe `reticula71_db`. | Não executar o SQL como fonte atual. Confirmar banco-alvo, cópia de dados e baseline antes de qualquer migração. |
| T03 | Migration disponível não cria `work_views`; schema fonte contém o modelo; cliente instalado não o contém. `POST /works/:id/views` cria a tabela com SQL em tempo de requisição. | Drift entre fontes. Conferir banco real e planejar migration, geração do cliente e retirada do DDL da rota, com aprovação. |
| T04 | Há cliente legado Prisma 7.8 em generated/prisma, mas runtime/manifests usam 5.22. | Não confundir artefato gerado com arquitetura em uso. Limpeza ou upgrade é tarefa separada. |
| T05 | Histórico sugeriu tanto estender obras/oportunidades como criar projects/collaboration_calls. Não há implementação desses módulos. | Decisão arquitetural pendente: confirmar modelo de Projeto/Obra e Chamado/Candidatura antes de schema/API. |
| T06 | PublishNew envia latitude/longitude e localização de oportunidade; data.ts não os persiste; schema não tem esses campos. | Listagem pode existir sem pins reais. Definir e aprovar modelagem geográfica e consentimento. |
| T07 | EventOpportunityModal só exibe toast para candidatura e presença. | Não afirmar que candidaturas existem. Criar persistência somente após definição aprovada de regras e escopo. |
| T08 | App.handleDeleteChapter envia a lista remanescente; PUT /works/:id chama createMany, sem apagar/substituir antigos. Lista vazia não altera capítulos. | Pela leitura, exclusão não se efetiva e pode duplicar capítulos. Corrigir contrato com IDs estáveis, transação e testes antes de novas integrações. |
| T09 | Originalmente Reader usava mockChapters no seletor e procurava esses IDs nos capítulos reais. | Corrigido em 21/10: lista work.chapters e seleciona pelo índice real, com guarda para índice inexistente. Validar interação no navegador na próxima rodada de testes funcionais. |
| T10 | Originalmente Reader referenciava onCommentAdded indefinido e App acessava Work.comments inexistente. | Corrigido em 21/10: removido callback sem consumidor útil e contador sem contrato de API. Comentários continuam atualizando a lista local após retorno da API, sem inventar campo no modelo. |
| T11 | GET /works?userId não restringe rascunhos ao proprietário; GET /posts não filtra rascunhos. | Possível acesso indevido a rascunhos por outros autenticados. Revisar filtros/privacidade antes de piloto. |
| T12 | Rotas de criação exigem token, mas não verificam artist/fan. mapUser retorna email/realName em endpoint público. | Regras de papel e exposição de dados precisam implementação efetiva. Não confundir interface restrita com autorização na API. |
| T13 | Settings grava privacy.visibleOnMap; Explore usa mapVisibility e inicia em true. Artistas seguidos recebem coordenadas fixas e permiteLocalizacao=true. | Consentimento/localização não está aplicado de ponta a ponta. Unificar contrato e aplicar opt-in real. |
| T14 | Settings não carrega valores salvos ao abrir; alteração de senha/e-mail apenas mostra sucesso. | Preferências podem parecer restauradas sem estarem. Implementar endpoints próprios e confirmação real quando solicitado. |
| T15 | DMs são REST; rota /messages/conversations está depois de /messages/:other_user_id. | A rota dinâmica captura o caminho conversations. A tela principal usa GET /messages, portanto não concluir que todas as DMs estão quebradas. |
| T16 | Imagens como base64 em JSON; limite 8 MB por arquivo na UI e 25 MB por requisição; vários campos são MySQL Text, não LongText. | Risco de exceder payload/capacidade, ordem de FileReader e volume de memória. Avaliar armazenamento e limites; não adotar serviço pago sem decisão. |
| T17 | GET /users?q monta filtros com mode: insensitive, embora o provider seja mysql. | Possível incompatibilidade de filtro em execução; confirmar com ambiente de teste. Compilação aprovada não prova execução da consulta. |
| T18 | Contrato Work.status usa rótulos diferentes dos identificadores do enum Prisma. | Mapear explicitamente na futura revisão; não reutilizar enum de obra como status de projeto sem decisão. |
| T19 | Home recomenda mocks; Stories os mistura com API; Explore usa mocks em falhas; Notifications é estático. | Separar demonstração e dados reais, mostrar erros e não mascarar indisponibilidade. |
| T20 | JWT fallback fixo, CORS aberto, validação de entrada limitada; sem rate limiting/recuperação de senha/moderação estruturados. | Registrar endurecimento de segurança no backlog. A documentação antiga não comprova esses recursos. |
| T21 | Contadores e registros de likes/follows/views são atualizados em operações separadas; capítulos não têm unicidade por obra/número nem ordenação explícita nos includes. | Avaliar consistência/concorrência e ordenação em testes e desenho de migrations. |
| T22 | Dependências separadas e conflitantes na raiz/frontend; Tailwind 3 com plugin 4 instalado; dois PostCSS. | Preservar baseline funcional e corrigir organização em tarefa própria, sem instalar tudo pela raiz. |

Outras capacidades mencionadas apenas em documentos, sem implementação completa encontrada: publicação agendada, rascunho individual de capítulo, classificação indicativa persistida, comentários/curtidas por página, progresso de leitura salvo, denúncias, painel de moderação, recuperação de senha, integração OAuth real, analytics de adoção e cobrança. Esses itens não entram automaticamente no MVP por constarem dos requisitos do AxéLab.

O arquivo `MAP_DOCUMENTATION.md` descreve um fluxo com coordenadas salvas, mas também lista a adição desses campos como trabalho de backend. Os documentos `PROFILE_UPDATE_*` e `INDEX_INVESTIGATION_DOCUMENTATION.md` são relatos de investigação anteriores, não evidência de execução atual. Revalidar afirmações contra o código.

## 8. Verificações realizadas em 13/10/2026

Foram usados os executáveis Node do runtime disponibilizado no ambiente e os CLIs já instalados nos subprojetos, sem instalar/atualizar pacotes.

| Verificação | Resultado |
| --- | --- |
| Backend: `node node_modules/typescript/bin/tsc --noEmit --pretty false` | Aprovado, código de saída 0. |
| Backend: `node node_modules/prisma/build/index.js validate` | Schema válido, código de saída 0. Não compara schema com banco. |
| Frontend: `node node_modules/typescript/bin/tsc --noEmit --pretty false` | Falhou com 3 diagnósticos: App.tsx:543 Work.comments; Reader.tsx:173 e :174 onCommentAdded indefinido. |
| Frontend: Vite build com saída fora do projeto | Aprovado, 1.688 módulos. Bundle JS de aproximadamente 675,17 kB, aviso de chunk acima de 500 kB. |
| Git na raiz | `fatal: not a git repository`. |
| Testes de API/banco/UI ponta a ponta | Não executados nesta etapa. |

O build de diagnóstico foi direcionado à área auxiliar da conversa para preservar o `dist` existente. As extrações dos anexos e arquivos auxiliares também ficaram fora do projeto. A aprovação do Vite não elimina os erros TypeScript nem prova funcionamento dos fluxos. Não foi criada suíte de testes para esta tarefa documental.

## 9. Planejamento, riscos e indicadores

### Cronograma documentado

O Plano de Projeto prevê 12 semanas, de setembro a dezembro de 2026, cerca de 240 horas (20 h/semana):

| Período | Entrega planejada |
| --- | --- |
| 21/09–02/10 | Conceito, identidade, CSD, Canvas e SWOT. |
| 05/10–16/10 | Plano, requisitos, banco e backlog. |
| 19/10–30/10 | Rebranding, navegação e onboarding. |
| 19/10–13/11 | Backend/Prisma e entidades novas. |
| 02/11–20/11 | Projetos e Colaborações. |
| 09/11–27/11 | Publicação, leitor, mensagens, Radar e notificações. |
| 23/11–04/12 | Testes e estabilização. |
| 30/11–11/12 | Correções, implantação e apresentação. |

A atividade do MVP de 05/10/2026 informa prazo até 09/10/2026, já passado na data deste diagnóstico. Não substituir esse prazo por uma data presumida: confirmar com Matheus o próximo marco e a data real da apresentação. As datas acima são planejamento, não comprovação de tarefas concluídas.

### Orçamento e negócio

Funções principais gratuitas. Monetização comercial futura proposta: Creator Pro (R$ 14,90/mês ou R$ 149/ano), Organization Pro (R$ 199/mês), oportunidades em destaque (R$ 79–99), campanhas e parcerias. Não há cobrança implementada nem autorização para implementá-la neste ciclo.

O plano comercial propõe 20 mil/60 mil/150 mil contas nos três primeiros anos comerciais; receitas de R$ 325.530 / R$ 916.740 / R$ 2.430.540 e aporte semente de R$ 180 mil. São projeções do documento, não tração, receita obtida ou compromissos assumidos. Estatísticas externas de mercado citadas nos documentos não foram verificadas neste diagnóstico e não devem ser usadas como fatos auditados sem conferência das fontes.

O orçamento acadêmico e o comercial têm escopos diferentes. A planilha de Recursos e Riscos consolida R$ 39.665,20 para 12 meses, incluindo hipótese acadêmica de 6%; o Plano de Projeto deriva R$ 14.349,50 para 12 semanas, com contingência. O Plano de Negócios menciona aproximadamente R$ 40,2 mil para a mesma referência técnico-acadêmica, discrepância a reconciliar. O campo de monitoramento/e-mail/notificações da planilha de infraestrutura, D14, está sem valor. Não preencher como zero confirmado sem decisão.

A planilha prevê possível suporte/moderação parcial depois do lançamento, mas isso não altera a equipe atual de uma pessoa. Não há cliente aprovador ou parceria comercial formal comprovada. “71 Criadores Fundadores”, ativações em eventos e expansão Salvador → Bahia/Nordeste → Brasil são estratégias futuras.

### SWOT e riscos

Forças: nicho definido, integração da jornada, base técnica existente, leitura vertical e foco local. Fraquezas: execução individual, marca sem comunidade consolidada, módulos novos pendentes, orçamento e armazenamento limitados, carga de moderação. Oportunidades: coletivos, eventos, instituições, colaboração remota e expansão gradual. Ameaças: concorrência, baixa retenção, custo de mídia, perda de dados, plágio, privacidade e mudanças em serviços externos.

Riscos pontuados na planilha (gravidade × probabilidade): sobrecarga 20; escopo excessivo e baixa adesão 16; conteúdo/dados e falhas técnicas 15; custos de mídia 12; reputação 10. Priorizar tratamento a partir de 15. Esses scores são avaliação de planejamento.

### KPIs

| Indicador | Meta da planilha/Plano de Projeto | Definição |
| --- | --- | --- |
| Entregas no prazo | ≥90% | Concluídas no prazo ÷ planejadas. |
| Escopo entregue | ≥85% | Itens concluídos ÷ planejados. |
| Bugs críticos abertos | 0 | Contagem de defeitos críticos não resolvidos. |
| Disponibilidade | ≥99% | Tempo disponível ÷ tempo monitorado. |
| Ativação de criadores | ≥45% | Novos usuários com primeiro projeto ÷ novos cadastros. |
| Retenção mensal | ≥35% | Usuários ativos que retornam ÷ ativos do mês anterior. |

Os valores 82%, 70%, 2 bugs, 98,9583%, 32% e 22% são referências da planilha, não medições extraídas da aplicação. Acompanhar semanal/quinzenalmente planejamento, por sprint defeitos e mensalmente disponibilidade/adoção. Não criar automações de agenda só por esses horários estarem documentados.

O Plano de Negócios troca as metas para 85% no prazo e 90% do escopo e admite 0–2 bugs por ciclo comercial. Não substituir a meta de zero bugs críticos para a apresentação. Confirmar/reconciliar qual referência deve reger futuras revisões dos documentos.

### Validação e Matriz CSD

A CSD registra hipóteses de adesão à centralização, colaboração, relevância local, interesse institucional e uso mobile. Dúvidas: módulo mais utilizado, recomendação de oportunidades, validação de ofertantes, monetização e adesão local. Algumas “certezas”, como criar projetos, descrevem o produto planejado e não o estado do código.

A atividade MVP usa a tarefa criar projeto → abrir chamado para colorista, com critério de pelo menos 4 de 5 cenários em até 4 minutos. Há uma inconsistência documental: a tabela/checklist diz “cinco colegas”, enquanto outra seção diz “validada na simulação”, e o histórico explica a origem dos cenários e tempos. Não tratar isso como pesquisa externa comprovada ou replicar esses tempos como resultados reais.

Os ajustes derivados são úteis como hipóteses de UX: distinguir Projeto/Obra, destacar Abrir chamado, explicar funções do colaborador e fornecer confirmação clara. Devem ser verificados no sistema quando implementado.

## 10. Sequência recomendada de implementação

Esta sequência organiza o trabalho futuro e não autoriza sua execução por si só.

1. Confirmar prazo vigente, garantir cópia segura/versionamento e documentar o ambiente de execução. Manter o original preservado.
2. Estabilizar a base: erros TypeScript, contrato de capítulos, rascunhos/permissões, leitura, mensagens e configurações. Validar com dados controlados quando houver autorização para testes com escrita.
3. Confirmar modelagem de Projetos/Obras, Chamados/interesses/equipe, estratégia de banco separado e prioridade de geografia/notificações. Preparar plano de migrations com compatibilidade e rollback.
4. Aplicar identidade, textos e navegação Retícula de forma incremental, após confirmar direção visual final, sem trocar stack.
5. Implementar Projeto com título/sinopse/gênero/estágio/progresso e capítulos planejados; depois Chamados vinculados, filtros, manifestação de interesse e contato.
6. Integrar com obras/capítulos, DMs e perfis; reformular Pulso e Radar com dados reais, estados vazios e erros claros.
7. Implementar notificações pertinentes e Jornada enxuta conforme capacidade, sem ampliar para LMS.
8. Executar regressão, revisão de acesso/privacidade e responsividade; atualizar requisitos, apresentação e evidências de teste para refletir a versão entregue.
9. Preparar implantação somente em tarefa autorizada, com ambiente definido, backups, smoke tests e retorno à versão anterior.

## 11. Decisões que ainda dependem de Matheus

| Tema | O que precisa ser confirmado antes da mudança correspondente |
| --- | --- |
| Banco Retícula | Criar `reticula71_db` separado? Copiar todos os dados, apenas parte ou iniciar com dados de demonstração? Qual ambiente é o original a preservar? |
| Projeto e obra | Criar entidade de projeto ligada a works ou ampliar works com estágio/progresso? A primeira alternativa preserva a distinção de produto, mas ainda é recomendação técnica a validar. |
| Chamados e oportunidades | Chamado próprio ligado a projeto ou subtipo de opportunity? Quais estados de interesse/aceite e permissões da equipe fazem parte do MVP? |
| Migrações e mídia | Como reconciliar a baseline/work_views; manter base64 inicialmente ou adotar storage dedicado? Não alterar essas partes sem plano e confirmação. |
| Prazo | Próximo marco e data real da apresentação frente a 09/10 e ao cronograma até 11/12. |
| Identidade final | Paleta do prompt versus referência do wordmark no fluxograma; logo definitivo e fontes não entregues como assets finais. |
| Documentação conflitante | Reconciliar KPIs, orçamento e afirmações de validação externa na próxima revisão documental. |
| Políticas antigas | Proibição de arte por IA, selo de residência e outras regras exclusivas do AxéLab não foram reafirmadas nos planos atuais; confirmar antes de aplicar. |

Não é necessário resolver todos os pontos para executar uma futura correção isolada já autorizada. Pedir confirmação apenas quando o ponto afetar a tarefa, antes da alteração arquitetural correspondente.

## 12. Inventário dos materiais lidos

Originais em `C:/Users/Mathe/Downloads/arquivos uteis/`. Os textos completos dos DOCX, conteúdo dos slides/notas, células preenchidas e fórmulas/valores armazenados dos XLSX foram extraídos e lidos. As duas imagens anexadas e as mídias embutidas relevantes também foram inspecionadas; as demais mídias embutidas são majoritariamente elementos do modelo SENAI. Os originais não foram modificados.

| Arquivo | Papel e informação principal |
| --- | --- |
| `CONTEXTO RETICULA 71.docx` | Histórico das decisões, origem, conceito, prompt visual, preferência de privacidade e discussão da validação. |
| `Atividade_Prototipo_MVP_Reticula71_Preenchida.docx` | Hipótese e fluxo Projeto→Colab; prazo 09/10; requisitos e inconsistência sobre simulação/colegas. |
| `Matheus_Gabriel_Reticula71_Plano_de_Projeto.docx` | Escopo atual, stack, entregáveis, ciclo de 12 semanas, critérios de aceite, riscos e governança. |
| `Matheus Gabriel de Alcântara Oliveira - Modelo plano de projetos _ Implementação de projetos.docx` | Modelo acadêmico com perguntas norteadoras/formatação, não plano preenchido nem decisões de arquitetura. |
| `Matheus_Gabriel_Reticula71_Plano_de_Negocios.docx` | Freemium, projeções comerciais, expansão, estratégias de aquisição e parceiros potenciais. |
| `Análise SWOT - Retícula 71.xlsx` | Forças, fraquezas, oportunidades e ameaças; aba Página2. |
| `Levantamento_Equipe_Reticula71_Matheus.docx` | Integrante único, stack e link de Figma; menção a candidaturas diverge do código. |
| `Retícula 71 - Matriz_CSD_SEU_PROJETO.pptx` | Um slide com certezas, suposições e dúvidas, mais nota sem conteúdo substantivo. |
| `Matheus_Gabriel_Reticula71_Recursos_e_Riscos_Preenchida.xlsx` | Quatro abas: infraestrutura, humanos/educacionais, financeiros e riscos; fórmulas e hipóteses acadêmicas. |
| `RETÍCULA 71 _ KPIs.xlsx` | KPIs, Dashboard e Base de Cálculo; metas e valores de referência. |
| `Axé Lab Tcc-Documentacao_Software (3).docx` | Arquitetura e fluxos históricos; contém capacidades e instruções de instalação que não correspondem integralmente ao código. |
| `AxéLab Modelo plano de negócios _ Implementação de projetos (2).docx` | Negócio anterior; PostgreSQL/Cloudinary, equipe antiga e projeções não são decisões técnicas atuais. |
| `REQUISITOS DE SOFTWARE - AXÉLAB (1).docx` | RF01–RF38, RNF01–RNF26 e regras antigas; backlog histórico, não prova de implementação nem MVP atual automático. |
| `Guia para Apresentação AXÉ LAB (1).docx` | Justificativa e roteiro antigos; promessas de progresso salvo/Cloudinary devem ser confrontadas com o código. |
| `AxéLab Banco de Dados.sql` | Script histórico incompleto/divergente; não executado. |
| `Fluxograma operacional.png` | Jornada em cinco blocos, onboarding/notificações e referência de wordmark. |
| `BM CANVA RETICULA 71.png` | Canvas de 21/09/2026, versão 1.0; parceiros, atividades, recursos, valor, canais, públicos, custos e receitas futuras. |

O arquivo AxéLab.zip existente na pasta de origem não foi usado como implementação atual: a solicitação determinou conferir o código-fonte desta pasta de trabalho. O histórico remoto completo das conversas não foi presumido disponível; foi lido o histórico fornecido em DOCX e nesta conversa.

## 13. Registro de continuidade

| Data | Ação | Estado resultante |
| --- | --- | --- |
| 13/10/2026 | Leitura dos 17 materiais, inspeção da base e checagens de tipos/build/schema; criação de AGENTS.md e CONTEXTO_RETICULA71.md. | Diagnóstico documentado. Código funcional, dependências, schema, migrations e banco não alterados. Decisões arquiteturais permanecem pendentes. |

Em cada próxima tarefa, atualizar este registro e o status dos módulos/pendências conforme evidências reais. Não usar a data deste diagnóstico como garantia de que o código permaneceu igual.

### 21/10/2026 — Primeira etapa de estabilização

- Autorização: Matheus pediu para começar a transformação; iniciada pela correção dos problemas já diagnosticados, preservando stack e arquitetura.
- Reproduzidos os três erros TypeScript originais antes da correção.
- Alterados `reticula71-frontend/src/App.tsx` e `reticula71-frontend/src/components/Reader.tsx`: removido callback de comentário que acessava contador inexistente, mantendo atualização local após resposta da API; seletor passa a listar capítulos reais e rejeita índice inválido.
- Backup anterior às alterações em `C:/Users/Mathe/.codex/visualizations/2026/10/13/01a135af-59d2-72b1-b7d3-974086fdb935/backup-estabilizacao-20261021/`, contendo App.tsx, Reader.tsx e este contexto. A pasta ainda não possui Git; antes de alterações extensas, estabelecer versionamento e backup completo.
- Solicitada confirmação para Projeto separado de Obra e Chamados próprios vinculados ao projeto, além da escolha entre cópia dos dados atuais ou dados de demonstração em banco separado. Aguardando resposta; nenhuma dessas decisões foi aplicada.
- Backend, schema, migrations, dependências, banco e identidade visual não foram alterados nesta etapa.
- Verificações após a correção: `node node_modules/typescript/bin/tsc --noEmit --pretty false` aprovado (saída 0); Vite build aprovado, 1.688 módulos e JS de 674,88 kB. Permanece o aviso preexistente de chunk acima de 500 kB. Build em diretório auxiliar externo, preservando dist existente. A interação no navegador e a persistência com API/MySQL não foram testadas nesta rodada.

### 21/10/2026 — Coesão visual e segunda rodada de cor

- Matheus aprovou a nova composição das obras no feed e pediu mais cor/decoração nos próprios posts, perfil, histórias, mensagens, pesquisa e eventos. Preservada a composição aprovada, com capa ao lado da descrição; adicionados papéis coloridos, etiquetas azuis, faixas coral/lima/ocre, retículas e sombras de impressão. Logos oficiais preservadas.
- Componentes atualizados: Home, CustomIcons, Profile, EditProfile, CommentsModal, Stories, WorkDetail, PublishNew, Messages, Search e Explore. Novo SectionHeading compartilhado; estilos em reticula-content.css e reticula-color.css importados em main.tsx. App volta ao topo ao mudar de tela, evitando abrir perfil/detalhes no meio da página.
- Ícones sociais agora reconhecíveis: coração, balão angular, marcador de página e seta de compartilhar. Feed representa o estado real de curtida/salvo. Comentários receberam nomes acessíveis, fechamento por Escape e contenção de foco. Sem mudança de API/schema/banco.
- Histórias recentes usa obras reais ordenadas por atualização, filtros Todas/Seguindo/Salvador e estados de carregamento/erro/vazio. Retirados favoritos somente locais, selo de novidade por ID fictício e seção Em Alta sem ranking. Curtidas reais continuam no feed/detalhe. Removido botão de compartilhamento sem ação em WorkDetail. Mensagens não exibe indicador online decorativo nem data de 1970 para contatos sem mensagens. Busca mantém seus filtros e resultados; temas sugeridos não são chamados de tendências reais.
- Backup desta rodada: .runtime/ui-refinement-backup (componentes e CSS anterior); backup completo externo anterior permanece disponível. Não restaurar arquivos inteiros sobre edições posteriores do usuário.
- Validação: TypeScript frontend aprovado; Vite build aprovado (1.693 módulos), com aviso preexistente de bundle acima de 500 kB. Navegador verificou feed, comentários/fechamento por Escape, perfil/editor, histórias/detalhe, publicação/formulário, Mensagens, busca por Lampião (2 resultados) e Radar. Feed sem overflow horizontal em viewport 390 e 1440. Inspeção visual e navegação; não houve nova bateria de escrita/persistência nesta rodada, nem alteração dos dados do usuário.
- Pendência preexistente observada: EditProfile usa location completo como valor de select de UF; quando location contém cidade, o seletor pode aparentar a primeira UF. Deve ser reconciliado em correção funcional específica, preservando localização existente. Esta rodada não regravou perfis.

### 21/10/2026 — Projetos, Colab e composição do perfil

- Matheus aprovou a rodada de cor e pediu aplicá-la a Projetos/Colab, além de reorganizar o perfil por falta de harmonia entre capa, foto, cores e opções.
- Profile.tsx: substituído o conjunto de cartões separados por uma ficha de portfólio com capa integrada, retrato em moldura editorial, nome/localização e ações alinhadas. Abas com ícones em grade visível (seis colunas no desktop, três no celular); removida lógica de arraste obsoleta. Estado vazio de obras orienta a primeira publicação. Compartilhar próprio perfil aparece uma única vez. Imagens existentes preservadas.
- Aba Sobre: removidos biografia/especialidades/data fictícias do legado; usa about/bio e especialidades reais ou informa ausência. Nenhum dado foi regravado.
- CreativeHub.tsx: faixas gráficas próprias para Projetos/Colab, capas alternativas com retícula, progresso destacado, cards de chamados como mural e detalhes/formulários com acabamento consistente. Grade não estica um único projeto por toda a largura. Handlers e contratos de persistência preservados.
- Estilos isolados em src/styles/reticula-studio.css, importados após os anteriores em main.tsx. Backup dos dois componentes antes da rodada em .runtime/profile-hub-backup.
- Verificações: TypeScript e Vite build aprovados; permanece aviso de chunk acima de 500 kB. Navegador inspecionou perfil/aba Sobre, Projetos, detalhes e Colab; perfil sem overflow em viewports 390 e 1440. Sem teste novo de gravação, alteração de banco, API ou dependências nesta rodada.
