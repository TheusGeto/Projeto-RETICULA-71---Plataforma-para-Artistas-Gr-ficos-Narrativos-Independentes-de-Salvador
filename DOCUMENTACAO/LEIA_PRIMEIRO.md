# Leia primeiro — auditoria técnica da Retícula 71

Material de referência para a documentação acadêmica do SENAI, curso Técnico em Desenvolvimento de Sistemas, 2026.2. Responsável único pelo projeto: Matheus Gabriel de Alcantara Oliveira. Auditoria da árvore local em 11/11/2026.

O código sustenta um MVP com acesso por email, comunidade e publicação serializada, Projetos, Colab com aceite e equipe derivada, DMs, Radar e Jornada enxuta. O inventário registra **18 modelos Prisma** e **48 declarações de rotas HTTP**, incluindo uma rota legada encoberta e duas rotas diretas do servidor. Typecheck dos dois subprojetos, validação do schema e build frontend passaram. O build emitiu avisos, detalhados em 07.

## Ordem de leitura e arquivos

| Arquivo | Uso |
| --- | --- |
| [LEIA_PRIMEIRO.md](LEIA_PRIMEIRO.md) | Índice e cuidados na elaboração acadêmica |
| [01_RELATORIO_GERAL.md](01_RELATORIO_GERAL.md) | Produto, arquitetura, versões e organização |
| [02_FUNCIONALIDADES_E_REQUISITOS.md](02_FUNCIONALIDADES_E_REQUISITOS.md) | Módulos, estados, requisitos e regras |
| [03_BANCO_DE_DADOS.md](03_BANCO_DE_DADOS.md) | Dicionário de dados, constraints, migrations e DER |
| [04_API_E_BACKEND.md](04_API_E_BACKEND.md) | Inventário HTTP, contratos e permissões |
| [05_INTERFACE_E_MANUAL.md](05_INTERFACE_E_MANUAL.md) | Telas e instruções de uso |
| [06_INSTALACAO_E_EXECUCAO.md](06_INSTALACAO_E_EXECUCAO.md) | Ambiente, configuração e operação local |
| [07_SEGURANCA_TESTES_MANUTENCAO.md](07_SEGURANCA_TESTES_MANUTENCAO.md) | Controles, lacunas, resultados de comandos e manutenção |
| [08_DIAGRAMAS_E_CASOS_DE_USO.md](08_DIAGRAMAS_E_CASOS_DE_USO.md) | Diagramas Mermaid e casos de uso |
| [09_PENDENCIAS_E_EVIDENCIAS.md](09_PENDENCIAS_E_EVIDENCIAS.md) | Matriz de evidências, divergências e estado Git |
| [10_RESUMO_PARA_A_BANCA.md](10_RESUMO_PARA_A_BANCA.md) | Roteiro técnico e perguntas da banca |

## Informações a preservar no texto final

- Cadastro ativo por email. O código atual de DM recarrega ao abrir ou enviar, apesar de o guia histórico registrar polling. A rota alternativa de conversas é encoberta, enquanto a lista principal usa GET /messages.
- Interesse do Colab é candidatura real, com decisão e efeito na equipe. Interesse do Radar é um registro local. Rótulos e mocks de protótipos não constituem persistência.
- Projeto e obra têm tabelas distintas, com vínculo opcional. A rota de visualização merece revisão por potencial exposição de rascunho. A aceitação de PDF no formulário e a renderização com img também divergem.
- O nome configurado é reticula71_db. A consulta de metadados falhou, portanto versão ativa, tabelas físicas, drift e migrations aplicadas precisam ser confirmados no ambiente da apresentação.
- A evidência atual é leitura de código e checagem estática/build. Testes com escrita, uso em navegador, acessibilidade, desempenho, disponibilidade e piloto externo ficaram sem verificação nesta auditoria. Sem capturas anexas.

## Fontes de evidência

- Backend: `reticula71-backend/src/server.ts`, `src/routes/auth.ts`, `src/routes/data.ts` e `src/routes/creative.ts`.
- Persistência: `reticula71-backend/prisma/schema.prisma`, `prisma/migrations/` e `scripts/smoke.cjs` no backend.
- Frontend: `reticula71-frontend/src/App.tsx`, `src/services/api.ts`, `src/components/`, `src/utils/`, `src/styles/` e `vite.config.ts`.
- Ambiente e histórico: lockfiles dos dois subprojetos, `scripts/start.cjs`, `LEIA-ME_RETICULA71.md`, `AGENTS.md` e `CONTEXTO_RETICULA71.md`.
- A fonte auditada inclui mudanças locais preexistentes. Confira 09 antes de usar o hash Git como identificador da implementação demonstrada.
