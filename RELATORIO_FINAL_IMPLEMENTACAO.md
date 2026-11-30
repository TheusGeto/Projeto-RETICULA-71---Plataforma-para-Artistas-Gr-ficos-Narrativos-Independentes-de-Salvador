# Relatório final de implementação da Retícula 71

| Identificação | Registro |
| --- | --- |
| Sistema | Retícula 71 |
| Responsável único | Matheus Gabriel de Alcantara Oliveira |
| Instituição, curso e período | SENAI · Técnico em Desenvolvimento de Sistemas · 2026.2 |
| Foco inicial | Criadores independentes de narrativas visuais de Salvador, Bahia |
| Data de consolidação | 11/11/2026 |
| Referência Git | Branch `master`, HEAD `2a13bc3c30fb1a517fc5d362633cbdf1b4391d12` |

A implementação evoluiu a base AxéLab para um MVP web local. O principal fluxo conecta um projeto em desenvolvimento a um chamado de colaboração, à formação de equipe e à publicação de uma obra. A plataforma também oferece leitura vertical, interação comunitária, mensagens e descoberta de oportunidades. O relatório usa o código da árvore de trabalho para identificar o escopo entregue, o contexto para reconstruir a cronologia e os registros de execução para apresentar resultados de testes. O histórico Git disponível contém um commit de preservação da base. Há alterações locais rastreadas e não rastreadas posteriores a esse commit, incluindo parte substancial da implementação Retícula 71. Por isso, o hash identifica a base preservada, e a cronologia posterior depende dos registros datados.

## 1. Cronologia e relatório de execução

| Data ou referência | Etapa | Resultado registrado |
| --- | --- | --- |
| Base anterior | Reaproveitamento do AxéLab | Interface React, API Express, autenticação e base social/editorial forneceram o ponto de partida. O trabalho preservou os contratos que ainda tinham consumidores. |
| 13/10/2026 | Diagnóstico de código, schema e materiais | Foram identificadas divergências entre o planejamento e a base técnica, problemas de permissões e persistência e três diagnósticos TypeScript no frontend. O build Vite da base passou com aviso de tamanho. |
| 21/10/2026 | Preservação e estabilização | Git local recebeu o commit de preservação. O seletor de capítulos passou a usar os capítulos reais, com tratamento de seleção inválida. Foram corrigidas referências de comentários que impediam o typecheck. |
| 21/10/2026 | Migração incremental e execução local | O histórico registra backup lógico, cópia fria e cópia de dados de `reticula71` para `reticula71_db`, com conferência de contagens antes das migrations. Duas migrations de outubro foram aplicadas ao banco separado. O lançador Windows passou a verificar banco, API e frontend e a tratar portas ocupadas. |
| 21/10/2026 | Implementação e integração do MVP | Projetos, Colab, candidaturas, equipe derivada, avisos e interesses no Radar foram ligados à API e ao banco. Publicação, capítulos, rascunhos, mensagens e perfil receberam correções e integrações. |
| 21/10/2026 | Refinamento visual e verificação | O feedback sobre a primeira proposta orientou a identidade editorial com logos oficiais, cor e retículas. O histórico registra inspeções de navegação, criação de projeto e chamado e verificação visual em larguras de 390 e 1.440 px. |
| 11/11/2026 | Auditoria documental | A árvore de trabalho foi inventariada em 11 arquivos Markdown, incluindo 33 requisitos, 18 modelos Prisma e 48 declarações de rotas HTTP. Foram executados dois typechecks, validação de schema e build. A consulta de metadados do banco ficou sem resultado. |

### Componentes construídos

