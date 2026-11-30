import { useState, useEffect } from "react";
import { User, Work, Screen, Post } from "../App";
import { fetchWorks, fetchPosts, getFollowing, toggleFollow, fetchUserProfile, fetchLikes } from "../services/api";
import { BottomNav } from "./BottomNav";
import {
  FolderOpen, Heart, Bookmark, UserRound,
  ArrowLeft,
  MapPin,
  Eye,
  Users,
  BookOpen,
  Settings,
  LogOut,
  Share2,
  Edit3,
  Instagram,
  Linkedin,
  Globe,
  X,
} from "lucide-react";
import { ShareIcon } from "./CustomIcons";
import symbolLogo from "../assets/reticula-symbol.png";
import { getBookmarkedIds } from "../utils/bookmarksManager";

interface ProfileProps {
  user: User;
  currentUser: User;
  onNavigate: (screen: Screen) => void;
  onViewWork: (work: Work) => void;
  onBack: () => void;
  onLogout: () => void;
  onOpenChat: (otherUser: User) => void;
}

const mockUserWorks: Work[] = [
  {
    id: "1",
    title: "Orixás do Pelourinho",
    cover:
      "https://images.unsplash.com/photo-1588497859490-85d1c17db96d?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxjb21pYyUyMGJvb2slMjBjb2xvcmZ1bHxlbnwxfHx8fDE3NjU0MDI5NjZ8MA&ixlib=rb-4.1.0&q=80&w=1080",
    artist: {} as User,
    category: "Mangá",
    tags: ["fantasia"],
    pages: 42,
    likes: 1247,
    views: 5890,
  },
  {
    id: "2",
    title: "Cidade Baixa Chronicles",
    cover:
      "https://images.unsplash.com/photo-1628522994788-53bc1b1502c5?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxzdHJlZXQlMjBhcnQlMjBncmFmZml0aXxlbnwxfHx8fDE3NjUzNDkxNjZ8MA&ixlib=rb-4.1.0&q=80&w=1080",
    artist: {} as User,
    category: "Quadrinho",
    tags: ["urbano"],
    pages: 28,
    likes: 892,
    views: 3450,
  },
  {
    id: "3",
    title: "Guerreira dos Ventos",
    cover:
      "https://images.unsplash.com/photo-1760113671986-63ccb46ae202?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxtYW5nYSUyMGFydCUyMGlsbHVzdHJhdGlvbnxlbnwxfHx8fDE3NjU0MDI5NjZ8MA&ixlib=rb-4.1.0&q=80&w=1080",
    artist: {} as User,
    category: "Mangá",
    tags: ["fantasia"],
    pages: 55,
    likes: 2134,
    views: 8920,
  },
  {
    id: "4",
    title: "Mercado Modelo Mysteries",
    cover:
      "https://images.unsplash.com/photo-1665762389848-8a6acfe934c0?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxhbmltZSUyMGNoYXJhY3RlciUyMGRyYXdpbmd8ZW58MXx8fHwxNzY1NDAyOTY3fDA&ixlib=rb-4.1.0&q=80&w=1080",
    artist: {} as User,
    category: "Quadrinho",
    tags: ["mistério"],
    pages: 35,
    likes: 765,
    views: 2890,
  },
  {
    id: "5",
    title: "Axé Power Rangers",
    cover:
      "https://images.unsplash.com/photo-1545181824-24c265f8fd48?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxkaWdpdGFsJTIwaWxsdXN0cmF0aW9uJTIwYXJ0fGVufDF8fHx8MTc2NTMzNDMzNXww&ixlib=rb-4.1.0&q=80&w=1080",
    artist: {} as User,
    category: "Mangá",
    tags: ["ação"],
    pages: 48,
    likes: 1523,
    views: 6234,
  },
  {
    id: "6",
    title: "Salvador no Futuro",
    cover:
      "https://images.unsplash.com/photo-1520551394710-79ff9419eea0?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHx1cmJhbiUyMGFydGlzdCUyMGNyZWF0aXZlfGVufDF8fHx8MTc2NTQwMjk2N3ww&ixlib=rb-4.1.0&q=80&w=1080",
    artist: {} as User,
    category: "Quadrinho",
    tags: ["sci-fi"],
    pages: 38,
    likes: 1089,
    views: 4567,
  },
];

