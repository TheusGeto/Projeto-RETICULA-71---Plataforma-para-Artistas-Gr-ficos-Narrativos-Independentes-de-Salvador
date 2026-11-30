# Instalação e execução local

## Ambiente

- Windows é o ambiente documentado do iniciador `Iniciar Reticula 71.cmd` e do script de parada PowerShell. Execução manual usa ferramentas multiplataforma, mas Linux/macOS e navegadores alternativos não foram testados.
- Node 24.14.1 e npm 11.11.0 foram usados nesta auditoria. React Router 7.15.0 pede Node ≥20. O Vite 6.3.5 declara `^18.0.0 || ^20.0.0 || >=22.0.0`. Use a combinação verificada para reproduzir o build.
- Provedor MySQL no Prisma 5.22. O histórico do ambiente registra MariaDB 10.4.32 via XAMPP. XAMPP é conveniência do lançador Windows, e Workbench é opcional.
- Git é útil para obter e identificar a cópia. Navegador moderno é necessário para FileReader, localStorage, fetch e geolocalização onde habilitada.

## Preparar dependências

Em uma cópia nova, execute `npm ci` separadamente em `reticula71-backend` e `reticula71-frontend`. Use os lockfiles locais. O package.json da raiz não é workspace. Preserve a instalação atual se já houver dependências funcionando.

Configure `reticula71-backend/.env`, mantendo o arquivo privado. Exemplo com placeholders:

```dotenv
DATABASE_URL="mysql://USUARIO:SENHA_CODIFICADA@127.0.0.1:3306/BANCO_VAZIO_AUTORIZADO"
JWT_SECRET="SUBSTITUA_POR_UM_SEGREDO_ALEATORIO_LONGO"
PORT=3000
```

`DATABASE_URL` e `JWT_SECRET` são necessários. Encode caracteres reservados da senha na URL. `PORT` assume 3000. `NODE_ENV` pode afetar detalhes de erro. Em `reticula71-frontend/.env.local`, a configuração opcional `VITE_API_URL=/api` equivale ao padrão; variáveis Vite são públicas no cliente e devem conter somente configuração pública.

## Preparar um banco vazio autorizado

1. Provisione uma instância compatível e uma base vazia separada, com nome específico, charset utf8mb4 e conta de acesso limitada. Confirme host, porta e nome da base. Para base preexistente, verifique histórico e prepare backup antes de qualquer alteração.
2. Aponte `DATABASE_URL` apenas para esse destino. Em `reticula71-backend`, rode `node node_modules/prisma/build/index.js validate` para validar o schema e `node node_modules/prisma/build/index.js migrate status` para examinar o destino.
3. Depois de confirmar que o banco autorizado está vazio, aplique a cadeia versionada com `node node_modules/prisma/build/index.js migrate deploy`. A cadeia é baseline `20260511123314_add_profile_fields`, depois `202610210001_reticula71` e `202610210002_event_image`.
4. Gere o cliente com `node node_modules/prisma/build/index.js generate` e confira o status das migrations e o health após iniciar a API. Nenhum desses passos de provisionamento foi executado nesta auditoria.
5. Não há seed de demonstração identificado nos scripts. Cadastre contas de teste por interface somente em ambiente autorizado. O smoke cria e limpa dados e exige `reticula71_db`; não é seed.

O banco configurado nesta cópia é `reticula71_db`. O clone e o original `reticula71` pertencem ao ambiente histórico. Para bancos existentes, confira drift e tabela de migrations antes de aplicar baseline. Evite reset, imports sobre bases em uso e `db push` para resolver divergências.

## Iniciar

| Pasta | Comando | Resultado esperado |
| --- | --- | --- |
| `reticula71-backend` | `npm run dev` | `nodemon src/server.ts`, API em `http://127.0.0.1:3000` |
| `reticula71-frontend` | `npm run dev` | Vite em `http://127.0.0.1:5173` ou localhost, com porta estrita |
| `reticula71-frontend` | `npm run build` | Build estático em `dist` |
| `reticula71-backend` | Sem script de build no manifesto | Use o typecheck para diagnóstico, conforme 07 |

Abra `/api/health` na API local para conferir resposta 200 ou 503. A aplicação usa proxy Vite em dev. Para hospedar o build estático, providencie encaminhamento de `/api` ou ajuste `VITE_API_URL` no build e configure a origem no servidor conforme o ambiente. O código atual liga a API ao loopback.

No Windows, o iniciador pode subir o MySQL local, iniciar os processos e abrir o navegador. `RETICULA_MYSQL_EXE` permite indicar outro caminho de executável. `node scripts/start.cjs --no-open` omite a abertura. Logs em `.runtime`. O script de parada encerra os processos Node associados e deixa MySQL ativo.

## Diagnóstico

| Sintoma | Verificação ou correção local |
| --- | --- |
| Porta ocupada | Identifique processo em 3000/5173. Se mudar a porta da API, alinhe proxy e origem |
| API encerra ao iniciar | Confira presença de JWT_SECRET e instalação do backend |
| Health 503 | Confirme serviço MySQL/MariaDB, URL, permissões e banco-alvo. Use metadados sem listar dados pessoais |
| Schema válido e consulta falha | Validate verifica o arquivo. Confira serviço, cliente gerado e migrations |
| Vite abre, API dá erro | Verifique proxy, backend, token e CORS. Use mesma origem dev ou allowlist existente |
| Erro de mídia ou 413 | Reduza volume total, comprima imagens e distribua páginas em capítulos menores |
| Mapa vazio | Verifique internet, coordenadas persistidas e se há itens reais para mostrar |
| InnoDB falha com assertion slot | Histórico local registra o workaround `--innodb-use-native-aio=0` no lançador. Diagnostique a instância antes de alterar arquivos de dados |
