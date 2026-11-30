# API e backend

O Express monta `auth.ts` em `/api/auth` e `data.ts` seguido de `creative.ts` em `/api`. Cada handler fica no próprio arquivo da rota, sem camada separada de controllers ou repositórios. A tabela indica auxiliares quando relevantes. `server.ts` também registra duas rotas diretas. Os caminhos abaixo são completos, relativos à origem da API.

Em todas as linhas, **Bearer** exige JWT válido e pode responder 401, **pública** dispensa JWT. A coluna Entrada lista corpo JSON salvo quando indicado query/path. Parâmetros com `:` são obrigatórios no caminho. Traço significa que a rota não consome corpo ou query específica. Erros 500 de persistência, desserialização ou entrada inválida que alcance o ORM são possíveis nas rotas de banco. As respostas típicas de erro têm `error`; Express pode tratar JSON malformado ou corpo excessivo antes do handler.

| Método e caminho | Rota / handler ou auxiliar | Acesso e finalidade | Entrada | Sucesso | Erros específicos e dados |
| --- | --- | --- | --- | --- | --- |
| GET `/` | server.ts | Pública, identificação | — | 200 `{message}` | Sem banco |
| GET `/api/health` | server.ts | Pública, verificar conexão | — | 200 `{status,service}` | 503 se `SELECT 1` falhar |
| GET `/api/auth/me` | auth.ts / mapUser | Bearer, própria conta | — | 200 DTO privado | 404 conta ausente · users |
| POST `/api/auth/register` | auth.ts / bcrypt | Pública, criar conta | `email,password,artist_name,username,user_type?,provider?,provider_id?`; senha de pelo menos 6 caracteres, username de 3 a 100 caracteres com letras, dígitos, ponto e sublinhado, provider email | 201 `{message,userId}` | 400 dados inválidos ou email/username em uso · users |
| POST `/api/auth/login` | auth.ts / bcrypt, jwt | Pública, iniciar sessão | `email,password` | 200 `{token,user}` | 400 tipo inválido, 401 credenciais inválidas · users |
| PUT `/api/auth/account` | auth.ts / bcrypt | Bearer, alterar própria conta | `currentPassword`, `email?`, `password?` | 200 `{success:true}` | 403 senha atual, 400 dados novos, 409 email duplicado · users |
| GET `/api/users` | data.ts / mapUser | Bearer, busca/listagem | query `q?`, correspondência parcial | 200 lista de perfis, ordenada por seguidores | users |
| GET `/api/users/:id` | data.ts / mapUser | Pública, perfil individual | path `id` | 200 perfil público | 404 · users |
| PUT `/api/users/:id` | data.ts / mapUser | Bearer, somente titular | path `id`; `username,name/artist_name,realName,avatar,banner,bio,location,gender,about,specialties,socialLinks` parciais | 200 perfil privado | 403 outro usuário, 404 em consulta sem alterações, 500 possíveis detalhes em development · users |
| GET `/api/works` | data.ts / mapWork | Bearer, obras visíveis | query `userId?`; rascunhos só na listagem própria | 200 obras com artista e capítulos ordenados | works, users, chapters |
| POST `/api/works/:id/views` | data.ts / mapWork, SQL parametrizado | Bearer, registrar view única para obra encontrada | path `id` | 200 obra com capítulos; autor recebe a própria obra sem incremento | 404 ausente; falta checagem de rascunho alheio · works, work_views, users, chapters |
| POST `/api/works` | data.ts / mapWork | Bearer, artista | `title,cover?,category?,tags?,pages?,description?,type?,status?,isDraft?,chapters?`; capítulos com `chapterNumber,title,pages` | 201 obra e capítulos | 400 título/array, 403 papel · users, works, chapters |
| PUT `/api/works/:id` | data.ts / transação, mapWork | Bearer, autor da obra | path `id`; campos da obra e `chapters?` com `id?`, número, título e páginas. Array substitui a lista | 200 obra recarregada | 403 autoria, 404 ausência · works, chapters, users |
| GET `/api/posts` | data.ts / mapPost | Bearer, posts visíveis | query `userId?`; rascunhos só na listagem própria | 200 lista recente com autor | posts, users |
| POST `/api/posts` | data.ts / mapPost | Bearer, autoria pela sessão | `content,media?,mediaType?,isDraft?` | 201 post com autor | posts, users |
| GET `/api/settings/:userId` | data.ts | Bearer, titular, ler preferências | path `userId` | 200 `{id,userId,data}`; vazio se ausente | 403 · settings |
| PUT `/api/settings/:userId` | data.ts / upsert | Bearer, titular, substituir preferências | path `userId`; objeto JSON de preferências | 200 `{id,userId,data}` | 403 · settings |
| PUT `/api/comments/:id/likes` | data.ts | Bearer, alterar contador legado | path `id`; `action` (decremento quando `decrement`) | 200 `{id,likes}` | 404 comentário · comments; sem registro individual nesta rota |
| POST `/api/events` | data.ts | Bearer, cadastrar evento | `title,date,location,image?,latitude?,longitude?` | 201 registro | events |
| GET `/api/events` | data.ts | Bearer, agenda | — | 200 lista por data | events |
| POST `/api/opportunities` | data.ts | Bearer, cadastrar oportunidade | `title,type,company,deadline,description?,salary?,hours?,institution?,latitude?,longitude?,location?` | 201 registro | opportunities |
| GET `/api/opportunities` | data.ts | Bearer, descobrir oportunidades | — | 200 lista por prazo | opportunities |
| POST `/api/bookmarks` | data.ts / accessibleTarget | Bearer, alternar salvo próprio | `target_type` work/post/chapter, `target_id` | 200 `{bookmarked}` | 400 alvo inválido, 404 inacessível · bookmarks e alvo |
| GET `/api/bookmarks` | data.ts | Bearer, próprios salvos | — | 200 registros | bookmarks |
| POST `/api/likes` | data.ts / accessibleTarget | Bearer, alternar curtida própria | `target_type` work/post/comment, `target_id` | 200 `{liked,likeCount}` | 400 alvo inválido, 404 inacessível · likes, obras/posts/comentários |
| GET `/api/likes` | data.ts | Bearer, próprias curtidas | — | 200 registros | likes |
| GET `/api/likes/count/:target_type/:target_id` | data.ts | Pública, contar registros de curtida | path `target_type,target_id` | 200 `{count}` | likes; sem verificação de visibilidade do alvo |
| POST `/api/comments` | data.ts / accessibleTarget | Bearer, comentar conteúdo acessível | `target_type` work/post/chapter, `target_id,text` | 201 comentário com autor básico | 400 alvo inválido, 404 inacessível · comments, users, alvo (contador em posts) |
| GET `/api/comments/:target_type/:target_id` | data.ts / accessibleTarget | Bearer, listar comentários do alvo acessível | path `target_type,target_id` | 200 lista cronológica com autor | 404 inacessível · comments, users e alvo |
| POST `/api/messages` | data.ts | Bearer, enviar DM como titular do token | `receiver_id,content,type?`; conteúdo não vazio até 10.000 caracteres | 201 mensagem | 400 entrada, 403 preferência do destinatário, 404 destinatário · messages, users, settings, notifications |
| GET `/api/messages` | data.ts | Bearer, próprias conversas | — | 200 lista `{user,lastMessage,unreadCount}`; contador fixo | messages, users |
| GET `/api/messages/:other_user_id` | data.ts | Bearer, histórico bilateral envolvendo a própria conta | path `other_user_id` | 200 mensagens em ordem ascendente | messages |
| GET `/api/messages/conversations` | data.ts | Bearer, alternativa legada encoberta pela rota acima | — | Handler pretendia lista de conversas; caminho efetivo é tratado como ID de interlocutor | messages, users |
| POST `/api/follows` | data.ts | Bearer, seguir/deixar de seguir | `following_id` | 200 `{following}` | 400 auto-seguimento · follows, users |
| GET `/api/follows/followers/:user_id` | data.ts | Pública, listar seguidores | path `user_id` | 200 perfis resumidos | follows, users |
| GET `/api/follows/following/:user_id` | data.ts | Pública, listar seguidos | path `user_id` | 200 perfis resumidos | follows, users |
| GET `/api/projects` | creative.ts / projectDto | Bearer, listar projetos e equipe derivada | query `mine=true` opcional, filtra proprietário | 200 lista por atualização | projects, users, collaboration_calls, collaboration_interests |
| POST `/api/projects` | creative.ts / artist, projectData | Bearer, artista, criar projeto | `title,synopsis,genre,planned_chapters,stage?,progress?,cover?,process?,work_id?` | 201 DTO do projeto | 400 validação, 403 papel/obra alheia ou ausente, 409 obra já vinculada · projects, works e relações do DTO |
| PUT `/api/projects/:id` | creative.ts / owner, projectData | Bearer, dono, atualizar | path `id`; mesmos campos da criação | 200 DTO do projeto | 400 validação, 403 autoria/vínculo, 404 projeto, 409 unicidade · projects, works e relações do DTO |
| GET `/api/calls` | creative.ts | Bearer, mural de chamados | — | 200 chamados com projeto e interesses filtrados por dono/candidato | collaboration_calls, projects, users, collaboration_interests |
| POST `/api/projects/:id/calls` | creative.ts / owner, text | Bearer, dono, abrir chamado | path de projeto; `role,description,location?,compensation?,deadline?` | 201 chamado | 400 campos/data, 403 autoria, 404 projeto · collaboration_calls, projects |
| PUT `/api/calls/:id` | creative.ts / owner | Bearer, dono, mudar situação | path de chamado; `status` Aberto/Encerrado | 200 chamado | 400 situação, 403 autoria, 404 ausência · collaboration_calls, projects |
| POST `/api/calls/:id/interests` | creative.ts / artist, transação | Bearer, outro artista, candidatar-se | path de chamado; `message` até 2.000 caracteres | 201 interesse Pendente e aviso ao dono | 400 próprio/fechado/vencido/texto, 403 papel, 404 chamado, 409 duplicidade · collaboration_interests, collaboration_calls, projects, notifications |
| PUT `/api/interests/:id` | creative.ts / owner, transação | Bearer, dono do projeto, decidir | path de interesse; `status` Aceito/Recusado | 200 interesse atualizado e aviso ao candidato | 400 situação, 403 autoria, 404 interesse/projeto · collaboration_interests, collaboration_calls, projects, notifications |
| GET `/api/notifications` | creative.ts / run | Bearer, próprios avisos | — | 200 até 100 recentes | notifications |
| PUT `/api/notifications/read` | creative.ts / run | Bearer, marcar todos os próprios como lidos | — | 200 `{count}` | notifications |
| GET `/api/radar/interests` | creative.ts / run | Bearer, interesses próprios | — | 200 registros | radar_interests |
| POST `/api/radar/interests` | creative.ts / run, upsert | Bearer, registrar interesse local | `target_id,target_type` event/opportunity | 200 registro criado ou existente | 404 alvo · radar_interests, events/opportunities |

