# Interface e manual

Guia derivado das telas montadas em `reticula71-frontend/src/App.tsx` e dos respectivos handlers. No desktop, a barra lateral reúne seções e a superior concentra busca, mensagens, notificações e saída. No celular, a barra inferior dá acesso às seções principais e a barra superior preserva atalhos. As grades e formulários são adaptados por CSS. A verificação visual desta cópia ficou pendente.

## Telas e navegação

| Tela (componente) | Origem, dados e ações | Destino, mobile e conta |
| --- | --- | --- |
| Acesso (Login) | Entrada sem sessão. Email e senha, link de cadastro | Cadastro ou Pulso. Formulário central adaptável; ambos os papéis |
| Cadastro (Register, SignupFrame) | Acesso → criar conta. Dados de acesso, escolha de papel e identidade visual opcional | Segunda etapa e retorno a login. Formulário em etapas em vez de tela extensa |
| Pulso (Home) | Entrada após login ou menu. Obras, posts, artistas e ações comunitárias | Perfis, detalhe, comentários e atalhos de navegação. Cards adaptáveis. Criação destacada para artista |
| Histórias (Stories) | Atalho de leitura. Obras reais, filtros Todas/Seguindo/Salvador | Detalhe ou leitor. Grade responsiva, ambos os papéis |
| Busca (Search) | Ícone Buscar. Termos e filtros sobre pessoas, obras e posts | Perfil, obra ou resultado de comunidade. Lista móvel, ambos |
| Perfil (Profile) | Menu, resultado ou autor de conteúdo. Capa, avatar, nome, abas, obras, processo, sobre e interações | Editar/configurar/compartilhar no próprio perfil. Seguir e conversar no alheio. Abas em grade móvel |
| Editar perfil (EditProfile) | Perfil próprio. Campos de identidade, mídia, localização e outros dados de portfólio | Salvar e voltar a Perfil. Formulário rolável, ambos |
| Compartilhar perfil (ShareProfile) | Perfil próprio. Link baseado na origem e hash local | Copiar link e voltar. Ambos, resolução sujeita à sessão na aplicação |
| Publicar (PublishNew) | Atalho de criação, projeto ou Radar. Nova obra, novo capítulo quando elegível, processo, evento e oportunidade | Formulário específico, retorno após ação conforme tipo. Campos empilham em tela estreita. Criação de obra exige artista no servidor |
| Detalhe de obra (WorkDetail) | Pulso, Histórias, perfil, busca ou projeto vinculado. Capa, autoria, descrição, capítulos e métricas | Ler, selecionar capítulo, interagir ou editar quando autor. Layout de conteúdo em coluna no celular |
| Leitor (Reader) | Detalhe ou capítulo selecionado. Páginas, navegação por capítulo, indicação de página e comentários | Próximo capítulo ou retorno. Rolagem vertical, ambos os papéis |
| Projetos (CreativeHub) | Menu. Cards, busca, filtro, progresso, processo, equipe e obra vinculada | Modal de detalhe. Artista cria, dono edita/abre chamado, demais podem conversar. Grade e diálogos roláveis |
| Colab (CreativeHub) | Menu ou criação de chamado. Função, projeto, local, prazo, remuneração e status | Projeto, formulário de interesse ou DM. Dono gerencia; outro artista elegível candidata-se. Cards empilháveis |
| Jornada Criativa (CreativeHub) | Menu desktop e atalho do Pulso. Quatro marcos derivados dos dados | Perfil, Projetos, Colab e publicação conforme etapa. Cards adaptáveis. Leitor não pode concluir etapas reservadas a artista |
| Mensagens (Messages) | Barra superior. Conversas, última mensagem e contatos seguidos | Janela de conversa ou retorno, lista vertical em mobile, ambos |
| Conversa (ChatWindow) | Lista, perfil ou Colab. Histórico, horários e caixa de texto | Enviar, voltar; atualização ao abrir ou após envio. Coluna com cabeçalho e compositor |
| Radar (Explore, MapComponent) | Menu. Cards, filtros e mapa opcional | Alterna lista/mapa, registra interesse ou abre publicação. Ambos. Sem pin pessoal no Radar |
| Notificações (Notifications) | Ícone de sino. Avisos próprios e estado lido | Marcar tudo como lido, voltar. Lista vertical, ambos |
| Configurações (Settings) | Perfil próprio. Preferência de DMs e credenciais | Salvar, voltar ou sair. Formulários em cards, ambos |