type TabType = "obras" | "postagens" | "rascunhos" | "favoritos" | "sobre" | "salvos";

export function Profile({
  user,
  currentUser,
  onNavigate,
  onViewWork,
  onBack,
  onLogout,
  onOpenChat,
}: ProfileProps) {
  const [activeTab, setActiveTab] = useState<TabType>("obras");
  const [isFollowing, setIsFollowing] = useState(false);
  const [userWorks, setUserWorks] = useState<Work[]>([]);
  const [userPosts, setUserPosts] = useState<Post[]>([]);
  const [userDrafts, setUserDrafts] = useState<Work[]>([]);
  const [savedItems, setSavedItems] = useState<Work[]>([]);
  const [favoriteItems, setFavoriteItems] = useState<Work[]>([]);
  const [followers, setFollowers] = useState(user.followers);
  const [following, setFollowing] = useState(user.following);
  const [currentUserData, setCurrentUserData] = useState(user);
  const isOwnProfile = user.id === currentUser.id;

  // Atualizar dados do usuário quando mudar
  useEffect(() => {
    if (isOwnProfile) {
      setCurrentUserData(currentUser);
    } else {
      setCurrentUserData(user);
    }
    // Atualizar contadores quando o usuário muda
    setFollowers(user.followers ?? 0);
    setFollowing(user.following ?? 0);
  }, [user, isOwnProfile, currentUser]);

  // Carregar obras do usuário da API
  useEffect(() => {
    let active = true;

    const loadWorks = async () => {
      try {
        const works = await fetchWorks(user.id);
        if (!active) return;
        setUserWorks(works.filter((work: Work) => !work.isDraft));
        setUserDrafts(works.filter((work: Work) => work.isDraft));
      } catch (error) {
        console.error('Erro ao carregar obras do usuário:', error);
        setUserWorks([]);
        setUserDrafts([]);
      }
    };

    loadWorks();

    return () => {
      active = false;
    };
  }, [user.id]);

  // Carregar postagens do usuário da API
  useEffect(() => {
    let active = true;

    const loadPosts = async () => {
      try {
        const posts = await fetchPosts(user.id);
        if (!active) return;
        setUserPosts(posts.filter((post: Post) => !post.isDraft));
      } catch (error) {
        console.error('Erro ao carregar postagens do usuário:', error);
        setUserPosts([]);
      }
    };

    loadPosts();

    return () => {
      active = false;
    };
  }, [user.id]);

  // Carregar itens salvos
  useEffect(() => {
    let active = true;

    const loadSavedItems = async () => {
      try {
        const savedIds = await getBookmarkedIds(currentUser.id, 'work');
        if (!active) return;

        if (savedIds.length === 0) {
          setSavedItems([]);
          return;
        }

        try {
          const allWorks = await fetchWorks();
          if (!active) return;
          const savedWorks = allWorks.filter((work: Work) => savedIds.includes(work.id));
          setSavedItems(savedWorks);
        } catch (error) {
          console.error('Falha ao carregar obras salvas do backend:', error);
          setSavedItems([]);
        }
      } catch (error) {
        console.error('Falha ao carregar itens salvos:', error);
        setSavedItems([]);
      }
    };

    loadSavedItems();

    return () => {
      active = false;
    };
  }, [currentUser.id, activeTab]);

  useEffect(() => {
    let active = true;

    const loadFavoriteItems = async () => {
      if (activeTab !== "favoritos") {
        return;
      }

      try {
        const likes = await fetchLikes();
        if (!active) return;

        const favoriteIds = likes
          .filter((like: any) => like.target_type === "work")
          .map((like: any) => like.target_id);

        if (favoriteIds.length === 0) {
          setFavoriteItems([]);
          return;
        }

        const allWorks = await fetchWorks();
        if (!active) return;

        const favorites = allWorks.filter((work: Work) => favoriteIds.includes(work.id));
        setFavoriteItems(favorites);
      } catch (error) {
        console.error('Falha ao carregar favoritos:', error);
        setFavoriteItems([]);
      }
    };

    loadFavoriteItems();

    return () => {
      active = false;
    };
  }, [activeTab, currentUser.id]);

  // Verificar se está seguindo
  useEffect(() => {
    let active = true;

    const loadFollowingState = async () => {
      try {
        const followingList = await getFollowing(currentUser.id);
        if (!active) return;
        setIsFollowing(followingList.some((follow: any) => follow.id === user.id));
      } catch (error) {
        console.error('Falha ao carregar estado de seguimento:', error);
        setIsFollowing(false);
      }
    };

    loadFollowingState();

    return () => {
      active = false;
    };
  }, [user.id, currentUser.id]);

  const handleFollowToggle = async () => {
    try {
      const response = await toggleFollow(user.id);
      const isNowFollowing = response.following;

      setIsFollowing(isNowFollowing);

      // Recarregar dados atualizados do usuário para sincronizar contadores
      const updatedUser = await fetchUserProfile(user.id);
      setFollowers(updatedUser.followers ?? 0);
      setFollowing(updatedUser.following ?? 0);

      // Atualizar também o currentUser se for o próprio perfil
      if (isOwnProfile) {
        const updatedCurrentUser = await fetchUserProfile(currentUser.id);
        // Note: O componente pai precisará ser notificado para atualizar currentUser
      }
    } catch (error) {
      console.error('Falha ao alternar follow:', error);
      alert(error instanceof Error ? error.message : 'Não foi possível seguir/desseguir o usuário.');
    }
  };

  return (
    <div className="r-content-page r-profile min-h-screen bg-[#F4F0E8] pb-20">
      <div className="r-portfolio-top"><span className="r-eyebrow">COMUNIDADE 71 / PORTFÓLIO</span>{isOwnProfile ? <button className="r-link" onClick={()=>onNavigate('settings')}><Settings size={17}/> Configurações</button> : <button className="r-link" onClick={onBack}><ArrowLeft size={17}/> Voltar</button>}</div>
      <div className="r-portfolio-wrap">
        <section className="r-portfolio-hero" aria-label="Apresentação do perfil">
          <div className={'r-portfolio-banner '+(!currentUserData.banner?'without-image':'')}>
            {currentUserData.banner ? <img src={currentUserData.banner} alt={'Capa do perfil de '+currentUserData.name}/> : <div className="r-banner-type" aria-hidden="true">CADA PONTO<br/>CONSTRÓI<br/><em>UMA HISTÓRIA.</em></div>}
            <span className="r-banner-stamp">RETÍCULA / 71</span>
            {isOwnProfile && <button className="r-cover-edit" onClick={()=>onNavigate('editProfile')}><Edit3 size={15}/> Editar capa</button>}
          </div>
          <div className="r-portfolio-intro">
            <div className="r-portrait-frame"><img src={currentUserData.avatar} alt={'Foto de '+currentUserData.name}/><span>{user.type==='artist'?'ARTISTA':'LEITOR'}</span></div>
            <div className="r-portfolio-name"><h1>{currentUserData.name}</h1><p>@{currentUserData.username.replace('@','')}</p>{user.location && <span><MapPin size={15}/>{user.location}</span>}</div>
            <div className="r-portfolio-actions">
              {isOwnProfile ? <><button className="r-button" onClick={()=>onNavigate('editProfile')}><Edit3 size={17}/> Editar perfil</button><button className="r-button secondary" onClick={()=>onNavigate('shareProfile')}><ShareIcon size={17}/> Compartilhar</button></> : <><button className="r-button" onClick={handleFollowToggle}>{isFollowing?'Seguindo ✓':'Seguir perfil'}</button>{isFollowing && <button className="r-button secondary" onClick={()=>onOpenChat(user)}>Mensagem</button>}</>}
            </div>
          </div>
          <div className="r-portfolio-details"><div className="r-portfolio-bio"><span className="r-eyebrow">UM POUCO DE QUEM CRIA</span><p>{user.bio || (isOwnProfile?'Seu traço começa aqui. Conte um pouco sobre você na edição do perfil.':'Cada ponto constrói uma história.')}</p>{user.specialties?.length ? <div className="r-specialty-list">{user.specialties.map(specialty=><span key={specialty}>{specialty}</span>)}</div> : null}
            {/* Redes Sociais */}
            {(user as any).socialLinks && (
              <div className="flex gap-3 mb-3 justify-center">
                {(user as any).socialLinks.instagram?.show && (user as any).socialLinks.instagram?.url && (
                  <a
                    href={`https://instagram.com/${(user as any).socialLinks.instagram.url}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group relative"
                    title={`@${(user as any).socialLinks.instagram.url}`}
                  >
                    <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-pink-500 rounded-full flex items-center justify-center text-white hover:scale-110 transition-transform border-2 border-black shadow-md">
                      <Instagram size={20} />
                    </div>
                    <div className="absolute -bottom-8 left-1/2 transform -translate-x-1/2 bg-black text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap font-bold">
                      @{(user as any).socialLinks.instagram.url}
                    </div>
                  </a>
                )}
                {(user as any).socialLinks.linkedin?.show && (user as any).socialLinks.linkedin?.url && (
                  <a
                    href={`https://linkedin.com/in/${(user as any).socialLinks.linkedin.url}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group relative"
                    title={(user as any).socialLinks.linkedin.url}
                  >
                    <div className="w-10 h-10 bg-blue-600 rounded-full flex items-center justify-center text-white hover:scale-110 transition-transform border-2 border-black shadow-md">
                      <Linkedin size={20} />
                    </div>
                    <div className="absolute -bottom-8 left-1/2 transform -translate-x-1/2 bg-black text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap font-bold">
                      {(user as any).socialLinks.linkedin.url}
                    </div>
                  </a>
                )}
                {(user as any).socialLinks.tiktok?.show && (user as any).socialLinks.tiktok?.url && (
                  <a
                    href={`https://tiktok.com/${(user as any).socialLinks.tiktok.url}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group relative"
                    title={(user as any).socialLinks.tiktok.url}
                  >
                    <div className="w-10 h-10 bg-black rounded-full flex items-center justify-center text-white hover:scale-110 transition-transform border-2 border-black shadow-md">
                      <Globe size={20} />
                    </div>
                    <div className="absolute -bottom-8 left-1/2 transform -translate-x-1/2 bg-black text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap font-bold">
                      {(user as any).socialLinks.tiktok.url}
                    </div>
                  </a>
                )}
                {(user as any).socialLinks.pinterest?.show && (user as any).socialLinks.pinterest?.url && (
                  <a
                    href={`https://pinterest.com/${(user as any).socialLinks.pinterest.url}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group relative"
                    title={`@${(user as any).socialLinks.pinterest.url}`}
                  >
                    <div className="w-10 h-10 bg-red-600 rounded-full flex items-center justify-center text-white hover:scale-110 transition-transform border-2 border-black shadow-md text-lg font-black">
                      P
                    </div>
                    <div className="absolute -bottom-8 left-1/2 transform -translate-x-1/2 bg-black text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap font-bold">
                      @{(user as any).socialLinks.pinterest.url}
                    </div>
                  </a>
                )}
              </div>
            )}


          </div><dl className="r-portfolio-stats"><div><dt>Seguidores</dt><dd>{(followers??0).toLocaleString()}</dd></div><div><dt>Visualizações</dt><dd>{(user.views??0).toLocaleString()}</dd></div><div><dt>Obras</dt><dd>{userWorks.length}</dd></div></dl></div>
        </section>
        <div className="r-portfolio-content">
          <nav className="r-portfolio-tabs" aria-label="Conteúdo do perfil">
            {([{id:'obras',label:'Obras',icon:BookOpen},{id:'postagens',label:'Processos',icon:Edit3},{id:'rascunhos',label:'Rascunhos',icon:FolderOpen},{id:'favoritos',label:'Favoritos',icon:Heart},{id:'salvos',label:'Salvos',icon:Bookmark},{id:'sobre',label:'Sobre',icon:UserRound}] as const).filter(tab=>isOwnProfile||!['postagens','rascunhos'].includes(tab.id)).map(tab=><button key={tab.id} aria-current={activeTab===tab.id?'page':undefined} onClick={()=>setActiveTab(tab.id)}><tab.icon size={18}/><span>{tab.label}</span></button>)}
          </nav>
          <div className="r-portfolio-section-label"><span className="r-eyebrow">{activeTab==='obras'?'HISTÓRIAS COM A SUA ASSINATURA':activeTab==='postagens'?'ENTRE UMA IDEIA E OUTRA':activeTab==='sobre'?'POR TRÁS DO TRAÇO':'SEU ACERVO CRIATIVO'}</span><span aria-hidden="true">+ + +</span></div>
          {activeTab==='obras' && !userWorks.length && <div className="r-portfolio-empty"><BookOpen size={34}/><h2>{isOwnProfile?'Seu portfólio está começando.':'As histórias ainda estão tomando forma.'}</h2><p>{isOwnProfile?'Seu espaço está pronto para receber a primeira obra.':'As obras publicadas aparecerão aqui.'}</p>{isOwnProfile&&user.type==='artist'&&<button className="r-button" onClick={()=>onNavigate('publish')}>Publicar uma obra ↗</button>}</div>}
          {/* Tab Content */}
          {activeTab === "obras" && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-4">
              {userWorks.map((work, index) => {
                const colors = ['#B8F23D', '#E9553F', '#171717'];
                const borderColor = colors[index % 3];
                
                return (
                  <div
                    key={work.id}
                    onClick={() => onViewWork(work)}
                    className="cursor-pointer group"
                  >
                    <div className="relative rounded-xl overflow-hidden shadow-md group-hover:shadow-2xl transition-all border-4 border-black" style={{
                      boxShadow: `4px 4px 0px ${borderColor}`
                    }}>
                      <img
                        src={work.cover}
                        alt={work.title}
                        className="w-full h-48 object-cover group-hover:scale-110 transition-transform duration-300"
                      />
                      <div className="absolute top-0 left-0 right-0 h-2" style={{ backgroundColor: borderColor }}></div>
                      <div className="absolute bottom-0 left-0 right-0 bg-black/75 p-3 text-white">
                        <p className="text-sm mb-2 font-bold leading-tight">
                          {work.title}
                        </p>
                        <div className="flex flex-wrap items-center gap-3 text-xs font-semibold">
                          <span className="flex items-center gap-1">
                            ❤ {(work.likes ?? 0).toLocaleString()}
                          </span>
                          <span className="flex items-center gap-1">
                             {(work.views ?? 0).toLocaleString()}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {activeTab === "postagens" && (
            <>
              {userPosts.length > 0 ? (
                <div className="space-y-4 mb-4">
                  {userPosts.map((post) => (
                    <div
                      key={post.id}
                      className="bg-white rounded-2xl p-4 border-4 border-black shadow-lg"
                      style={{ boxShadow: '6px 6px 0px #E9553F' }}
                    >
                      <div className="flex items-center gap-3 mb-3">
                        <img
                          src={post.author.avatar}
                          alt={post.author.name}
                          className="w-10 h-10 rounded-full border-2 border-black"
                        />
                        <div>
                          <p className="font-bold text-[#171717]">{post.author.name}</p>
                          <p className="text-xs text-gray-500 font-semibold">
                            {new Date(post.createdAt).toLocaleDateString('pt-BR', {
                              day: '2-digit',
                              month: 'short',
                              year: 'numeric'
                            })}
                          </p>
                        </div>
                      </div>
                      
                      {post.content && (
                        <p className="text-sm text-gray-700 mb-3 font-semibold">
                          {post.content}
                        </p>
                      )}
                      
                      {post.media && post.media.length > 0 && (
                        <div className={`grid gap-2 mb-3 ${post.media.length === 1 ? 'grid-cols-1' : 'grid-cols-1 sm:grid-cols-2'}`}>
                          {post.media.map((media, index) => (
                            <div key={index} className="rounded-xl overflow-hidden border-3 border-black">
                              {post.mediaType === 'video' ? (
                                <video src={media} className="w-full h-48 object-cover" controls />
                              ) : (
                                <img src={media} alt={`Media ${index + 1}`} className="w-full h-48 object-cover" />
                              )}
                            </div>
                          ))}
                        </div>
                      )}
                      
                      <div className="flex items-center gap-4 pt-3 border-t border-gray-100">
                        <span className="text-sm text-gray-600 font-semibold flex items-center gap-1">
                          ❤ {(post.likes ?? 0).toLocaleString()}
                        </span>
                        <span className="text-sm text-gray-600 font-semibold flex items-center gap-1">
                           {(post.comments ?? 0).toLocaleString()}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="bg-white rounded-2xl p-8 text-center border-4 border-black shadow-md">
                  <p className="text-gray-500 mb-2 font-bold">
                    Nenhuma postagem ainda
                  </p>
                  <p className="text-sm text-gray-400 font-semibold">
                    Suas postagens aparecerão aqui
                  </p>
                </div>
              )}
            </>
          )}

          {activeTab === "rascunhos" && (
            <div className="bg-white rounded-2xl p-8 text-center border border-gray-200">
              <p className="text-gray-500 mb-2">
                Nenhum rascunho ainda
              </p>
              <p className="text-sm text-gray-400">
                Suas obras em andamento aparecerão aqui
              </p>
            </div>
          )}

          {activeTab === "favoritos" && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-4">
              {favoriteItems.length > 0 ? (
                favoriteItems.map((work) => (
                  <div
                    key={work.id}
                    onClick={() => onViewWork(work)}
                    className="cursor-pointer group"
                  >
                    <div className="relative rounded-2xl overflow-hidden shadow-sm group-hover:shadow-md transition-all">
                      <img
                        src={work.cover}
                        alt={work.title}
                        className="w-full h-48 object-cover"
                      />
                    </div>
                  </div>
                ))
              ) : (
                <div className="bg-white rounded-2xl p-8 text-center border border-gray-200">
                  <p className="text-gray-500 mb-2 font-bold">Nenhum favorito ainda</p>
                  <p className="text-sm text-gray-400">
                    Suas obras curtidas aparecerão aqui.
                  </p>
                </div>
              )}
            </div>
          )}

          {activeTab === "sobre" && (
            <div className="bg-white rounded-2xl p-6 shadow-sm mb-4 border-4 border-black" style={{ boxShadow: '4px 4px 0px #B8F23D' }}>
              <h3 className="text-gray-800 mb-3 font-bold text-lg">
                Sobre o perfil
              </h3>
              <p className="text-gray-600 text-sm mb-4 font-semibold">
                {currentUserData.about || currentUserData.bio || 'Este perfil ainda não tem uma apresentação.'}
              </p>
              <div className="space-y-2 text-sm mb-6">
                <div className="flex items-center gap-2">
                  <span className="text-gray-500 font-semibold">
                    Especialidades:
                  </span>
                  <span className="text-gray-700 font-bold">
                    {currentUserData.specialties?.join(', ') || 'Ainda não informadas'}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <MapPin size={16} className="text-[#E9553F]" />
                  <span className="text-gray-700 font-semibold">
                    {currentUserData.location}
                  </span>
                </div>
              </div>

              {/* Botões de Gerenciamento de Conta - Apenas no próprio perfil */}
              {isOwnProfile && (
                <div className="border-t-4 border-[#B8F23D] pt-6 space-y-3">
                  <h4 className="text-[#171717] font-bold text-sm mb-3">
                     Gerenciar Conta
                  </h4>

                  {/* Botão Sair da Conta */}
                  <button
                    onClick={() => {
                      if (confirm('Deseja realmente sair da sua conta?')) {
                        onLogout();
                      }
                    }}
                    className="w-full flex items-center justify-center gap-2 py-3 rounded-xl font-bold border-3 border-black transition-all hover:scale-105 bg-[#171717] text-white shadow-md"
                  >
                    <LogOut size={20} />
                    Sair da Conta
                  </button>

                </div>
              )}
            </div>
          )}

          {activeTab === "salvos" && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-4">
              {savedItems.map((work, index) => {
                const colors = ['#B8F23D', '#E9553F', '#171717'];
                const borderColor = colors[index % 3];
                
                return (
                  <div
                    key={work.id}
                    onClick={() => onViewWork(work)}
                    className="cursor-pointer group"
                  >
                    <div className="relative rounded-xl overflow-hidden shadow-md group-hover:shadow-2xl transition-all border-4 border-black" style={{
                      boxShadow: `4px 4px 0px ${borderColor}`
                    }}>
                      <img
                        src={work.cover}
                        alt={work.title}
                        className="w-full h-48 object-cover group-hover:scale-110 transition-transform duration-300"
                      />
                      {/* Barra superior colorida */}
                      <div className="absolute top-0 left-0 right-0 h-2" style={{ backgroundColor: borderColor }}></div>
                      
                      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex flex-col justify-end p-3">
                        <p className="text-white text-sm mb-1 font-bold">
                          {work.title}
                        </p>
                        <div className="flex items-center gap-2 text-white text-xs">
                          <span className="flex items-center gap-1 font-semibold">
                            ❤ {(work.likes ?? 0).toLocaleString()}
                          </span>
                          <span className="flex items-center gap-1 font-semibold">
                             {(work.views ?? 0).toLocaleString()}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      <BottomNav
        currentScreen="profile"
        onNavigate={onNavigate}
      />
    </div>
  );
}