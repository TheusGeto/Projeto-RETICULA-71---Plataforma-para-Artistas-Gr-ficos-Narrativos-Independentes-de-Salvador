# Banco de dados

O schema ativo é `reticula71-backend/prisma/schema.prisma`, provider MySQL, URL obtida de `DATABASE_URL` e gerador `prisma-client-js`. As rotas importam `@prisma/client`. O cliente em `generated/prisma` é legado. O nome configurado, extraído isoladamente da URL no ambiente local, é **reticula71_db**. A tentativa de consultar metadados falhou na inicialização do cliente, portanto a existência física, a versão em execução e a situação das migrations ficaram sem confirmação nesta rodada. O contexto de 21/10 registra MariaDB 10.4.32 e a aplicação das migrations no clone.

## Dicionário do schema

O inventário descreve 18 modelos/tabelas previstos pelo schema. Campos virtuais de relacionamento são descritos nas FKs. `@id` é chave primária, `@unique`/ `@@unique` impõem unicidade e `@@index` declara índice adicional. O MySQL também pode criar índices para sustentar FKs. Os UUIDs sem `@default` são fornecidos pela aplicação nas rotas correspondentes. Ações referem-se à exclusão/alteração da chave do registro referenciado.

### `bookmarks`

Salvos por conta e alvo.

| Campo | Tipo Prisma / nativo explícito | Obrigatório | Chave, mapeamento ou padrão |
| --- | --- | --- | --- |
| `id` | `Int` | Sim | `@id @default(autoincrement())` |
| `user_id` | `String / VarChar(36)` | Sim | `@db.VarChar(36)` |
| `target_type` | `bookmarks_target_type` | Sim | — |
| `target_id` | `String / VarChar(255)` | Sim | `@db.VarChar(255)` |
| `created_at` | `DateTime / Timestamp(0)` | Sim | `@default(now()) @db.Timestamp(0)` |

- `user_id → users.id (Cascade; update Restrict)`
- `@@unique([user_id, target_type, target_id], map: "unique_bookmark")`

### `chapters`

Capítulos e sequência de páginas serializada.

| Campo | Tipo Prisma / nativo explícito | Obrigatório | Chave, mapeamento ou padrão |
| --- | --- | --- | --- |
| `id` | `String / VarChar(36)` | Sim | `@id @db.VarChar(36)` |
| `work_id` | `String / VarChar(36)` | Sim | `@db.VarChar(36)` |
| `chapter_number` | `Int` | Sim | — |
| `title` | `String / VarChar(255)` | Sim | `@db.VarChar(255)` |
| `pages` | `String / LongText` | Sim | `@db.LongText` |
| `published_at` | `DateTime / Timestamp(0)` | Sim | `@default(now()) @db.Timestamp(0)` |

- `work_id → works.id (Cascade; update Restrict)`
- `@@index([work_id], map: "work_id")`

### `comments`

Comentários com alvo polimórfico.

| Campo | Tipo Prisma / nativo explícito | Obrigatório | Chave, mapeamento ou padrão |
| --- | --- | --- | --- |
| `id` | `String / VarChar(36)` | Sim | `@id @db.VarChar(36)` |
| `user_id` | `String / VarChar(36)` | Sim | `@db.VarChar(36)` |
| `target_type` | `comments_target_type` | Sim | — |
| `target_id` | `String / VarChar(255)` | Sim | `@db.VarChar(255)` |
| `text` | `String / Text` | Sim | `@db.Text` |
| `likes` | `Int` | Sim | `@default(0)` |
| `created_at` | `DateTime / Timestamp(0)` | Sim | `@default(now()) @db.Timestamp(0)` |

- `user_id → users.id (Cascade; update Restrict)`
- `@@index([user_id], map: "user_id")`

### `events`

Agenda cultural e coordenadas opcionais.

