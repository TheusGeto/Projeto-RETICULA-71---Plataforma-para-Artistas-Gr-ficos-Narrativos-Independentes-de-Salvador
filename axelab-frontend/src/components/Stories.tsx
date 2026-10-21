import { useState, useEffect } from 'react';
import { User, Screen, Work } from '../App';
import { BottomNav } from './BottomNav';
import { InkSplash } from './InkSplash';
import { LikeIcon } from './CustomIcons';
import { Sparkles, Heart } from 'lucide-react';
import symbolLogo from "../assets/simboloaxelab.png"
import { fetchWorks, getFollowing } from '../services/api';

interface StoriesProps {
  user: User;
  onNavigate: (screen: Screen) => void;
  onViewWork: (work: Work) => void;
}

const mockStories: Work[] = [
  {
    id: '1',
    title: 'Lendas da Bahia',
    cover: 'https://images.unsplash.com/photo-1759863738666-7584248cdf7e?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=600',
    artist: {
      id: '2',
      name: 'Mariana Santos',
      username: '@marianarts',
      type: 'artist',
      avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=200&h=200&fit=crop',
      location: 'Pelourinho',
      followers: 3420,
      following: 180,
      views: 12500,
      works: 8,
      posts: 6
    },
    category: 'Mangá',
    tags: ['Fantasia', 'Cultura Baiana'],
    pages: 45,
    likes: 1420,
    views: 8900,
    description: 'Uma jornada épica pelas lendas do Recôncavo Baiano'
  },
  {
    id: '2',
    title: 'Salvador 2084',
    cover: 'https://images.unsplash.com/photo-1588498747505-67746819f48e?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=600',
    artist: {
      id: '3',
      name: 'Carlos Eduardo',
      username: '@cadu_comics',
      type: 'artist',
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&h=200&fit=crop',
      location: 'Barra',
      followers: 2890,
      following: 120,
      views: 9800,
      works: 12,
      posts: 9
    },
    category: 'Quadrinho',
    tags: ['Ficção Científica', 'Cyberpunk'],
    pages: 32,
    likes: 2100,
    views: 15400,
    description: 'Salvador em um futuro distópico onde a tecnologia se funde com o axé'
  },
  {
    id: '3',
    title: 'Orixás Modernos',
    cover: 'https://images.unsplash.com/photo-1711035976484-91d943750256?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=600',
    artist: {
      id: '4',
      name: 'Ana Paula Silva',
      username: '@anapauladraws',
      type: 'artist',
      avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=200&h=200&fit=crop',
      location: 'Rio Vermelho',
      followers: 5120,
      following: 255,
      views: 18900,
      works: 15,
      posts: 10
    },
    category: 'Mangá',
    tags: ['Mitologia', 'Urbano'],
    pages: 28,
    likes: 3200,
    views: 22100,
    description: 'Os Orixás vivem entre nós no dia a dia de Salvador'
  },
  {
    id: '4',
    title: 'Capoeira Quest',
    cover: 'https://images.unsplash.com/photo-1732811798242-6d31a6164660?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=600',
    artist: {
      id: '5',
      name: 'Bruno Oliveira',
      username: '@bruno_ink',
      type: 'artist',
      avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=200&h=200&fit=crop',
      location: 'Itapuã',
      followers: 1870,
      following: 90,
      views: 6500,
      works: 5,
      posts: 7
    },
    category: 'Mangá',
    tags: ['Ação', 'Capoeira'],
    pages: 38,
    likes: 980,
    views: 5200,
    description: 'Um jovem descobre que a capoeira é a chave para poderes ancestrais'
  },
  {
    id: '5',
    title: 'Feira de São Joaquim',
    cover: 'https://images.unsplash.com/photo-1763732397784-c5ff2651d40c?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=600',
    artist: {
      id: '2',
      name: 'Mariana Santos',
      username: '@marianarts',
      type: 'artist',
      avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=200&h=200&fit=crop',
      location: 'Pelourinho',
      followers: 3420,
      following: 180,
      views: 12500,
      works: 8,
      posts: 6
    },
    category: 'Quadrinho',
    tags: ['Slice of Life', 'Drama'],
    pages: 24,
    likes: 1650,
    views: 8700,
    description: 'Histórias cotidianas dos trabalhadores da maior feira de Salvador'
  },
  {
    id: '6',
    title: 'Elevador Lacerda',
    cover: 'https://images.unsplash.com/photo-1607604276583-eef5d076aa5f?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=600',
    artist: {
      id: '3',
      name: 'Carlos Eduardo',
      username: '@cadu_comics',
      type: 'artist',
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&h=200&fit=crop',
      location: 'Barra',
      followers: 2890,
      following: 120,
      views: 9800,
      works: 12,
      posts: 9
    },
    category: 'Mangá',
    tags: ['Mistério', 'Suspense'],
    pages: 41,
    likes: 2400,
    views: 13800,
    description: 'Um portal para outras dimensões existe no elevador mais famoso da cidade'
  }
];