- **Frontend.** SPA em React 18, Vite, TypeScript, Tailwind e CSS do produto. `reticula71-frontend/src/App.tsx` coordena sessão e telas. `src/services/api.ts` envia requisições REST com JSON e token quando aplicável. A navegação combina barra superior, menu lateral no desktop e navegação inferior no celular.
- **Backend.** Node.js e Express em TypeScript, com Prisma 5.22. `reticula71-backend/src/server.ts` configura CORS local, parsing, health e rotas. `src/routes/auth.ts` trata acesso e conta, `data.ts` reúne dados editoriais e sociais e `creative.ts` concentra os módulos de criação e colaboração.
- **Banco.** Schema Prisma com provider MySQL. O ambiente histórico usou MariaDB 10.4.32. A migration `202610210001_reticula71` introduz projetos, chamados, interesses, notificações e interesses do Radar, adiciona coordenadas e reconcilia visualizações. A `202610210002_event_image` amplia o campo de imagem de evento. A configuração auditada aponta para `reticula71_db`. A versão ativa e o estado físico das tabelas seguem pendentes de confirmação.
- **Autenticação.** Cadastro e login por email e senha, papéis Artista e Leitor (`artist` e `fan`), hash bcryptjs e JWT com validade de sete dias. A API verifica autoria e papel nas operações restritas. As configurações permitem alterar credenciais com a senha atual e bloquear novas mensagens recebidas.

## 2. Escopo planejado e escopo entregue

| Frente do planejamento | Entrega observada | Cobertura |
| --- | --- | --- |
| Acesso, perfil e portfólio | Conta por email, dois papéis, edição de perfil, conteúdo publicado, salvos e seguimento | Caminho principal integrado. Avatar escolhido no cadastro ainda precisa ser salvo pelo editor após login. Compartilhamento é local |
| Pulso e comunidade | Feed de obras e posts reais, pesquisa, Histórias, curtidas, comentários, favoritos e seguidores | Integrado no recorte de obras e posts. Eventos e chamados têm seções próprias |
| Projetos | Título, sinopse, gênero, etapa, progresso manual, capa, processo, capítulos planejados e vínculo opcional com obra própria | Integrado. Sem edição compartilhada ou gestão autônoma de membros |
| Colab | Abertura/encerramento/reabertura de chamado, manifestação única por candidato, aceite/recusa, avisos, contato e equipe derivada | Integrado. O aceite compõe a equipe exibida; edição permanece reservada ao dono |
| Publicação e leitura | Obra serial, rascunho, capítulo com páginas ordenadas, leitura vertical e sincronização transacional de capítulos | Integrado para imagens. PDF e progresso de leitura salvo ficam pendentes |
| Mensagens | DMs textuais via HTTP, histórico bilateral e preferência de recebimento | Integrado no escopo textual. A tela atual carrega na abertura, troca de interlocutor e após envio. A atualização periódica aparece no histórico e não foi localizada no código auditado |
| Radar | Lista de eventos, vagas, editais e concursos, mapa opcional e registro de interesse | Integrado no recorte local. Interesse fica na conta. Presença ou inscrição dependem de ação externa |
| Jornada Criativa | Quatro marcos derivados de bio, projeto, chamado e obra, com atalhos para as seções | Entregue no recorte enxuto. Trilhas avançadas, histórico dedicado e certificados ficam fora desta versão |
| Notificações, onboarding e acessibilidade | Avisos persistidos para Colab e DMs, orientação no cadastro, foco, nomes acessíveis e controles de teclado em telas selecionadas | Parcial. Faltam cobertura de categorias, orientação guiada e avaliação assistiva |
| Implantação e expansão | Execução privada com lançador e guia de instalação | Piloto externo, implantação pública, operação territorial ampliada e cobrança seguem como evolução |

### Contagem dos requisitos funcionais

A contagem aplica os estados do inventário [02_FUNCIONALIDADES_E_REQUISITOS.md](DOCUMENTACAO_PARA_CHATGPT/02_FUNCIONALIDADES_E_REQUISITOS.md) a 33 IDs únicos. Considera-se implementado o caminho integrado no recorte descrito pelo RF. O registro de um RF como implementado admite limitações específicas e tem alcance diferente de aprovação em teste ponta a ponta.

| Estado | IDs | Quantidade | Percentual dos 33 RFs |
| --- | --- | ---: | ---: |
| Implementados no recorte documentado | RF001–RF024, RF026 e RF031 | 26 | 78,8% |
| Parcialmente implementados | RF025, RF027, RF028 e RF029 | 4 | 12,1% |
| Ausentes como fluxo operacional | RF030, RF032 e RF033 | 3 | 9,1% |
| **Total** | **RF001–RF033** | **33** | **100,0%** |

