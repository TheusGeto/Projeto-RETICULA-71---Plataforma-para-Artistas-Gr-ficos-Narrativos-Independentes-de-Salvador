import { useState, useEffect, useRef, type PointerEvent } from "react";
import { User, Work, Screen, Post } from "../App";
import { fetchWorks, fetchPosts, getFollowing, toggleFollow, fetchUserProfile, fetchLikes } from "../services/api";
import { BottomNav } from "./BottomNav";
import {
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
import symbolLogo from "../assets/simboloaxelab.png";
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
  const [isDraggingTabs, setIsDraggingTabs] = useState(false);
  const [userWorks, setUserWorks] = useState<Work[]>([]);
  const tabsRef = useRef<HTMLDivElement | null>(null);
  const dragStartX = useRef(0);
  const dragStartScrollLeft = useRef(0);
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

  // Gerencia arraste do menu de abas
  useEffect(() => {
    const stopDrag = () => setIsDraggingTabs(false);
    window.addEventListener('pointerup', stopDrag);
    window.addEventListener('pointercancel', stopDrag);

    return () => {
      window.removeEventListener('pointerup', stopDrag);
      window.removeEventListener('pointercancel', stopDrag);
    };
  }, []);

  const handleTabsPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (!tabsRef.current) return;
    setIsDraggingTabs(true);
    dragStartX.current = event.clientX - tabsRef.current.offsetLeft;
    dragStartScrollLeft.current = tabsRef.current.scrollLeft;
  };

  const handleTabsPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (!isDraggingTabs || !tabsRef.current) return;
    event.preventDefault();
    const x = event.clientX - tabsRef.current.offsetLeft;
    const walk = (x - dragStartX.current) * 1.5;
    tabsRef.current.scrollLeft = dragStartScrollLeft.current - walk;
  };

  const handleTabsPointerLeave = () => setIsDraggingTabs(false);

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
    <div className="min-h-screen bg-[#FFF8E7] pb-20">
      {/* Header */}
      <div className="bg-white border-b-4 border-[#DB2777] p-0 h-20 sticky top-0 z-40 shadow-xl relative overflow-hidden">
        {/* Padrão de pinceladas */}
        <div className="absolute inset-0 opacity-5">
          <svg className="w-full h-full" xmlns="http://www.w3.org/2000/svg">
            <pattern id="brushstrokes" x="0" y="0" width="100" height="100" patternUnits="userSpaceOnUse">
              <path d="M10,20 Q30,10 50,20 T90,20" stroke="#1E3A8A" strokeWidth="3" fill="none"/>
              <path d="M20,50 Q40,40 60,50 T100,50" stroke="#FBBF24" strokeWidth="3" fill="none"/>
              <path d="M5,80 Q25,70 45,80 T85,80" stroke="#DB2777" strokeWidth="3" fill="none"/>
            </pattern>
            <rect width="100%" height="100%" fill="url(#brushstrokes)"/>
          </svg>
        </div>
        
        <div className="max-w-lg mx-auto h-full flex items-center gap-3 relative z-10 px-4">
          {isOwnProfile ? (
            <>
              <img 
                src={symbolLogo} 
                alt="AxéLab" 
                className="h-14"
              />
              <div className="flex-1" />
              <button
                onClick={() => onNavigate('shareProfile')}
                className="p-2 text-[#1E3A8A] hover:text-[#DB2777] transition-colors rounded-full hover:bg-[#FBBF24]/20 border-2 border-transparent hover:border-[#1E3A8A]"
                title="Compartilhar Perfil"
              >
                <Share2 size={20} />
              </button>
              <button
                onClick={() => onNavigate('settings')}
                className="p-2 text-[#1E3A8A] hover:text-[#DB2777] transition-colors rounded-full hover:bg-[#FBBF24]/20 border-2 border-transparent hover:border-[#1E3A8A]"
                title="Configurações"
              >
                <Settings size={20} />
              </button>
            </>
          ) : (
            <>
              <button
                onClick={onBack}
                className="text-[#1E3A8A] hover:text-[#DB2777] transition-colors p-2 rounded-full hover:bg-[#FBBF24]/20 border-2 border-transparent hover:border-[#1E3A8A]"
              >
                <ArrowLeft size={24} />
              </button>
              <div className="flex-1 text-center">
                <h1 className="text-[#1E3A8A] font-black">{user.name}</h1>
              </div>
              <div className="w-10" />
            </>
          )}
        </div>
      </div>

      <div className="max-w-lg mx-auto px-4">
        {/* Banner com estilo mangá */}
        <div className="relative h-40 sm:h-52 overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-[#FBBF24] via-[#DB2777] to-[#1E3A8A]"></div>
          {currentUserData.banner && (
            <img
              src={currentUserData.banner}
              alt="Banner"
              className="w-full h-full object-cover absolute inset-0 z-10"
            />
          )}
          {/* Padrão de meio-tom mangá */}
          <div className="absolute inset-0 opacity-20 z-[5]" style={{
            backgroundImage: 'radial-gradient(circle, black 1.5px, transparent 1.5px)',
            backgroundSize: '8px 8px'
          }}></div>
          {/* Linhas de velocidade no canto */}
          <div className="absolute top-2 right-2 space-y-1 z-20">
            <div className="h-1 w-16 bg-white/40 rounded"></div>
            <div className="h-1 w-12 bg-white/40 rounded"></div>
            <div className="h-1 w-8 bg-white/40 rounded"></div>
          </div>
        </div>

        {/* Profile Info */}
        <div className="px-4 -mt-16 relative z-10">
          <div className="flex flex-col sm:flex-row items-start sm:items-end justify-between gap-4 mb-4">
            <div className="relative">
              <div className="w-28 h-28 rounded-full border-4 border-black shadow-2xl overflow-hidden bg-white" style={{
                boxShadow: '0 0 0 4px white, 0 0 0 8px #FBBF24'
              }}>
                <img
                  src={currentUserData.avatar}
                  alt={currentUserData.name}
                  className="w-full h-full object-cover"
                />
              </div>
              {/* Badge de status/tipo */}
              <div className="absolute -bottom-1 -right-1 w-8 h-8 bg-[#FBBF24] rounded-full border-3 border-black flex items-center justify-center text-xs">
                ✨
              </div>
            </div>
            {!isOwnProfile ? (
              <div className="flex flex-col sm:flex-row gap-2 w-full sm:w-auto">
                <button
                  onClick={handleFollowToggle}
                  className={`w-full sm:w-auto px-6 py-2.5 rounded-full transition-all text-sm font-bold border-3 border-black shadow-md hover:scale-105 ${
                    isFollowing
                      ? "bg-white text-gray-700"
                      : "bg-[#FBBF24] text-[#1E3A8A]"
                  }`}
                >
                  {isFollowing ? "Seguindo ✓" : "Seguir +"}
                </button>
                {isFollowing && (
                  <button
                    onClick={() => onOpenChat(user)}
                    className="w-full sm:w-auto px-6 py-2.5 rounded-full bg-[#1E3A8A] text-white transition-all text-sm font-bold border-3 border-black shadow-md hover:scale-105"
                  >
                    💬 Mensagem
                  </button>
                )}
              </div>
            ) : (
              <button 
                onClick={() => onNavigate('editProfile')}
                className="w-full sm:w-auto bg-white text-[#1E3A8A] border-3 border-black px-6 py-2.5 rounded-full hover:bg-gray-50 transition-all text-sm font-bold shadow-md hover:scale-105"
              >
                Editar Perfil 🎨
              </button>
            )}
          </div>

          <div className="bg-white rounded-2xl p-4 shadow-lg mb-4 border-4 border-black relative overflow-hidden" style={{
            boxShadow: '6px 6px 0px #DB2777'
          }}>
            {/* Decoração de canto */}
            <div className="absolute top-0 right-0 w-20 h-20 opacity-5">
              <svg viewBox="0 0 40 40">
                <circle cx="20" cy="20" r="18" fill="currentColor"/>
              </svg>
            </div>
            
            <h2 className="text-xl text-gray-900 mb-1 font-black relative z-10">
              {user.name}
            </h2>
            <p className="text-gray-600 mb-2 text-sm font-bold">
              {user.username}
            </p>

            <div className="flex items-center gap-1 text-sm text-gray-700 mb-3">
              <MapPin size={14} className="text-[#DB2777]" />
              <span className="font-semibold">{user.location}</span>
            </div>

            {user.bio && (
              <p className="text-gray-700 mb-3 text-sm font-semibold bg-[#FBBF24]/10 p-3 rounded-xl border-2 border-[#FBBF24]/30">
                {user.bio}
              </p>
            )}

            {/* Detalhes adicionais */}
            {(user as any).gender || (user as any).about || ((user as any).specialties && (user as any).specialties.length > 0) && (
              <div className="mb-3 space-y-2">
                {(user as any).gender && (
                  <p className="text-xs text-gray-600 font-semibold">
                    <span className="text-[#DB2777] font-bold">Gênero:</span> {(user as any).gender}
                  </p>
                )}
                {(user as any).about && (
                  <p className="text-xs text-gray-700 font-semibold bg-blue-50/50 p-2 rounded border-l-3 border-[#1E3A8A]">
                    <span className="text-[#1E3A8A] font-bold">Sobre:</span> {(user as any).about}
                  </p>
                )}
                {(user as any).specialties && (user as any).specialties.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {(user as any).specialties.map((specialty: string, idx: number) => (
                      <span 
                        key={idx}
                        className="text-xs bg-[#FBBF24] text-[#1E3A8A] px-2 py-1 rounded-full font-bold border-2 border-black"
                      >
                        {specialty}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            )}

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

            {/* Stats */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-3 border-t-2 border-[#FBBF24]/30">
              <div className="text-center">
                <div className="flex items-center justify-center gap-1 text-gray-900 mb-1">
                  <span className="text-lg font-black">
                    {(followers ?? 0).toLocaleString()}
                  </span>
                </div>
                <p className="text-xs text-gray-600 font-bold">
                  Seguidores
                </p>
              </div>
              <div className="text-center">
                <div className="flex items-center justify-center gap-1 text-gray-900 mb-1">
                  <span className="text-lg font-black">
                    {(user.views ?? 0).toLocaleString()}
                  </span>
                </div>
                <p className="text-xs text-gray-600 font-bold">
                  Visualizações
                </p>
              </div>
              <div className="text-center">
                <div className="flex items-center justify-center gap-1 text-gray-900 mb-1">
                  <span className="text-lg font-black">{user.works}</span>
                </div>
                <p className="text-xs text-gray-600 font-bold">Obras</p>
              </div>
            </div>
          </div>

          {/* Action buttons */}
          <div className="flex flex-col sm:flex-row gap-2 mb-4">
            <button 
              onClick={() => onNavigate('shareProfile')}
              className="w-full sm:flex-1 bg-white border-3 border-black text-[#1E3A8A] py-3 rounded-xl hover:scale-105 transition-all flex items-center justify-center gap-2 text-sm font-bold shadow-md" style={{
              boxShadow: '3px 3px 0px #1E3A8A'
            }}>
              <ShareIcon size={18} />
              Compartilhar
            </button>
          </div>

          {/* Tabs */}
          <div
            ref={tabsRef}
            onPointerDown={handleTabsPointerDown}
            onPointerMove={handleTabsPointerMove}
            onPointerLeave={handleTabsPointerLeave}
            className={`flex gap-2 mb-4 overflow-x-auto pb-2 scrollbar-hide ${isDraggingTabs ? 'cursor-grabbing' : 'cursor-grab'} select-none`}
            style={{ touchAction: 'pan-y' }}
          >
            <button
              onClick={() => setActiveTab("obras")}
              className={`px-4 py-2 rounded-full whitespace-nowrap transition-all text-sm font-bold border-2 ${
                activeTab === "obras"
                  ? "bg-[#FBBF24] text-[#1E3A8A] border-black scale-105 shadow-md"
                  : "bg-white text-gray-600 border-gray-300"
              }`}
            >
              📚 Minhas Obras
            </button>
            {isOwnProfile && (
              <button
                onClick={() => setActiveTab("postagens")}
                className={`px-4 py-2 rounded-full whitespace-nowrap transition-all text-sm font-bold border-2 ${
                  activeTab === "postagens"
                    ? "bg-[#DB2777] text-white border-black scale-105 shadow-md"
                    : "bg-white text-gray-600 border-gray-300"
                }`}
              >
                📝 Postagens
              </button>
            )}
            {isOwnProfile && (
              <button
                onClick={() => setActiveTab("rascunhos")}
                className={`px-4 py-2 rounded-full whitespace-nowrap transition-all text-sm font-bold border-2 ${
                  activeTab === "rascunhos"
                    ? "bg-[#DB2777] text-white border-black scale-105 shadow-md"
                    : "bg-white text-gray-600 border-gray-300"
                }`}
              >
                ✏️ Rascunhos
              </button>
            )}
            <button
              onClick={() => setActiveTab("favoritos")}
              className={`px-4 py-2 rounded-full whitespace-nowrap transition-all text-sm font-bold border-2 ${
                activeTab === "favoritos"
                  ? "bg-[#1E3A8A] text-white border-black scale-105 shadow-md"
                  : "bg-white text-gray-600 border-gray-300"
              }`}
            >
              ❤️ Favoritos
            </button>
            <button
              onClick={() => setActiveTab("sobre")}
              className={`px-4 py-2 rounded-full whitespace-nowrap transition-all text-sm font-bold border-2 ${
                activeTab === "sobre"
                  ? "bg-[#FBBF24] text-[#1E3A8A] border-black scale-105 shadow-md"
                  : "bg-white text-gray-600 border-gray-300"
              }`}
            >
              ℹ️ Sobre
            </button>
            <button
              onClick={() => setActiveTab("salvos")}
              className={`px-4 py-2 rounded-full whitespace-nowrap transition-all text-sm font-bold border-2 ${
                activeTab === "salvos"
                  ? "bg-[#FBBF24] text-[#1E3A8A] border-black scale-105 shadow-md"
                  : "bg-white text-gray-600 border-gray-300"
              }`}
            >
              💾 Salvos
            </button>
          </div>

          {/* Tab Content */}
          {activeTab === "obras" && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-4">
              {userWorks.map((work, index) => {
                const colors = ['#FBBF24', '#DB2777', '#1E3A8A'];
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
                            ❤️ {(work.likes ?? 0).toLocaleString()}
                          </span>
                          <span className="flex items-center gap-1">
                            👁️ {(work.views ?? 0).toLocaleString()}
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
                      style={{ boxShadow: '6px 6px 0px #DB2777' }}
                    >
                      <div className="flex items-center gap-3 mb-3">
                        <img
                          src={post.author.avatar}
                          alt={post.author.name}
                          className="w-10 h-10 rounded-full border-2 border-black"
                        />
                        <div>
                          <p className="font-bold text-[#1E3A8A]">{post.author.name}</p>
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
                          ❤️ {(post.likes ?? 0).toLocaleString()}
                        </span>
                        <span className="text-sm text-gray-600 font-semibold flex items-center gap-1">
                          💬 {(post.comments ?? 0).toLocaleString()}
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
            <div className="bg-white rounded-2xl p-6 shadow-sm mb-4 border-4 border-black" style={{ boxShadow: '4px 4px 0px #FBBF24' }}>
              <h3 className="text-gray-800 mb-3 font-bold text-lg">
                Sobre o Artista
              </h3>
              <p className="text-gray-600 text-sm mb-4 font-semibold">
                {currentUserData.bio || 'Apaixonado por quadrinhos e mangás, misturando a rica cultura baiana com narrativas visuais impactantes. Sempre buscando contar histórias que representem Salvador e sua gente.'}
              </p>
              <div className="space-y-2 text-sm mb-6">
                <div className="flex items-center gap-2">
                  <span className="text-gray-500 font-semibold">
                    Especialidades:
                  </span>
                  <span className="text-gray-700 font-bold">
                    Mangá, Quadrinhos
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-gray-500 font-semibold">Desde:</span>
                  <span className="text-gray-700 font-bold">
                    Março 2024
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <MapPin size={16} className="text-[#DB2777]" />
                  <span className="text-gray-700 font-semibold">
                    {currentUserData.location}
                  </span>
                </div>
              </div>

              {/* Botões de Gerenciamento de Conta - Apenas no próprio perfil */}
              {isOwnProfile && (
                <div className="border-t-4 border-[#FBBF24] pt-6 space-y-3">
                  <h4 className="text-[#1E3A8A] font-bold text-sm mb-3">
                    🔐 Gerenciar Conta
                  </h4>

                  {/* Botão Sair da Conta */}
                  <button
                    onClick={() => {
                      if (confirm('Deseja realmente sair da sua conta?')) {
                        onLogout();
                      }
                    }}
                    className="w-full flex items-center justify-center gap-2 py-3 rounded-xl font-bold border-3 border-black transition-all hover:scale-105 bg-[#1E3A8A] text-white shadow-md"
                  >
                    <LogOut size={20} />
                    Sair da Conta
                  </button>

                  {/* Botão Deletar Conta */}
                  <button
                    onClick={() => {
                      if (confirm('⚠️ ATENÇÃO: Esta ação é IRREVERSÍVEL!\n\nVocê tem certeza que deseja DELETAR sua conta permanentemente?\n\nTodos os seus dados, obras e postagens serão perdidos.')) {
                        alert('A exclusão de conta precisa ser implementada no backend. Por enquanto, contate o suporte.');
                      }
                    }}
                    className="w-full flex items-center justify-center gap-2 py-3 rounded-xl font-bold border-3 border-black transition-all hover:scale-105 bg-red-500 text-white shadow-md"
                  >
                    <X size={20} />
                    Deletar Conta Permanentemente
                  </button>

                  <p className="text-xs text-gray-500 text-center font-semibold mt-2">
                    ⚠️ A exclusão da conta é irreversível
                  </p>
                </div>
              )}
            </div>
          )}

          {activeTab === "salvos" && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-4">
              {savedItems.map((work, index) => {
                const colors = ['#FBBF24', '#DB2777', '#1E3A8A'];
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
                            ❤️ {(work.likes ?? 0).toLocaleString()}
                          </span>
                          <span className="flex items-center gap-1 font-semibold">
                            👁️ {(work.views ?? 0).toLocaleString()}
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