| Campo | Tipo Prisma / nativo explícito | Obrigatório | Chave, mapeamento ou padrão |
| --- | --- | --- | --- |
| `latitude` | `Float` | Não | — |
| `longitude` | `Float` | Não | — |
| `id` | `String / VarChar(36)` | Sim | `@id @db.VarChar(36)` |
| `title` | `String / VarChar(255)` | Sim | `@db.VarChar(255)` |
| `date` | `DateTime / Date` | Sim | `@db.Date` |
| `location` | `String / VarChar(255)` | Sim | `@db.VarChar(255)` |
| `image` | `String / LongText` | Não | `@db.LongText` |
| `created_by` | `String / VarChar(36)` | Sim | `@db.VarChar(36)` |
| `created_at` | `DateTime / Timestamp(0)` | Sim | `@default(now()) @db.Timestamp(0)` |

- `created_by → users.id (Cascade; update Restrict)`
- `@@index([created_by], map: "created_by")`

### `follows`

Seguimento dirigido entre duas contas.

| Campo | Tipo Prisma / nativo explícito | Obrigatório | Chave, mapeamento ou padrão |
| --- | --- | --- | --- |
| `id` | `Int` | Sim | `@id @default(autoincrement())` |
| `follower_id` | `String / VarChar(36)` | Sim | `@db.VarChar(36)` |
| `following_id` | `String / VarChar(36)` | Sim | `@db.VarChar(36)` |
| `created_at` | `DateTime / Timestamp(0)` | Sim | `@default(now()) @db.Timestamp(0)` |

- `follower_id → users.id (Cascade; update Restrict)`
- `following_id → users.id (Cascade; update Restrict)`
- `@@unique([follower_id, following_id], map: "unique_follow")`
- `@@index([following_id], map: "following_id")`

### `likes`

Registro de curtida por conta e alvo.

| Campo | Tipo Prisma / nativo explícito | Obrigatório | Chave, mapeamento ou padrão |
| --- | --- | --- | --- |
| `id` | `Int` | Sim | `@id @default(autoincrement())` |
| `user_id` | `String / VarChar(36)` | Sim | `@db.VarChar(36)` |
| `target_type` | `likes_target_type` | Sim | — |
| `target_id` | `String / VarChar(255)` | Sim | `@db.VarChar(255)` |
| `created_at` | `DateTime / Timestamp(0)` | Sim | `@default(now()) @db.Timestamp(0)` |

- `user_id → users.id (Cascade; update Restrict)`
- `@@unique([user_id, target_type, target_id], map: "unique_like")`

### `messages`

Mensagens diretas e participantes.

| Campo | Tipo Prisma / nativo explícito | Obrigatório | Chave, mapeamento ou padrão |
| --- | --- | --- | --- |
| `id` | `String / VarChar(36)` | Sim | `@id @db.VarChar(36)` |
| `sender_id` | `String / VarChar(36)` | Sim | `@db.VarChar(36)` |
| `receiver_id` | `String / VarChar(36)` | Sim | `@db.VarChar(36)` |
| `content` | `String / Text` | Sim | `@db.Text` |
| `type` | `messages_type` | Sim | `@default(text)` |
| `created_at` | `DateTime / Timestamp(0)` | Sim | `@default(now()) @db.Timestamp(0)` |

- `sender_id → users.id (Cascade; update Restrict)`
- `receiver_id → users.id (Cascade; update Restrict)`
- `@@index([receiver_id], map: "receiver_id")`
- `@@index([sender_id], map: "sender_id")`

### `opportunities`

Vagas, editais e concursos.