RF032 entra uma vez na categoria ausente porque mede presença ou candidatura externa. Seu modal legado é simulado, e o interesse persistido do Radar já está contabilizado em RF020. RF030 representa OAuth, enquanto RF033 agrupa recuperação, denúncia e administração, entre outras ausências indicadas no inventário. A cobertura com algum caminho implementado é **30/33 (90,9%)**, incluindo os quatro parciais. A cobertura estrita de **26/33 (78,8%)** usa a mesma base e conta somente os integrados.

## 3. Verificações técnicas e indicadores

### Execuções registradas

| Data | Verificação | Resultado e interpretação |
| --- | --- | --- |
| 13/10/2026 | Typecheck inicial, backend e frontend | Backend aprovado. Frontend reprovado com três diagnósticos em App e Reader. Esses diagnósticos ocorreram em uma execução do verificador |
| 13/10/2026 | Prisma validate e build Vite | Ambos aprovados no diagnóstico. O build passou mesmo com falha de tipos no frontend |
| 21/10/2026 | Typecheck, build e Prisma validate após estabilização e integração | Aprovações registradas no contexto, com aviso de chunk no build |
| 21/10/2026 | Smoke HTTP em `reticula71_db` | O contexto registra **44 checagens HTTP aprovadas e nenhuma falha registrada** na execução concluída. O contador do script mede respostas com status esperado. Há asserções adicionais sem contador separado |
| 21/10/2026 | Inspeção manual | O histórico registra login, projeto, chamado, navegação, layout em duas larguras e inicialização em diferentes estados dos serviços. Sem contagem consolidada de casos manuais |
| 11/11/2026 | Typecheck backend e frontend | **2 aprovados, 0 reprovados**, saída 0 |
| 11/11/2026 | Prisma validate | **1 aprovado, 0 reprovados**, saída 0. Validação do arquivo schema |
| 11/11/2026 | Build frontend | **1 aprovado, 0 reprovados**, saída 0. 1.696 módulos, JS principal de 584,82 kB minificado e 165,37 kB gzip. Avisos de chunk acima de 500 kB, dados Browserslist desatualizados e saída externa preservada |
| 11/11/2026 | Consulta de metadados | A tentativa de leitura com Prisma falhou na inicialização do cliente. O nome configurado foi identificado e a versão ativa, o drift e as migrations aplicadas ficaram sem confirmação |
| Consolidação deste relatório | Smoke, suíte unitária e testes manuais novos | **0 executados nesta etapa documental**. O smoke cria e remove dados, e a inspeção consultou o registro anterior. Os manifests não oferecem script de testes unitários |

Em 11/11, **4/4 checagens de compilação, tipos e schema passaram**. A falha de consulta de metadados está registrada separadamente, como verificação de ambiente. O smoke histórico cobre autenticação, papéis, autoria, rascunhos, capítulos, candidatura, DMs, privacidade, interações e Radar. Uma resposta esperada 401 ou 403 conta como sucesso do caso de teste de acesso. Não há evidência de cobertura percentual de código.

### Metas do Plano de Projeto e resultado

As metas abaixo são as referências acadêmicas registradas na seção 9 de `CONTEXTO_RETICULA71.md`. As metas comerciais divergentes do Plano de Negócios ficam fora desta comparação.

| Indicador | Meta ou método | Resultado |
| --- | --- | --- |
| Entregas no prazo | ≥90%, entregas concluídas até a data prevista ÷ total de entregas planejadas | **Não medido**. Há cronograma por períodos e marcos datados, sem registro completo de aceite e data real para cada entrega |
| Escopo entregue | ≥85%, itens planejados concluídos ÷ total de itens planejados | **Não medido para a meta original**. Falta correspondência formal entre a lista planejada e os 33 RFs auditados. No inventário atual, 26/33 integrados (78,8%) e 30/33 com alguma cobertura (90,9%). Esses percentuais têm outro denominador |
| Bugs críticos abertos | Meta 0 | **Não medido como total**. Há um achado prioritário de privacidade no código, sem reprodução HTTP ou classificação formal. Falta triagem de severidade e reteste para certificar a meta |
| Disponibilidade | ≥99%, tempo disponível ÷ tempo monitorado | **Não medido**. Health local é diagnóstico pontual. Não há janela monitorada |
| Ativação de criadores | ≥45%, novos criadores com primeiro projeto ÷ novos cadastros elegíveis | **Não medido**. Faltam coorte e janela verificadas |
| Retenção mensal | ≥35%, usuários ativos que retornam ÷ ativos do mês anterior | **Não medido**. Faltam série temporal e definição operacional aplicada |
| Qualidade da compilação | Typechecks, validação Prisma e build com saída 0 | **4/4 aprovados** na auditoria de 11/11. Avisos do build permanecem |
| Smoke de integração | Checagens HTTP com status esperado no ambiente histórico | **44 aprovadas, 0 falhas registradas** em 21/10. Sem nova execução nesta etapa |
| Horas realizadas, usuários ativos e resultados financeiros | Registros de trabalho, telemetria e resultados reais | **Não medido**. Estimativas do plano, dados históricos da cópia e cenários simulados não compõem esses resultados |

