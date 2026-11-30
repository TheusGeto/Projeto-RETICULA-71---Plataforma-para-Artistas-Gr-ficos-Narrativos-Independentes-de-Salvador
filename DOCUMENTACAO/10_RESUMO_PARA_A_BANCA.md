# Resumo para a banca

**RETÍCULA 71** · Matheus Gabriel de Alcantara Oliveira · SENAI · Técnico em Desenvolvimento de Sistemas · 2026.2.

A Retícula 71 reúne organização de projetos criativos, formação de equipe, publicação de narrativas visuais e acesso a oportunidades. O foco inicial é Salvador. Uma pessoa pode planejar uma obra antes da primeira página, encontrar colaboradores no Colab, conversar e vincular o resultado à obra publicada para a comunidade.

## Arquitetura em linguagem de apresentação

A interface é uma aplicação web React. Ela organiza telas e mantém a sessão, carrega listas e envia ações como JSON pela API REST. Vite agiliza o desenvolvimento e gera o build estático. TypeScript documenta os formatos usados no código e verifica inconsistências de tipo durante o desenvolvimento.

O Node.js executa o servidor Express. O Express organiza as rotas, recebe pedidos, verifica autenticação e regras de acesso e devolve JSON. O Prisma traduz as operações para o banco relacional. O MySQL/MariaDB sustenta os vínculos entre usuários, projetos, chamados e obras, com chaves, unicidade e migrations revisáveis. Transações protegem operações como sincronização de capítulos e decisão de candidatura com aviso.

Ao entrar, a pessoa envia email e senha. O servidor compara a senha com hash bcrypt e emite um JWT com validade de sete dias. Nas próximas requisições privadas, o navegador envia o token em Authorization. O backend verifica identidade e, conforme a operação, papel e autoria.

## Caminho de demonstração

1. Entre com conta Artista e mostre o perfil. Crie um projeto e explique etapa, progresso e capítulos planejados.
2. Abra chamado com função e responsabilidades. Em outra conta Artista, envie interesse. Retorne à conta proprietária, aceite e mostre o integrante na equipe.
3. Abra DM pelo chamado. Explique que cada mensagem segue pela API e o histórico é atualizado ao abrir a conversa ou após envio.
4. Publique uma obra com imagens de capítulo, volte ao projeto para vincular e abra a leitura. Mostre como leitor interage no Pulso.
5. Mostre o Radar como agenda e listagem de eventos/oportunidades. Abra o mapa se estiver disponível. Mostre a Jornada e os avisos como apoio ao caminho principal.

## Perguntas técnicas

| Pergunta | Resposta |
| --- | --- |
| Qual é a diferença entre projeto e obra? | Projeto organiza o trabalho em andamento. Obra representa o conteúdo disponível para leitura quando publicado. O vínculo entre ambos é opcional e único |
| Como entra um colaborador? | Outro artista manifesta interesse em chamado aberto e vigente. A pessoa responsável aceita ou recusa. Aceitos compõem a equipe exibida pelo projeto |
| Um colaborador pode editar? | A edição está vinculada ao proprietário. Aceitar um interesse acrescenta o nome e a função à equipe exibida |
| O que o leitor pode fazer? | Consultar obras, perfis, projetos, Radar, interagir com a comunidade e trocar mensagens, conforme preferências. O servidor reserva a criação de obras e projetos e as candidaturas do Colab ao papel Artista |
| Como ficam os capítulos? | Cada capítulo guarda páginas ordenadas em JSON serializado. Atualizar a obra sincroniza capítulos em transação e mantém IDs existentes quando reconhecidos |
| Onde ficam as mídias? | A interface envia data URLs no JSON e a persistência usa campos de texto. A API limita o corpo total e o frontend tem limites por tipo de seleção |
| Existe login com redes sociais? | O caminho ativo é email/senha. Há vestígios de UI e modelos de provider, sem integração OAuth operacional |
| As mensagens são instantâneas? | O transporte é HTTP. A tela atual carrega o histórico ao abrir e após envio. Sem confirmação de leitura por mensagem |
| O Radar cadastra candidatos numa vaga? | A pessoa salva um interesse na própria conta. Participação ou inscrição é combinada externamente |
| Como protege a localização? | O mapa mostra coordenadas dos itens do Radar, com exibição pessoal desativada nesse fluxo. O perfil pode mostrar localização textual informada |
| Como validou o sistema? | Nesta auditoria rodaram typecheck dos dois subprojetos, validação de schema e build. O histórico registra smoke e verificações de interface em data anterior. A tentativa de metadados do banco nesta rodada falhou |
| O projeto está em produção? | A configuração observada é local, com loopback e origem de desenvolvimento. A auditoria não verificou implantação pública |

## Desafios e limites para discussão

- Evoluir uma base existente preservando dados, autoria, contratos e compatibilidade de capítulos. As migrations de outubro acrescentaram a camada criativa separada e reconciliaram o registro de visualizações.
- Vincular fluxo social a regras de propriedade e integridade, especialmente escolha de papel, candidatura única e estado de rascunho.
- Tratar volume de mídia, confiabilidade de serviços de mapa, atualização das DMs e diferenças entre permissões da interface e da API.
- Em evolução futura, revisar a rota de visualizações e a visibilidade de rascunhos, reforçar consistência de contadores e validação, avaliar acessibilidade e desempenho com testes, melhorar disponibilidade e configurar backup recorrente em ambiente de implantação.