| Campo | Tipo Prisma / nativo explícito | Obrigatório | Chave, mapeamento ou padrão |
| --- | --- | --- | --- |
| `latitude` | `Float` | Não | — |
| `longitude` | `Float` | Não | — |
| `location` | `String / VarChar(255)` | Não | `@db.VarChar(255)` |
| `id` | `String / VarChar(36)` | Sim | `@id @db.VarChar(36)` |
| `title` | `String / VarChar(255)` | Sim | `@db.VarChar(255)` |
| `type` | `opportunities_type` | Sim | — |
| `company` | `String / VarChar(255)` | Sim | `@db.VarChar(255)` |
| `deadline` | `DateTime / Date` | Sim | `@db.Date` |
| `description` | `String / Text` | Não | `@db.Text` |
| `salary` | `String / VarChar(255)` | Não | `@db.VarChar(255)` |
| `hours` | `String / VarChar(255)` | Não | `@db.VarChar(255)` |
| `institution` | `String / VarChar(255)` | Não | `@db.VarChar(255)` |
| `created_by` | `String / VarChar(36)` | Sim | `@db.VarChar(36)` |
| `created_at` | `DateTime / Timestamp(0)` | Sim | `@default(now()) @db.Timestamp(0)` |

- `created_by → users.id (Cascade; update Restrict)`
- `@@index([created_by], map: "created_by")`

### `posts`

Postagens de processo ou comunidade.

| Campo | Tipo Prisma / nativo explícito | Obrigatório | Chave, mapeamento ou padrão |
| --- | --- | --- | --- |
| `id` | `String / VarChar(36)` | Sim | `@id @db.VarChar(36)` |
| `author_id` | `String / VarChar(36)` | Sim | `@db.VarChar(36)` |
| `content` | `String / Text` | Sim | `@db.Text` |
| `media` | `String / LongText` | Não | `@db.LongText` |
| `media_type` | `posts_media_type` | Não | — |
| `likes` | `Int` | Sim | `@default(0)` |
| `comments` | `Int` | Sim | `@default(0)` |
| `is_draft` | `Boolean` | Sim | `@default(false)` |
| `created_at` | `DateTime / Timestamp(0)` | Sim | `@default(now()) @db.Timestamp(0)` |
| `updated_at` | `DateTime / Timestamp(0)` | Sim | `@default(now()) @db.Timestamp(0)` |

- `author_id → users.id (Cascade; update Restrict)`
- `@@index([author_id], map: "author_id")`

### `settings`

Preferências da conta em JSON serializado.

| Campo | Tipo Prisma / nativo explícito | Obrigatório | Chave, mapeamento ou padrão |
| --- | --- | --- | --- |
| `id` | `Int` | Sim | `@id @default(autoincrement())` |
| `user_id` | `String / VarChar(36)` | Sim | `@unique(map: "user_id") @db.VarChar(36)` |
| `data` | `String / LongText` | Sim | `@db.LongText` |
| `updated_at` | `DateTime / Timestamp(0)` | Sim | `@default(now()) @db.Timestamp(0)` |

- `user_id → users.id (Cascade; update Restrict)`

### `users`

Identidade, autenticação, perfil e contadores.

| Campo | Tipo Prisma / nativo explícito | Obrigatório | Chave, mapeamento ou padrão |
| --- | --- | --- | --- |
| `id` | `String / VarChar(36)` | Sim | `@id @db.VarChar(36)` |
| `email` | `String / VarChar(255)` | Sim | `@unique(map: "email") @db.VarChar(255)` |
| `password_hash` | `String / VarChar(255)` | Não | `@db.VarChar(255)` |
| `artist_name` | `String / VarChar(255)` | Sim | `@db.VarChar(255)` |
| `real_name` | `String / VarChar(255)` | Não | `@db.VarChar(255)` |
| `username` | `String / VarChar(100)` | Sim | `@unique(map: "username") @db.VarChar(100)` |
| `user_type` | `users_user_type` | Sim | `@default(artist)` |
| `avatar` | `String / LongText` | Não | `@db.LongText` |
| `banner` | `String / LongText` | Não | `@db.LongText` |
| `bio` | `String / Text` | Não | `@db.Text` |
| `location` | `String / VarChar(255)` | Não | `@db.VarChar(255)` |
| `gender` | `String / VarChar(50)` | Não | `@db.VarChar(50)` |
| `about` | `String / LongText` | Não | `@db.LongText` |
| `specialties` | `String / LongText` | Não | `@db.LongText` |
| `social_links` | `String / LongText` | Não | `@db.LongText` |
| `provider` | `users_provider` | Sim | `@default(email)` |
| `provider_id` | `String / VarChar(255)` | Não | `@db.VarChar(255)` |
| `followers_count` | `Int` | Sim | `@default(0)` |
| `following_count` | `Int` | Sim | `@default(0)` |
| `works_count` | `Int` | Sim | `@default(0)` |
| `posts_count` | `Int` | Sim | `@default(0)` |
| `views` | `Int` | Sim | `@default(0)` |
| `created_at` | `DateTime / Timestamp(0)` | Sim | `@default(now()) @db.Timestamp(0)` |
| `updated_at` | `DateTime / Timestamp(0)` | Sim | `@default(now()) @db.Timestamp(0)` |