### Leitura do cronograma

O plano de 12 semanas situa os conceitos e requisitos entre 21/09 e 16/10, identidade entre 19/10 e 30/10, backend até 13/11, Projetos/Colab até 20/11, integração de publicação e comunidade até 27/11, testes entre 23/11 e 04/12 e preparação final até 11/12. A execução documentada de 21/10 demonstra avanços em identidade, banco, Projetos, Colab e integração antes do fim das respectivas janelas. A auditoria documental e as checagens de 11/11 dão evidência adicional de implementação. Percentual de pontualidade, encerramento das etapas de implantação e data efetiva da apresentação permanecem sem comprovação.

## 4. Bugs, limitações e pendências

| Prioridade para verificação | Achado | Estado da evidência |
| --- | --- | --- |
| Alta, privacidade de rascunhos | `POST /api/works/:id/views` busca obra por ID e retorna DTO com capítulos sem conferir se o rascunho pertence ao solicitante. A listagem normal aplica filtro de autoria | Achado de código em `src/routes/data.ts`. Reproduzir em ambiente isolado com contas distintas e atribuir severidade antes de declarar a meta de zero críticos |
| Alta, prontidão da demonstração | A auditoria não confirmou conexão com a base de execução | Validar health, metadados e fluxo principal com dados autorizados antes da banca |
| Média, PDF | O formulário inicial aceita PDF, mas o leitor usa imagens para exibir páginas | Incompatibilidade identificada por inspeção. Demonstração de leitura pode usar páginas em imagem |
| Média, consistência | Curtidas, seguidores e views atualizam registros e contadores em operações separadas. Envio de DM e aviso também têm etapas independentes | Risco de divergência sob concorrência ou falha intermediária. Falta ensaio dirigido |
| Média, contrato de mensagens | `GET /api/messages/conversations` fica encoberta pela rota dinâmica. A interface usa `GET /api/messages`. O guia antigo descreve polling ausente no código atual | Evidência estática em `data.ts` e `ChatWindow.tsx`. O caminho principal de DMs continua integrado |
| Média, alcance de mídia e segurança | Limite total de 25 MB no corpo, mídia em base64, validação desigual, sessão sem revogação imediata e falta de proteção avançada de acesso | Limitações de arquitetura e operação identificadas na auditoria |
| Média, acessibilidade e serviços externos | Cobertura assistiva ainda parcial. Tiles e geocodificação dependem de rede e dados com coordenadas | Sem teste novo de acessibilidade, desempenho ou disponibilidade |

## 5. Desafios e lições aprendidas

