# Retícula 71 — execução local

## Abrir

Dê dois cliques em **Iniciar Reticula 71.cmd**, nesta pasta. O iniciador verifica o MySQL, inicia a API e o frontend, espera a confirmação de disponibilidade e abre **http://127.0.0.1:5173** no navegador padrão. Pode ser executado novamente sem duplicar os serviços.

As contas copiadas do AxéLab mantêm seus emails e senhas. Também é possível criar novas contas de **Artista** e **Leitor** pela tela de acesso. Nenhuma senha está neste documento.

Requisitos desta máquina: Node.js, dependências já instaladas nos dois subprojetos e XAMPP em `C:/xampp`. O banco configurado é `reticula71_db`. Não instalar dependências pela raiz.

## Fluxo principal

1. Entre ou crie uma conta de artista; complete seu perfil.
2. Em **Projetos**, crie título, sinopse, gênero, etapa, progresso e capítulos planejados. A capa é opcional.
3. Abra o projeto e escolha **Abrir chamado**. Informe função, responsabilidades, local, remuneração/colaboração e prazo opcional.
4. Outra conta de artista encontra o chamado em **Colab**, envia interesse e uma apresentação. O responsável pode aceitar, recusar ou conversar por mensagem. Pessoas aceitas aparecem na equipe do projeto, sem permissão automática de edição.
5. Use **Criar publicação/Publicar** para obra serializada, novo capítulo, postagem de processo, evento ou oportunidade.
6. Edite o projeto para vinculá-lo à obra publicada. O botão de leitura passa a aparecer no projeto.
7. O **Pulso** apresenta publicações reais; o **Radar** lista eventos e oportunidades persistidos. Interesses do Radar não substituem inscrições externas junto ao organizador.
8. **Jornada** mostra quatro marcos simples derivados dos dados reais da conta. Está disponível no menu desktop e no atalho do Pulso no celular.

## Banco e recuperação

- Original preservado: `reticula71`. Cópia de trabalho: `reticula71_db`.
- Backup anterior à transformação: `C:/Users/Mathe/reticula71-backups/pre-transformacao-20261021/`.
- `source/`: fontes anteriores, sem dependências geradas. `backend.env`: configuração anterior, privada. `reticula71.sql`: dump lógico completo do banco original. `mysql-cold/`: cópia dos arquivos do servidor parado. Não publicar nenhum desses arquivos.
- O dump foi restaurado em um banco novo e as contagens das 14 tabelas foram comparadas antes de aplicar migrations. O banco novo recebeu migrations incrementais, sem apagar dados copiados.
- Para voltar ao AxéLab, usar a cópia `source/` e a configuração privada anterior, em pasta separada; não sobrescrever o trabalho novo. Restaurar dump somente em banco vazio identificado explicitamente. Não executar DROP, reset ou imports sobre o original.
- O XAMPP desta máquina apresentou assertion `slot` no I/O nativo do InnoDB. O iniciador utiliza `--innodb-use-native-aio=0`, sem editar a instalação global. Nenhum modo de recuperação forçada ou remoção de arquivos de dados foi usado.

## Encerrar e diagnosticar

Execute `Parar Reticula 71.ps1` no PowerShell para encerrar apenas os processos Node iniciados por este projeto. O MySQL permanece ativo para não interromper outros bancos. Logs ficam em `.runtime/` (ignorados pelo Git).

Se houver conflito nas portas 3000 ou 5173, o iniciador informa o problema em vez de encerrar serviços desconhecidos. A API escuta somente em `127.0.0.1`.

## Verificações

No frontend: `node node_modules/typescript/bin/tsc --noEmit --pretty false` e `npm run build`.

No backend: `node node_modules/typescript/bin/tsc --noEmit --pretty false` e `node node_modules/prisma/build/index.js validate`.

Com a plataforma iniciada, no backend: `node scripts/smoke.cjs`. O teste exige `reticula71_db`, cria contas temporárias e remove apenas os registros pertencentes às contas criadas naquela execução. Não usar contra produção.

## Limites desta versão

Aplicação local, ainda sem deploy público. Autenticação por email/senha; OAuth, recuperação por email, cobrança e moderação avançada não fazem parte desta entrega. Compartilhamento usa endereço local funcional, sem QR fictício. DMs atualizam a cada quatro segundos enquanto a conversa está aberta.

Mídias continuam armazenadas no banco como data URLs para preservar a arquitetura. Limites: 8 MB por arquivo de publicação, 2 MB por capa de projeto e 25 MB no total de uma requisição JSON (base64 aumenta o tamanho). Para publicações maiores, dividir em capítulos menores. Mapas/tiles, geocodificação e imagens externas herdadas dependem de internet. O Radar não publica a localização pessoal dos artistas.

Os testes cobrem o caminho principal e controles selecionados; não constituem auditoria de segurança, teste de carga ou garantia de ausência de todos os defeitos. O contexto detalha os pontos legados ainda pendentes.