Sem índices adicionais declarados.

### `works`

Obra de artista, inclusive rascunho.

| Campo | Tipo Prisma / nativo explícito | Obrigatório | Chave, mapeamento ou padrão |
| --- | --- | --- | --- |
| `id` | `String / VarChar(36)` | Sim | `@id @db.VarChar(36)` |
| `title` | `String / VarChar(255)` | Sim | `@db.VarChar(255)` |
| `cover` | `String / LongText` | Não | `@db.LongText` |
| `artist_id` | `String / VarChar(36)` | Sim | `@db.VarChar(36)` |
| `category` | `String / VarChar(100)` | Não | `@db.VarChar(100)` |
| `tags` | `String / LongText` | Não | `@db.LongText` |
| `pages` | `Int` | Sim | `@default(0)` |
| `likes` | `Int` | Sim | `@default(0)` |
| `views` | `Int` | Sim | `@default(0)` |
| `description` | `String / Text` | Não | `@db.Text` |
| `type` | `works_type` | Sim | `@default(post)` |
| `status` | `works_status` | Não | `@default(Em_andamento)` |
| `is_draft` | `Boolean` | Sim | `@default(false)` |
| `created_at` | `DateTime / Timestamp(0)` | Sim | `@default(now()) @db.Timestamp(0)` |
| `updated_at` | `DateTime / Timestamp(0)` | Sim | `@default(now()) @db.Timestamp(0)` |

- `artist_id → users.id (Cascade; update Restrict)`
- `@@index([artist_id], map: "artist_id")`

### `work_views`

Visualização única por leitor e obra.

| Campo | Tipo Prisma / nativo explícito | Obrigatório | Chave, mapeamento ou padrão |
| --- | --- | --- | --- |
| `id` | `Int` | Sim | `@id @default(autoincrement())` |
| `user_id` | `String / VarChar(36)` | Sim | `@db.VarChar(36)` |
| `work_id` | `String / VarChar(36)` | Sim | `@db.VarChar(36)` |
| `viewed_at` | `DateTime / Timestamp(0)` | Sim | `@default(now()) @db.Timestamp(0)` |

- `user_id → users.id (Cascade; update Restrict)`
- `work_id → works.id (Cascade; update Restrict)`
- `@@unique([user_id, work_id], map: "unique_work_view")`
- `@@index([work_id], map: "work_id")`

### `projects`

Planejamento e acompanhamento do trabalho criativo.

| Campo | Tipo Prisma / nativo explícito | Obrigatório | Chave, mapeamento ou padrão |
| --- | --- | --- | --- |
| `id` | `String / VarChar(36)` | Sim | `@id @default(uuid()) @db.VarChar(36)` |
| `owner_id` | `String / VarChar(36)` | Sim | `@db.VarChar(36)` |
| `title` | `String / VarChar(255)` | Sim | `@db.VarChar(255)` |
| `synopsis` | `String / Text` | Sim | `@db.Text` |
| `genre` | `String / VarChar(100)` | Sim | `@db.VarChar(100)` |
| `stage` | `String / VarChar(50)` | Sim | `@default("Conceito") @db.VarChar(50)` |
| `cover` | `String / LongText` | Não | `@db.LongText` |
| `planned_chapters` | `Int` | Sim | `@default(1)` |
| `progress` | `Int` | Sim | `@default(0)` |
| `process` | `String / Text` | Não | `@db.Text` |
| `work_id` | `String / VarChar(36)` | Não | `@unique @db.VarChar(36)` |
| `created_at` | `DateTime` | Sim | `@default(now())` |
| `updated_at` | `DateTime` | Sim | `@updatedAt` |