- **Evoluir a base sem perder dados.** O clone autorizado, o backup verificado e as migrations incrementais reduziram o risco de aplicar mudanças ao original. O histórico de `work_views` mostra a importância de provisionar schema em migrations e conferir drift antes de atualizar uma base existente.
- **Manter projeto e publicação distintos.** Projeto permite planejar, abrir chamados e acompanhar o trabalho antes de existir uma obra. O vínculo opcional preserva o ciclo editorial e simplifica as regras de autoria.
- **Proteger contratos ponta a ponta.** O formulário, o payload, o handler e o banco precisam concordar. A sincronização de capítulos preserva IDs e usa transação. O avatar do cadastro e o PDF ilustram casos em que aceitar uma entrada na interface não garante que ela seja salva ou exibida.
- **Validar regras no servidor e por caminhos alternativos.** Ocultar botão e filtrar listagem ajudam a experiência. É preciso aplicar a mesma autorização em endpoints de ação, como visualização. Candidatura única e decisões com aviso usam restrições e transações para fortalecer integridade.
- **Separar evidências de qualidade.** Vite gera o bundle, TypeScript verifica tipos, Prisma validate confere o schema e o smoke cobre respostas e efeitos em um ambiente específico. A falha inicial do typecheck com build aprovado torna essa distinção concreta.
- **Usar o Codex com revisão humana.** O histórico registra apoio no diagnóstico, na estabilização, na documentação e nas checagens. Matheus definiu escopo, autorizou a separação do banco, orientou a identidade e manteve a responsabilidade pelo projeto. Registros datados e revisão de resultados permitem distinguir código, hipótese, simulação e teste efetivo.
- **Organizar um projeto individual por dependências.** Preservação e estabilização precederam a expansão. Projetos e Colab receberam prioridade, enquanto Jornada ficou enxuta. Para futuras etapas, registrar aceite, data e vínculo entre requisito e evidência torna possível calcular pontualidade e escopo com a mesma base do plano.

## 6. Melhorias futuras priorizadas

1. **Privacidade e regressão do caminho crítico.** Reproduzir e tratar visibilidade de rascunhos na rota de visualizações. Conferir papéis, autoria, acesso aos capítulos, alterações concorrentes e consistência de notificações. Usar banco de testes autorizado, revisar backup e testar restauração isolada.
2. **Acessibilidade e confiabilidade de uso.** Testar teclado, leitores de tela, ordem de foco, contraste, nomes acessíveis e estados de erro em celular e desktop. Completar notificações por categorias, navegação ao contexto e preferências. Avaliar atualização de DMs e estado de leitura.
3. **Publicação de PDF e desempenho.** Definir se o PDF será exibido no navegador ou convertido em páginas, validar formato e tamanho no servidor e testar leitura em celular. Medir latência, consultas, carga, tamanho de mídia e comportamento do leitor antes de estabelecer metas de desempenho.
4. **Jornada Criativa ampliada.** Validar se os criadores precisam de metas, marcos personalizados, histórico de progresso e apoio de portfólio antes de modelar novas trilhas ou ferramentas.
5. **Piloto e expansão territorial.** Após estabilizar o recorte de Salvador, definir ambiente, consentimento, curadoria de oportunidades, retenção de dados e instrumentação. Usar observações do piloto para avaliar expansão para outras cidades.

## 7. Entregas para a banca

- **Aplicação local:** interface Retícula 71, API REST, integração Prisma/MySQL, autenticação e fluxo integrado de projeto, chamado, candidatura, equipe e obra.
- **Demonstração:** com dois artistas, criar projeto, publicar chamado, enviar interesse, aceitar e abrir conversa. Vincular uma obra com páginas em imagem e mostrar a leitura com conta Leitor. Encerrar mostrando Radar, Jornada e notificações.
- **Operação e manutenção:** `Iniciar Reticula 71.cmd`, `scripts/start.cjs`, `LEIA-ME_RETICULA71.md`, schema, três migrations versionadas e script de smoke.
- **Documentação:** [índice da auditoria](DOCUMENTACAO_PARA_CHATGPT/LEIA_PRIMEIRO.md), [resultados técnicos](DOCUMENTACAO_PARA_CHATGPT/07_SEGURANCA_TESTES_MANUTENCAO.md), [evidências e pendências](DOCUMENTACAO_PARA_CHATGPT/09_PENDENCIAS_E_EVIDENCIAS.md), [resumo para a banca](DOCUMENTACAO_PARA_CHATGPT/10_RESUMO_PARA_A_BANCA.md) e `DOCUMENTACAO_TECNICA_RETICULA71.zip`.

A apresentação pode sustentar a implementação do MVP local com o código e os resultados datados. Para demonstrar persistência na instalação atual, confirme a conexão e repita o roteiro no ambiente de apresentação. A conclusão documental registra como “não medido” todo indicador sem dados verificáveis.