Modais de comentários integram a navegação por teclado com Escape e retorno/gestão de foco. As demais telas usam recursos de acessibilidade pontuais. O manual descreve a intenção de layout observada nos estilos.

## Passo a passo

1. **Criar conta.** Na tela inicial, acione o cadastro. Informe nome de exibição, usuário, email, senha e papel. Avance à etapa de identidade, clique **Criar minha conta**. A segunda etapa permite selecionar avatar e detalhes de perfil, mas o App envia apenas dados de conta. Para persistir a identidade visual, use Editar perfil após entrar. Se houver campo inválido ou duplicado, corrija antes de prosseguir. Use o retorno ao login após a confirmação.
2. **Entrar.** Preencha email e senha e envie. Com autenticação válida, o App carrega a sessão. Para trocar de conta, saia pela barra superior ou por Configurações.
3. **Configurar perfil.** Em Perfil, abra a edição. Preencha bio, nome artístico, especialidades, links e localização que desejar exibir. Selecione avatar e capa opcionais e salve. Em Configurações é possível bloquear novas DMs ou atualizar credenciais com a senha atual.
4. **Criar projeto.** Com conta Artista, abra Projetos e selecione **Novo projeto**. Preencha título, sinopse, gênero, etapa, capítulos planejados e progresso. Capa e processo são opcionais. Salve.
5. **Acompanhar ou editar.** Localize o card e abra o detalhe. Confira progresso, processo, equipe e vínculo. O responsável usa **Editar projeto** para atualizar campos e selecionar uma obra própria, quando houver. O botão de leitura aparece quando a obra vinculada está carregada e visível.
6. **Abrir chamado.** No projeto próprio, clique **Abrir chamado**, informe função, responsabilidades, local/remoto, remuneração ou colaboração e prazo opcional. Publique. Em Colab o responsável pode encerrar e reabrir o chamado.
7. **Demonstrar interesse.** Entre com outra conta Artista. Em Colab, procure um chamado aberto, vigente e de outra conta. Clique **Tenho interesse**, preencha apresentação/disponibilidade e envie. O dono vê as manifestações no card e pode aceitar, recusar ou conversar. Após aceite, o colaborador aparece na equipe do projeto.
8. **Trocar mensagens.** Abra Mensagens e escolha conversa/contato, ou clique **Conversar** em perfil ou Colab. Digite texto e envie. O servidor pode bloquear o envio conforme a preferência do destinatário. Para verificar recebimento no outro lado, reabra a conversa.
9. **Publicar obra ou capítulo.** Como Artista, em Publicar escolha **Nova obra**, informe título, capa, metadados e páginas do primeiro capítulo. Use arquivos de imagem para leitura vertical. Para continuar uma obra serial da conta, escolha **Novo capítulo**, selecione a obra e informe título e páginas. Quando o formulário oferecer rascunho, confira a ação selecionada. O input inicial aceita PDF, mas o leitor usa elementos de imagem, portanto a renderização de PDF não é um fluxo confirmado.
10. **Ler capítulos.** Abra obra no Pulso, em Histórias ou pelo perfil/projeto. Escolha um capítulo no detalhe ou no seletor do leitor. Role para avançar pelas imagens e use a ação de próximo capítulo quando aparecer. A posição é transitória.
11. **Interagir.** Use coração para curtir, balão para comentar e marcador para salvar. A coleção aparece no perfil nos tipos representados na interface. Para seguir, abra outro perfil e acione a opção correspondente.
12. **Usar Radar.** Selecione **Tudo**, **Eventos** ou **Oportunidades** e busque por título, local ou organização. Abra **Ver mapa** para pins de itens geocodificados. Use **Registrar interesse** no card. A inscrição junto ao organizador é uma ação externa.
13. **Outras funções.** Abra a Jornada para revisar marcos, acione o sino para ler avisos, use Buscar para descoberta e Compartilhar perfil para copiar um link local. Para publicar processo, evento ou oportunidade, use o formulário correspondente em Publicar e confira o resultado em Pulso ou Radar.

## Capturas para o DOCX final

Priorize telas de acesso, Pulso em desktop e celular, detalhe de projeto, formulário de chamado, Colab nas visões de candidato e proprietário, equipe após aceite, obra e leitor, Radar com lista e mapa, e Jornada. Use ambiente controlado com conteúdo de demonstração autorizado, sem email, mensagens pessoais ou credenciais visíveis. A tentativa de acesso ao banco por metadados falhou e não houve inspeção visual nesta rodada. Nenhuma captura foi incluída.