- `owner_id → users.id (Cascade; update Cascade (padrão))`
- `work_id → works.id (SetNull; update Cascade (padrão))`

### `collaboration_calls`

Necessidade de colaborador por projeto.

| Campo | Tipo Prisma / nativo explícito | Obrigatório | Chave, mapeamento ou padrão |
| --- | --- | --- | --- |
| `id` | `String / VarChar(36)` | Sim | `@id @default(uuid()) @db.VarChar(36)` |
| `project_id` | `String / VarChar(36)` | Sim | `@db.VarChar(36)` |
| `role` | `String / VarChar(100)` | Sim | `@db.VarChar(100)` |
| `description` | `String / Text` | Sim | `@db.Text` |
| `location` | `String / VarChar(255)` | Sim | `@default("Remoto") @db.VarChar(255)` |
| `compensation` | `String / VarChar(255)` | Sim | `@default("Colaboração") @db.VarChar(255)` |
| `deadline` | `DateTime` | Não | — |
| `status` | `String / VarChar(30)` | Sim | `@default("Aberto") @db.VarChar(30)` |
| `created_at` | `DateTime` | Sim | `@default(now())` |

- `project_id → projects.id (Cascade; update Cascade (padrão))`

### `collaboration_interests`

Manifestação de interesse e decisão.

| Campo | Tipo Prisma / nativo explícito | Obrigatório | Chave, mapeamento ou padrão |
| --- | --- | --- | --- |
| `id` | `String / VarChar(36)` | Sim | `@id @default(uuid()) @db.VarChar(36)` |
| `call_id` | `String / VarChar(36)` | Sim | `@db.VarChar(36)` |
| `user_id` | `String / VarChar(36)` | Sim | `@db.VarChar(36)` |
| `message` | `String / Text` | Sim | `@db.Text` |
| `status` | `String / VarChar(30)` | Sim | `@default("Pendente") @db.VarChar(30)` |
| `created_at` | `DateTime` | Sim | `@default(now())` |

- `call_id → collaboration_calls.id (Cascade; update Cascade (padrão))`
- `user_id → users.id (Cascade; update Cascade (padrão))`
- `@@unique([call_id, user_id])`

### `notifications`

Avisos persistidos por conta.

| Campo | Tipo Prisma / nativo explícito | Obrigatório | Chave, mapeamento ou padrão |
| --- | --- | --- | --- |
| `id` | `String / VarChar(36)` | Sim | `@id @default(uuid()) @db.VarChar(36)` |
| `user_id` | `String / VarChar(36)` | Sim | `@db.VarChar(36)` |
| `text` | `String / VarChar(500)` | Sim | `@db.VarChar(500)` |
| `category` | `String / VarChar(30)` | Sim | `@db.VarChar(30)` |
| `read` | `Boolean` | Sim | `@default(false)` |
| `created_at` | `DateTime` | Sim | `@default(now())` |

- `user_id → users.id (Cascade; update Cascade (padrão))`
- `@@index([user_id, created_at])`

### `radar_interests`

Registro local de interesse em evento/oportunidade.

| Campo | Tipo Prisma / nativo explícito | Obrigatório | Chave, mapeamento ou padrão |
| --- | --- | --- | --- |
| `id` | `String / VarChar(36)` | Sim | `@id @default(uuid()) @db.VarChar(36)` |
| `user_id` | `String / VarChar(36)` | Sim | `@db.VarChar(36)` |
| `target_id` | `String / VarChar(36)` | Sim | `@db.VarChar(36)` |
| `target_type` | `String / VarChar(20)` | Sim | `@db.VarChar(20)` |
| `created_at` | `DateTime` | Sim | `@default(now())` |

