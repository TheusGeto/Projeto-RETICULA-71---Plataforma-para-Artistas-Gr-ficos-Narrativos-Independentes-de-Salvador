# Segurança, testes e manutenção

## A. Mecanismos implementados

| Controle | Evidência |
| --- | --- |
| Login e senha | `reticula71-backend/src/routes/auth.ts` aplica bcryptjs custo 10, comparação de hash, validações básicas, JWT com expiração de 7 dias e alteração de credenciais condicionada à senha atual |
| Proteção e autorização | Bearer nas rotas indicadas em 04. `creative.ts` carrega conta e verifica papel/autoria em operações específicas. Perfil, configurações e obra têm checagens de titularidade |
| Sessão local | `reticula71-frontend/src/services/api.ts` usa token em localStorage. App recupera a sessão por /auth/me e remove o estado local no logout |
| Minimização do DTO | `data.ts` usa mapUser para omitir email e nome civil de respostas públicas, reservando os campos à própria sessão. Senha em hash não integra o DTO |
| Privacidade de DMs | `data.ts` restringe consultas aos participantes e respeita `settings.data.privacy.allowMessages` ao enviar nova mensagem |
| Origem e rede | `server.ts` exige segredo de ambiente, permite origens locais na porta 5173 e escuta apenas em loopback. CORS restringe acesso de navegadores por origem |
| Mapa e consentimento | `Explore.tsx` monta mapa com `userVisible={false}`. O caminho atual não solicita posição pessoal automaticamente. `MapComponent.tsx` tem caminho de geolocalização condicionado à visibilidade e à permissão do navegador |
| Integridade | PKs, FKs, unicidades e cascatas. Transação para atualização composta da obra/capítulos e para candidatura/decisão junto com seus avisos |
| Tratamento de erros | Handlers devolvem status e JSON; `creative.ts` centraliza tratamento. Logs locais via console e redirecionamento do lançador |

## B. Controles parciais e lacunas

- **Upload.** Cadastro aceita JPG/PNG/WebP até 2 MB, edição de perfil controla avatar até 2 MB e banner até 5 MB, capa de projeto até 2 MB, publicação até 8 MB por arquivo nos handlers correspondentes. A página inicial de obra permite imagem ou PDF, mas o leitor renderiza imagens. Seletores de mídia usam filtros de imagem/vídeo. A API aceita JSON/URL encoded até 25 MB e recebe strings, com validação de MIME e tamanho por campo incompleta. Base64 aumenta volume. Fontes: Register, EditProfile, CreativeHub, PublishNew, Reader e server.ts.
- **Sessão.** Token em localStorage pode ser lido por script executado na origem. Logout local e alteração de senha não revogam tokens previamente emitidos. Há literais de fallback em dois módulos, embora o servidor principal exija configuração. Sem refresh/revogação, verificação de email, rate limit, MFA ou recuperação de senha encontrados.
- **Validação.** Há controles de entrada, autoria, tamanho e enum em caminhos específicos. Algumas rotas legadas delegam tipo/tamanho ao ORM, devolvem 500 para entradas inválidas ou não checam visibilidade do alvo em mutações/contagens alternativas. Ver 09 para a rota de visualização.
- **Erros e logs.** Erros de ORM vão ao console em handlers legados. Atualização de perfil pode devolver detalhes com NODE_ENV=development. Não foi constatada política de filtragem, auditoria estruturada ou retenção de logs.
- **Proteção de dados.** Perfil público da API pode incluir localização textual, gênero, redes e descrição definidos na conta. Ausência de pin pessoal no Radar reduz uma forma de exposição. Pedidos de geocodificação de eventos/oportunidades enviam a busca de endereço ao Nominatim. Ainda precisam ser definidos aviso de privacidade, finalidade, retenção, acesso, correção, exclusão/exportação, governança e base legal. As medidas identificadas não comprovam conformidade com a LGPD.
- **Integridade operacional.** Contadores de seguidores, curtidas e visualizações e a sequência mensagem/aviso têm operações independentes. Falha intermediária ou concorrência pode deixar estado divergente. Interações polimórficas não têm FK de alvo.

## Verificações desta auditoria em 11/11/2026

Node 24.14.1 e npm 11.11.0. Os comandos usaram dependências já instaladas.

| Diretório | Comando ou operação | Resultado |
| --- | --- | --- |
| reticula71-backend | `node node_modules/typescript/bin/tsc --noEmit --pretty false` | Saída 0, sem diagnósticos |
| reticula71-frontend | `node node_modules/typescript/bin/tsc --noEmit --pretty false` | Saída 0, sem diagnósticos |
| reticula71-backend | `node node_modules/prisma/build/index.js validate` | Saída 0, schema válido |
| reticula71-frontend | `npm run build -- --outDir <pasta-temporária-externa>` | Saída 0. Vite 6.3.5, 1.696 módulos, JS principal 584,82 kB minificado / 165,37 kB gzip. Avisos de chunk >500 kB, base Browserslist desatualizada e saída externa não esvaziada |
| reticula71-backend | Node com Prisma, leitura de nome da URL e tentativa de `SELECT DATABASE(), VERSION()` | Nome configurado conferido como reticula71_db. `PrismaClientInitializationError`. Metadados de tabelas/migrations ficaram sem resultado |
| Ambos | Lint e testes unitários | Nenhum script lint/test nos manifests; nenhuma suíte de execução identificada nas fontes |
| reticula71-backend | `node scripts/smoke.cjs` | Lido, não executado nesta auditoria. Cria contas e conteúdo, testa HTTP e limpa registros. Requer API/banco de teste compatível |
| reticula71-backend | `tmp/test_comment.js` | Não executado. Script pontual de escrita, conforme AGENTS.md |
| Navegador | Fluxos, responsividade e capturas | Não executados nesta rodada. Sem evidência visual atual |

O contexto registra um smoke anterior com 44 verificações em 21/10 e inspeções anteriores no navegador. A auditoria presente não reproduziu esses resultados. Os avisos de build são dados da compilação, sem medição de latência ou desempenho percebido.

## C. Manutenção e melhorias propostas

1. Em ambiente autorizado de teste, automatizar regressões de papéis, privacidade de rascunho, ordem das rotas, consistência concorrente e links entre projeto/obra. Testar teclado, leitor de tela e navegadores-alvo.
2. Centralizar validação de DTOs e checagem de alvo, distinguir 400/403/404/409 e limitar tamanho/tipo de mídia do lado servidor. Avaliar migração de mídia somente como evolução aprovada e versionada.
3. Para implantação, revisar TLS, sessão/revogação, segredos, limitação de tentativas, logging com filtragem, política de retenção e gestão de incidentes. Adotar paginação, teste de carga e monitoramento antes de declarar níveis de serviço.
4. Manter versões, lockfiles e migrations revisáveis. Validar mudanças em clone de teste e checar drift antes de atualizar o ambiente de demonstração.
5. Histórico de 21/10 registra dump verificado e cópia fria anterior à transformação. Para rotina futura, gerar backup lógico criptografado, registrar integridade e retenção, guardar fora da instância e restaurar periodicamente em banco isolado. Em falha, identificar ambiente, preservar evidência, restaurar snapshot em destino separado, checar migrations/health e validar fluxos antes de trocar a conexão. Sem periodicidade ou restauração corrente comprovada nesta auditoria.
