# Diagramas e casos de uso

## Arquitetura geral

```mermaid
flowchart LR
    U[Visitante ou conta autenticada] --> F[SPA React e TypeScript]
    F -->|fetch JSON e Bearer| V[Proxy Vite em desenvolvimento]
    V --> E[Express em loopback]
    E --> A[auth.ts]
    E --> D[data.ts]
    E --> C[creative.ts]
    A --> P[Prisma Client]
    D --> P
    C --> P
    P --> M[(MySQL ou MariaDB)]
    F --> O[OpenStreetMap e Nominatim]
```

## Autenticação

```mermaid
sequenceDiagram
    actor U as Visitante
    participant F as SPA
    participant A as Express
    participant B as MySQL via Prisma
    U->>F: Informa email e senha
    F->>A: POST /api/auth/login
    A->>B: Consulta usuário por email
    A->>A: Compara hash bcrypt
    alt Credenciais válidas
        A-->>F: JWT de 7 dias e perfil
        F->>F: Armazena sessão local
        F->>A: GET /api/auth/me com Bearer na restauração
        A-->>F: Perfil da própria conta
    else Inválidas
        A-->>F: 401
        F-->>U: Exibe erro
    end
```

## Publicação e leitura

```mermaid
flowchart TD
    A[Artista escolhe Publicar] --> B{Nova obra ou capítulo}
    B -->|Nova obra| C[Preenche metadados, capa e primeiro capítulo]
    C --> D[POST /api/works]
    B -->|Novo capítulo| E[Escolhe obra própria e anexa páginas]
    E --> F[PUT /api/works/id com capítulos]
    D --> G[Valida papel e grava obra]
    F --> H[Valida autoria e sincroniza capítulos em transação]
    G --> I{Publicada ou rascunho}
    H --> I
    I -->|Publicada| J[Obra aparece para a comunidade autenticada]
    I -->|Rascunho| K[Visível na listagem do autor]
    J --> L[Detalhe e leitor vertical]
```

## Projetos e Colab

```mermaid
flowchart TD
    A[Artista cria projeto] --> B[Proprietário abre chamado]
    B --> C[Outro artista consulta Colab]
    C --> D{Aberto, vigente e de outra conta}
    D -->|Sim| E[Envia apresentação]
    D -->|Não| N[Candidatura indisponível]
    E --> F[Grava interesse pendente e aviso]
    F --> G{Proprietário decide}
    G -->|Aceita| H[Colaborador aparece na equipe]
    G -->|Recusa| I[Interesse recusado]
    H --> J[Notifica candidato]
    I --> J
    F --> K[Contato por DM opcional]
    A --> L[Proprietário pode vincular obra própria]
```

## Atores e interações

```mermaid
flowchart LR
    V[Visitante] --> A[Cadastrar e entrar]
    L[Leitor ou fã] --> C[Leitura, comunidade, perfil, Radar e DM]
    R[Artista] --> C
    R --> P[Gerir projetos próprios e publicar obras]
    R --> Q[Abrir chamado e candidatar-se]
    D[Proprietário de projeto] --> T[Gerir chamado e responder candidaturas]
    R -. assume conforme autoria .-> D
```

Visitante é a pessoa sem sessão. A SPA apresenta acesso/cadastro; algumas leituras públicas existem diretamente na API. Leitor é o papel `fan`. Artista é `artist`. Proprietário e colaborador são papéis contextuais, derivados de autoria/aceite. Não há papel administrador no enum.

## Casos de uso

| Caso | Atores | Pré-condições | Fluxo principal | Alternativas | Pós-condições |
| --- | --- | --- | --- | --- | --- |
| UC01 Cadastrar e entrar | Visitante | Email/usuário disponíveis | Preenche formulário, escolhe papel, cria conta e entra | Dados duplicados/inválidos, credenciais rejeitadas | Conta persistida e, após login, sessão local |
| UC02 Editar perfil | Conta | Sessão e perfil próprio | Abre editor, atualiza dados e salva | Falha de validação ou rede | Perfil disponível para consultas permitidas |
| UC03 Criar projeto | Artista | Sessão com papel artist | Preenche título, sinopse, gênero, etapa, capítulos e progresso e salva | Validação falha ou vínculo de outra conta | Projeto visível à comunidade autenticada |
| UC04 Abrir chamado | Proprietário | Projeto existente | Informa função, descrição e condições e publica | Erro de prazo/autoria | Chamado aberto no mural |
| UC05 Candidatar e decidir | Outro artista, proprietário | Chamado aberto e vigente | Artista envia apresentação; dono responde | Duplicidade, vencimento, recusa | Avisos persistidos; aceite compõe equipe |
| UC06 Enviar DM | Conta autenticada | Destinatário existe e recebe novas DMs | Abre conversa, envia texto, recarrega histórico | Destinatário bloqueou ou rede falhou | Mensagem persistida; aviso em caminho separado |
| UC07 Publicar obra ou capítulo | Artista, autor | Sessão, dados e mídias válidos | Cria obra com capítulo ou atualiza a lista da própria obra | Salva rascunho; erro de mídia/payload/autoria | Obra e capítulos persistidos, conforme visibilidade |
| UC08 Ler e interagir | Leitor ou artista | Obra acessível | Abre detalhe, escolhe capítulo, percorre imagens, curte/comenta/salva | Sem páginas ou API indisponível | Interações persistidas quando enviadas, posição transitória |
| UC09 Explorar Radar | Conta | Sessão; itens existentes para interagir | Filtra lista, abre mapa opcional e registra interesse | Sem coordenadas ou falha externa | Interesse local vinculado à conta |
| UC10 Consultar avisos | Conta | Sessão | Abre sino, consulta e marca lidos | Lista vazia ou erro | Estado de leitura persistido |
| UC11 Consultar Jornada | Conta | Sessão | Abre marcos e navega ao módulo associado | Falha de carregamento ou ação restrita a artista | Exibição derivada, sem registro separado de progresso |

## Entidade-relacionamento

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

## Classes conceituais do domínio criativo

```mermaid
classDiagram
    class Usuario {
      id
      user_type
    }
    class Projeto {
      title
      stage
      progress
    }
    class Chamado {
      role
      status
      deadline
    }
    class Interesse {
      message
      status
    }
    class Obra {
      title
      is_draft
    }
    class Capitulo {
      chapter_number
      pages
    }
    Usuario "1" --> "0..*" Projeto : possui
    Usuario "1" --> "0..*" Obra : publica
    Usuario "1" --> "0..*" Interesse : envia
    Projeto "1" --> "0..*" Chamado : agrega
    Chamado "1" --> "0..*" Interesse : recebe
    Projeto "0..1" -- "0..1" Obra : vincula
    Obra "1" --> "0..*" Capitulo : contém
```

O diagrama conceitual representa os modelos e relações, sem implicar classes de serviço no código. OAuth, colaboração com edição compartilhada, inscrição externa, pagamentos, LMS, posição de leitura salva, moderação estruturada e push ficam fora dos casos implementados.