const isNewChapter = (id: string) => ['1', '3', '6'].includes(id);

export function Stories({ user, onNavigate, onViewWork }: StoriesProps) {
  const [activeFilter, setActiveFilter] = useState<'all' | 'following' | 'salvador'>('all');
  const [favorites, setFavorites] = useState<Set<string>>(new Set());
  const [allStories, setAllStories] = useState<Work[]>([]);
  const [followedArtistIds, setFollowedArtistIds] = useState<Set<string>>(new Set());

  // Carregar histórias do backend
  useEffect(() => {
    const loadStories = async () => {
      try {
        const works = await fetchWorks();
        setAllStories([...works.filter((work: Work) => !work.isDraft), ...mockStories]);
      } catch (error) {
        console.error('Falha ao carregar histórias do backend:', error);
        setAllStories(mockStories);
      }
    };

    loadStories();
  }, []);

  useEffect(() => {
    let active = true;

    const loadFollowing = async () => {
      try {
        const following = await getFollowing(user.id);
        if (!active) return;

        setFollowedArtistIds(new Set<string>(following.map((follow: any) => follow.id)));
      } catch (error) {
        console.error('Falha ao carregar lista de seguindo:', error);
        if (!active) return;
        setFollowedArtistIds(new Set());
      }
    };

    loadFollowing();

    return () => {
      active = false;
    };
  }, [user.id]);

  // Verificar se é nova obra ou novo capítulo
  const getWorkBadge = (work: Work) => {
    const now = new Date();
    const createdAt = new Date(work.createdAt || now);
    const updatedAt = work.updatedAt ? new Date(work.updatedAt) : createdAt;
    const hoursSinceCreation = (now.getTime() - createdAt.getTime()) / (1000 * 60 * 60);
    const hoursSinceUpdate = (now.getTime() - updatedAt.getTime()) / (1000 * 60 * 60);
    
    // Se foi criada há menos de 24h
    if (hoursSinceCreation < 24) {
      return { text: '✨ Nova Obra', color: '#FBBF24' };
    }
    
    // Se foi atualizada há menos de 24h (novo capítulo)
    if (work.updatedAt && hoursSinceUpdate < 24 && hoursSinceUpdate < hoursSinceCreation) {
      return { text: '🔥 Novo Cap!', color: '#DB2777' };
    }
    
    // Fallback para obras de exemplo marcadas
    if (isNewChapter(work.id)) {
      return { text: '🔥 Novo Cap!', color: '#DB2777' };
    }
    
    return null;
  };

  const toggleFavorite = (storyId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const newFavorites = new Set(favorites);
    if (newFavorites.has(storyId)) {
      newFavorites.delete(storyId);
    } else {
      newFavorites.add(storyId);
    }
    setFavorites(newFavorites);
  };

  const filteredStories = allStories.filter((story) => {
    if (activeFilter === 'following') {
      return followedArtistIds.has(story.artist.id);
    }
    if (activeFilter === 'salvador') {
      return (
        story.artist.location?.toLowerCase().includes('salvador') ||
        story.title.toLowerCase().includes('salvador') ||
        story.description?.toLowerCase().includes('salvador')
      );
    }
    return true;
  });

  return (
    <div className="min-h-screen bg-[#FFF8E7] pb-20">
      {/* Header com tema narrativo/livro */}
      <div className="bg-white border-b-4 border-[#FBBF24] p-2 sticky top-0 z-40 shadow-xl relative overflow-hidden">
        {/* Padrão de páginas de livro */}
        <div className="absolute inset-0 opacity-5">
          <svg className="w-full h-full" xmlns="http://www.w3.org/2000/svg">
            <pattern id="pages" x="0" y="0" width="50" height="50" patternUnits="userSpaceOnUse">
              <rect x="10" y="5" width="30" height="40" fill="none" stroke="#1E3A8A" strokeWidth="2"/>
              <line x1="15" y1="15" x2="35" y2="15" stroke="#1E3A8A" strokeWidth="1"/>
              <line x1="15" y1="25" x2="35" y2="25" stroke="#1E3A8A" strokeWidth="1"/>
              <line x1="15" y1="35" x2="35" y2="35" stroke="#1E3A8A" strokeWidth="1"/>
            </pattern>
            <rect width="100%" height="100%" fill="url(#pages)"/>
          </svg>
        </div>
        
        <div className="max-w-lg mx-auto relative z-10">
          <div className="flex items-center justify-center mb-2">
            <img 
              src={symbolLogo} 
              alt="AxéLab" 
              className="h-10"
            />
          </div>

          {/* Título */}
          <div className="text-center mb-2 relative">
            <h1 className="text-[#1E3A8A] font-black text-lg relative inline-block">
              📖 Histórias Recentes
              {/* Sublinhado decorativo */}
              <div className="absolute -bottom-1 left-0 right-0 h-1 bg-[#FBBF24] rounded-full"></div>
            </h1>
          </div>

          {/* Filtros */}
          <div className="flex gap-2 justify-center">
            <button
              onClick={() => setActiveFilter('all')}
              className={`px-4 py-2 rounded-full transition-all text-sm font-bold border-2 ${
                activeFilter === 'all'
                  ? 'bg-[#FBBF24] text-[#1E3A8A] border-black scale-105 shadow-md'
                  : 'bg-white text-gray-600 border-gray-300'
              }`}
            >
              📚 Todos
            </button>
            <button
              onClick={() => setActiveFilter('following')}
              className={`px-4 py-2 rounded-full transition-all text-sm font-bold border-2 ${
                activeFilter === 'following'
                  ? 'bg-[#DB2777] text-white border-black scale-105 shadow-md'
                  : 'bg-white text-gray-600 border-gray-300'
              }`}
            >
              👥 Seguindo
            </button>
            <button
              onClick={() => setActiveFilter('salvador')}
              className={`px-4 py-2 rounded-full transition-all text-sm font-bold border-2 ${
                activeFilter === 'salvador'
                  ? 'bg-[#1E3A8A] text-white border-black scale-105 shadow-md'
                  : 'bg-white text-gray-600 border-gray-300'
              }`}
            >
              🌴 Salvador
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-lg mx-auto p-4">
        {/* Seção Em Alta */}
        <div className="mb-6">
          <div className="flex items-center gap-2 mb-3">
            <Sparkles size={18} className="text-[#FBBF24]" />
            <h2 className="text-[#1E3A8A] text-sm uppercase tracking-wide font-bold">✨ Em Alta</h2>
          </div>
          <div className="grid grid-cols-2 gap-4">
            {filteredStories.slice(0, 2).map((story, index) => {
              const colors = ['#FBBF24', '#DB2777'];
              const borderColor = colors[index % 2];
              const badge = getWorkBadge(story);
              
              return (
                <div
                  key={story.id}
                  onClick={() => onViewWork(story)}
                  className="relative cursor-pointer group"
                >
                  {/* Card com borda especial */}
                  <div className="relative bg-white rounded-2xl overflow-hidden border-4 border-black shadow-xl transition-all group-hover:scale-105" style={{
                    boxShadow: `6px 6px 0px ${borderColor}`
                  }}>
                    {/* Faixa superior */}
                    <div className="absolute top-0 left-0 right-0 h-2 z-10" style={{ backgroundColor: borderColor }}></div>
                    
                    {/* Capa */}
                    <div className="relative">
                      <img
                        src={story.cover}
                        alt={story.title}
                        className="w-full aspect-[2/3] object-cover"
                      />
                      
                      {/* Badge Novo Capítulo/Nova Obra */}
                      {badge && (
                        <div className="absolute top-4 left-2 text-white px-3 py-1 rounded-full text-xs shadow-lg animate-pulse border-2 border-white font-bold" style={{
                          backgroundColor: badge.color
                        }}>
                          {badge.text}
                        </div>
                      )}
                      
                      {/* Botão Favorito */}
                      <button
                        onClick={(e) => toggleFavorite(story.id, e)}
                        className="absolute top-4 right-2 w-9 h-9 bg-white backdrop-blur-sm rounded-full flex items-center justify-center shadow-lg hover:scale-125 transition-all border-2 border-black"
                      >
                        <LikeIcon
                          size={16}
                          className={favorites.has(story.id) ? 'fill-[#DB2777] text-[#DB2777]' : 'text-gray-700'}
                        />
                      </button>
                      
                      {/* Estrela de destaque */}
                      <div 
                        className="absolute -top-3 -left-3 w-12 h-12 rounded-full border-3 border-black flex items-center justify-center text-2xl rotate-12 shadow-lg"
                        style={{ backgroundColor: borderColor }}
                      >
                        ★
                      </div>
                    </div>
                    
                    {/* Info */}
                    <div className="p-3 bg-white">
                      <h3 className="text-gray-900 text-sm mb-1 line-clamp-2 font-bold">{story.title}</h3>
                      <p className="text-xs text-gray-600 mb-2 font-semibold">
                        @{story.artist.username.replace('@', '')} · {story.artist.location}
                      </p>
                      <div className="flex items-center gap-1 text-xs text-gray-700 font-bold">
                        <Heart size={12} className="text-[#DB2777]" />
                        {(story.likes ?? 0).toLocaleString()}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Fitinha separadora estilizada */}
        <div className="flex items-center justify-center my-6">
          <div className="h-1 bg-gradient-to-r from-transparent via-[#FBBF24] to-transparent w-full max-w-xs rounded-full" />
          <div className="px-4 text-3xl">🎀</div>
          <div className="h-1 bg-gradient-to-r from-transparent via-[#FBBF24] to-transparent w-full max-w-xs rounded-full" />
        </div>

        {/* Grid de todas as histórias */}
        <div className="mb-4">
          <div className="flex items-center gap-2">
            <div className="w-1 h-6 bg-[#1E3A8A]"></div>
            <h2 className="text-[#1E3A8A] text-sm uppercase tracking-wide font-bold">📚 Todas as Histórias</h2>
          </div>
        </div>
        
        <div className="grid grid-cols-2 gap-4">
          {filteredStories.slice(2).map((story, index) => {
            const colors = ['#FBBF24', '#DB2777', '#1E3A8A'];
            const borderColor = colors[index % 3];
            const badge = getWorkBadge(story);
            
            return (
              <div
                key={story.id}
                onClick={() => onViewWork(story)}
                className="relative bg-white rounded-xl overflow-hidden shadow-md hover:shadow-2xl transition-all cursor-pointer group border-4 border-black"
                style={{
                  boxShadow: `4px 4px 0px ${borderColor}`
                }}
              >
                {/* Capa */}
                <div className="relative">
                  <img
                    src={story.cover}
                    alt={story.title}
                    className="w-full aspect-[2/3] object-cover group-hover:scale-110 transition-transform duration-300"
                  />
                  
                  {/* Barra superior colorida */}
                  <div className="absolute top-0 left-0 right-0 h-2" style={{ backgroundColor: borderColor }}></div>
                  
                  {/* Badge Novo Capítulo/Nova Obra */}
                  {badge && (
                    <div className="absolute top-3 left-2 text-white px-2 py-1 rounded-full text-[10px] shadow-md animate-pulse border-2 border-white font-bold" style={{
                      backgroundColor: badge.color
                    }}>
                      {badge.text}
                    </div>
                  )}
                  
                  {/* Botão Favorito */}
                  <button
                    onClick={(e) => toggleFavorite(story.id, e)}
                    className="absolute top-3 right-2 w-8 h-8 bg-white backdrop-blur-sm rounded-full flex items-center justify-center shadow-md hover:scale-125 transition-all border-2 border-black"
                  >
                    <LikeIcon
                      size={14}
                      className={favorites.has(story.id) ? 'fill-[#DB2777] text-[#DB2777]' : 'text-gray-700'}
                    />
                  </button>
                </div>
                
                {/* Info */}
                <div className="p-3 relative bg-white">
                  <h3 className="text-gray-900 text-sm mb-1 line-clamp-2 font-bold">{story.title}</h3>
                  <p className="text-xs text-gray-600 mb-1 font-semibold">
                    @{story.artist.username.replace('@', '')} · {story.artist.location}
                  </p>
                  <div className="flex items-center gap-1 text-xs text-gray-700 font-bold">
                    <Heart size={12} className="text-[#DB2777]" />
                    {(story.likes ?? 0).toLocaleString()}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <BottomNav currentScreen="stories" onNavigate={onNavigate} />
    </div>
  );
}