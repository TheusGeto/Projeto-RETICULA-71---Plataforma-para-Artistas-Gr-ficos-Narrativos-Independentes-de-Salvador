# Relatório geral da Retícula 71

| Identificação | Dados |
| --- | --- |
| Projeto | RETÍCULA 71 |
| Responsável único | Matheus Gabriel de Alcantara Oliveira |
| Instituição | SENAI |
| Curso e período | Técnico em Desenvolvimento de Sistemas, 2026.2 |
| Área | Plataforma web para criadores independentes de narrativas visuais |
| Foco inicial | Salvador, Bahia |

Criadores independentes frequentemente precisam combinar ferramentas para acompanhar produção, montar equipe, publicar e divulgar histórias e descobrir oportunidades. A Retícula 71 reúne essas tarefas e oferece a leitores acesso a obras seriadas, perfis e interação comunitária. O público inclui quadrinistas, ilustradores, roteiristas, coloristas, letristas e leitores interessados em narrativas visuais.

A cópia auditada representa um MVP local com aplicação web, API e persistência relacional. O diferencial está no fluxo entre projeto em desenvolvimento, chamado vinculado, manifestação de interesse, equipe derivada de aceites, contato por DM e eventual ligação com obra publicada. Pulso, leitura vertical e Radar complementam esse percurso. Jornada é uma visão derivada de marcos. O histórico registra uma execução local anterior. Nesta auditoria, build e verificações estáticas passaram, e a consulta ao banco não foi concluída.

## Arquitetura e fluxo de dados

1. `main.tsx` monta a SPA React e carrega estilos. `App.tsx` orquestra sessão, tela ativa, seleção de obra/capítulo e operações compartilhadas. A navegação principal é por estado, mesmo com BrowserRouter no bootstrap.
2. Uma ação do usuário aciona o componente e a camada de serviço ou utilitário. `services/api.ts` usa fetch, JSON e Bearer quando há token. Na configuração padrão o Vite encaminha `/api` para o Express em loopback.
3. O Express aplica CORS e parsers, seleciona rota e, onde exigido, verifica JWT, autoria, papel e condições da operação.
4. A rota consulta ou escreve pelo Prisma, com transação em operações selecionadas. MySQL/MariaDB mantém tabelas, unicidades e chaves estrangeiras. O handler devolve dados mapeados ou erro.
5. A SPA atualiza estado e mostra confirmação, erro ou estado vazio conforme o fluxo. Componentes de mapa conversam também com serviços externos pelo navegador.

## Tecnologias e versões

Versões dos lockfiles/manifests dos subprojetos. O ambiente de verificação usou Node 24.14.1 e npm 11.11.0.

| Área | Versões e função |
| --- | --- |
| Frontend | React e ReactDOM 18.3.1, Vite 6.3.5 e plugin React 4.7.0, TypeScript 5.9.3, Tailwind CSS 3.4.19 e CSS do produto |
| Componentes | Lucide 0.487.0, Sonner 2.0.7, primitivas Radix com versões por pacote |
| Navegação e mapa | React Router DOM 7.15.0, Leaflet 1.9.4 e React Leaflet 4.2.1 |
| Backend | Express 5.2.1, TypeScript 6.0.3, ts-node 10.9.2 e Nodemon 3.1.14 |
| Acesso a dados | Prisma CLI e Client 5.22.0, provider mysql |
| Segurança e ambiente | bcryptjs 3.0.3, jsonwebtoken 9.0.3, cors 2.8.6, dotenv 17.4.2 |
| Servidor de dados | MariaDB 10.4.32 no registro de 21/10. Versão ativa sem confirmação nesta rodada |

## Organização da cópia

| Caminho | Responsabilidade |
| --- | --- |
| `reticula71-frontend/src/components/` | Telas, modais, navegação e primitivas UI |
| `reticula71-frontend/src/services/`, `src/utils/` | Acesso REST, interações, DMs e geocodificação |
| `reticula71-frontend/src/styles/`, `src/assets/` | CSS editorial, layouts e imagens de identidade |
| `reticula71-frontend/vite.config.ts` | Servidor dev, proxy e plugin React |
| `reticula71-backend/src/server.ts` | Express, middleware, saúde e montagem de roteadores |
| `reticula71-backend/src/routes/` | Handlers de auth, dados sociais/editoriais e módulos criativos |
| `reticula71-backend/prisma/` | Schema e migrations |
| `reticula71-backend/scripts/`, `tmp/` | Smoke HTTP e script pontual de comentário |
| `scripts/start.cjs`, scripts da raiz | Inicialização e parada local para Windows |
| `AGENTS.md`, `CONTEXTO_RETICULA71.md`, `LEIA-ME_RETICULA71.md` | Orientações, histórico técnico e guia local |

A raiz tem manifesto próprio, sem workspaces ou scripts de execução. Os dois subprojetos têm lockfiles independentes. O cliente antigo em `generated/prisma` fica fora da cadeia atual. Axios e outras bibliotecas listadas em manifesto não são evidência de integração em uso.

## Dependências operacionais e apresentação

- MySQL ou MariaDB disponível para API. O health consulta `SELECT 1`.
- Internet para tiles OpenStreetMap, geocodificação Nominatim e imagens externas usadas como fallback. Ícones Leaflet podem vir de CDN. A listagem Radar carrega da API local.
- Mídia passa como data URLs no JSON e ocupa espaço no banco. Apresente limites de arquivo e requisição, e diferencie contagem de visualizações de progresso de leitura.
- Use dois papéis de conta para explicar autorização e duas contas de artista para demonstrar Colab. O vínculo de obra é uma ação explícita. O Radar registra interesse local e a Jornada deriva etapas dos dados.