## Contratos e mecanismos transversais

- Login por email verifica `password_hash` com bcryptjs. Cadastro e troca de senha calculam hash com custo 10. JWT assinado leva `id,type`, expira em 7 dias e é enviado no cabeçalho Authorization. O servidor principal exige segredo de ambiente. `auth.ts` e `data.ts` têm verificação local, e `creative.ts` também carrega a conta para validar papel e identidade. O frontend usa localStorage.
- A API tem ações específicas, como visualização, decisão, leitura de avisos e alternância de interação. JSON e URL encoded têm limite de 25 MB. Express aceita CORS das origens locais na porta 5173 e escuta em loopback.
- Cada módulo instancia PrismaClient. Os mapeadores convertem nomes, datas, enums e JSON serializado. Em `creative.ts`, `run` traduz exceções com status explícito e P2002 para 409. Nas rotas antigas há try/catch por handler e validação irregular. A seleção de endpoints usa ordem de registro.
- Upload é leitura de arquivo no navegador e envio de data URL via JSON. A API não registra multipart ou storage externo. Mapas e geocodificação são usados pelo frontend. Links de redes sociais do perfil são navegação. O cadastro atual rejeita providers diferentes de email. Telas residuais e metadados de provider existem, sem handshake OAuth implementado.
- DMs são requisições HTTP. A conversa atual carrega na abertura, na troca de interlocutor e após envio. O intervalo de quatro segundos citado no guia histórico não foi encontrado no ChatWindow atual. Sem servidor WebSocket ou SSE encontrado. Tipos de mídia do modelo não equivalem a uma interface operacional para áudio e imagem.