- `user_id → users.id (Cascade; update Cascade (padrão))`
- `@@unique([user_id, target_id, target_type])`

## Domínios e armazenamento

- `bookmarks_target_type` — `work`, `post`, `chapter`
- `comments_target_type` — `work`, `post`, `chapter`
- `likes_target_type` — `work`, `post`, `comment`
- `opportunities_type` — `Vaga`, `Edital`, `Concurso`
- `messages_type` — `text`, `image`, `voice`
- `posts_media_type` — `image`, `video`
- `users_user_type` — `artist`, `fan`
- `works_type` — `serial`, `post`
- `users_provider` — `email`, `google`, `instagram`, `twitter`
- `works_status` — `Em_andamento @map("Em andamento")`, `Conclu_da    @map("Concluída")`, `Hiato`

- Projetos, chamados, decisões, categorias de aviso e alvos do Radar usam strings. Os valores de negócio são validados na aplicação, conforme o endpoint.
- `chapters.pages` guarda a sequência JSON de imagens. `works.pages` é contagem. `works.tags`, `posts.media`, `users.specialties`, `users.social_links` e `settings.data` contêm JSON serializado em texto. Mídias podem conter data URLs.
- Relações 1:N incluem usuário → obras, obra → capítulos e projeto → chamados. Relações 1:0..1 incluem usuário → configurações e projeto ↔ obra opcional com `projects.work_id` único. Excluir a obra desvincula o projeto.
- Relações N:N são representadas por registros intermediários, como seguidores entre contas, visualizações entre conta e obra e interesses entre conta e chamado. A equipe é derivada dos aceites, com função do chamado.
- `target_id` em likes, comments, bookmarks e radar_interests é polimórfico e sem FK ao conteúdo. A validação de alvo pela aplicação cobre caminhos específicos. Exclusões de capítulos podem deixar referências históricas em interações. `work_views` identifica acesso único, sem guardar página atual.
- `_prisma_migrations` é tabela de controle da ferramenta, criada ao aplicar migrations.

## Migrations e legado

| Arquivo sob `reticula71-backend/prisma/migrations/` | Efeito documentado |
| --- | --- |
| `20260511123314_add_profile_fields/migration.sql` | Baseline relacional do AxéLab. Cria as tabelas originais, sem `work_views` e sem as cinco entidades de Retícula. |
| `202610210001_reticula71/migration.sql` | Adiciona coordenadas e localização, amplia avatar/banner/capa, cria projetos/chamados/interesses/notificações/Radar, reconcilia `work_views` com `CREATE TABLE IF NOT EXISTS`. Uma tabela preexistente de mesmo nome precisa ser comparada em separado. |
| `202610210002_event_image/migration.sql` | Amplia imagem do evento para `LONGTEXT`. |
| `migration_lock.toml` | Provider da cadeia de migrations. |

O SQL avulso histórico do AxéLab é descrito no contexto como destinado a `reticula71`, com campos JSON e omissões de perfil/`work_views`. Na varredura desta cópia, os arquivos SQL localizados na árvore de fontes foram as três migrations. Os backups privados não fazem parte da entrega. A cadeia de migrations explica as diferenças entre baseline e schema atual, mas a validação do arquivo Prisma não verifica drift físico. O cliente gerado legado e a criação de `work_views` por requisição pertencem ao histórico. A rota atual usa SELECT seguido de INSERT parametrizados na tabela provisionada e atualiza contadores separadamente. Requisições concorrentes podem disputar a unicidade do par.

## Entidade-relacionamento

As arestas representam FKs declaradas. Relações polimórficas foram omitidas das arestas para preservar a distinção entre referências lógicas e restrições do banco.

```mermaid
erDiagram
    users ||--o{ bookmarks : user_id
    bookmarks {
        Int id PK
        String user_id FK
        bookmarks_target_type target_type
        String target_id
        DateTime created_at
    }
    works ||--o{ chapters : work_id
    chapters {
        String id PK
        String work_id FK
        Int chapter_number
        String title
        String pages
        DateTime published_at
    }
    users ||--o{ comments : user_id
    comments {
        String id PK
        String user_id FK
        comments_target_type target_type
        String target_id
        String text
        Int likes
        DateTime created_at
    }
    users ||--o{ events : created_by
    events {
        Float latitude
        Float longitude
        String id PK
        String title
        DateTime date
        String location
        String image
        String created_by FK
        DateTime created_at
    }
    users ||--o{ follows : follower_id
    users ||--o{ follows : following_id
    follows {
        Int id PK
        String follower_id FK
        String following_id FK
        DateTime created_at
    }
    users ||--o{ likes : user_id
    likes {
        Int id PK
        String user_id FK
        likes_target_type target_type
        String target_id
        DateTime created_at
    }
    users ||--o{ messages : sender_id
    users ||--o{ messages : receiver_id
    messages {
        String id PK
        String sender_id FK
        String receiver_id FK
        String content
        messages_type type
        DateTime created_at
    }
    users ||--o{ opportunities : created_by
    opportunities {
        Float latitude
        Float longitude
        String location
        String id PK
        String title
        opportunities_type type
        String company
        DateTime deadline
        String description
        String salary
        String hours
        String institution
        String created_by FK
        DateTime created_at
    }
    users ||--o{ posts : author_id
    posts {
        String id PK
        String author_id FK
        String content
        String media
        posts_media_type media_type
        Int likes
        Int comments
        Boolean is_draft
        DateTime created_at
        DateTime updated_at
    }
    users ||--o| settings : user_id
    settings {
        Int id PK
        String user_id FK
        String data
        DateTime updated_at
    }
    users {
        String id PK
        String email UK
        String password_hash
        String artist_name
        String real_name
        String username UK
        users_user_type user_type
        String avatar
        String banner
        String bio
        String location
        String gender
        String about
        String specialties
        String social_links
        users_provider provider
        String provider_id
        Int followers_count
        Int following_count
        Int works_count
        Int posts_count
        Int views
        DateTime created_at
        DateTime updated_at
    }
    users ||--o{ works : artist_id
    works {
        String id PK
        String title
        String cover
        String artist_id FK
        String category
        String tags
        Int pages
        Int likes
        Int views
        String description
        works_type type
        works_status status
        Boolean is_draft
        DateTime created_at
        DateTime updated_at
    }
    users ||--o{ work_views : user_id
    works ||--o{ work_views : work_id
    work_views {
        Int id PK
        String user_id FK
        String work_id FK
        DateTime viewed_at
    }
    users ||--o{ projects : owner_id
    works o|--o| projects : work_id
    projects {
        String id PK
        String owner_id FK
        String title
        String synopsis
        String genre
        String stage
        String cover
        Int planned_chapters
        Int progress
        String process
        String work_id FK
        DateTime created_at
        DateTime updated_at
    }
    projects ||--o{ collaboration_calls : project_id
    collaboration_calls {
        String id PK
        String project_id FK
        String role
        String description
        String location
        String compensation
        DateTime deadline
        String status
        DateTime created_at
    }
    collaboration_calls ||--o{ collaboration_interests : call_id
    users ||--o{ collaboration_interests : user_id
    collaboration_interests {
        String id PK
        String call_id FK
        String user_id FK
        String message
        String status
        DateTime created_at
    }
    users ||--o{ notifications : user_id
    notifications {
        String id PK
        String user_id FK
        String text
        String category
        Boolean read
        DateTime created_at
    }
    users ||--o{ radar_interests : user_id
    radar_interests {
        String id PK
        String user_id FK
        String target_id
        String target_type
        DateTime created_at
    }
```
