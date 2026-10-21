import { useState, useEffect } from 'react';
import { User, Work, Screen, Post } from '../App';
import { BottomNav } from './BottomNav';
import { ErrorBoundary } from './ErrorBoundary';
import { MessageCircle } from 'lucide-react';
import { LikeIcon, CommentIcon, ShareIcon, SaveIcon } from './CustomIcons';
import symbolLogo from "../assets/simboloaxelab.png"
import { getLikeData, toggleLike } from '../utils/likesManager';
import { getCommentsCount } from '../utils/commentsManager';
import { CommentsModal } from './CommentsModal';
import { CommentableType } from '../utils/commentsManager';
import { isBookmarked, toggleBookmark } from '../utils/bookmarksManager';
import { fetchWorks, fetchPosts } from '../services/api';

interface HomeProps {
  user: User;
  onNavigate: (screen: Screen) => void;
  onViewWork: (work: Work) => void;
  onViewProfile: (user: User) => void;
}

const mockWorks: Work[] = [
  {
    id: '1',
    title: 'Orixás do Pelourinho',
    cover: 'https://images.unsplash.com/photo-1588497859490-85d1c17db96d?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxjb21pYyUyMGJvb2slMjBjb2xvcmZ1bHxlbnwxfHx8fDE3NjU0MDI5NjZ8MA&ixlib=rb-4.1.0&q=80&w=1080',
    artist: {
      id: '2',
      name: 'Mariana Santos',
      username: '@marianarts',
      type: 'artist',
      avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=200&h=200&fit=crop',
      location: 'Salvador, BA',
      followers: 3420,
      following: 180,
      views: 89500,
      works: 45,
      posts: 32
    },
    category: 'Mangá',
    tags: ['fantasia', 'cultura baiana', 'mitologia'],
    pages: 42,
    likes: 1247,
    views: 5890,
    description: 'Uma aventura épica misturando mitologia dos orixás com estética mangá'
  },
  {
    id: '2',
    title: 'Cidade Baixa Chronicles',
    cover: 'https://images.unsplash.com/photo-1628522994788-53bc1b1502c5?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxzdHJlZXQlMjBhcnQlMjBncmFmZml0aXxlbnwxfHx8fDE3NjUzNDkxNjZ8MA&ixlib=rb-4.1.0&q=80&w=1080',
    artist: {
      id: '3',
      name: 'Carlos Eduardo',
      username: '@cadu_comics',
      type: 'artist',
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&h=200&fit=crop',
      location: 'Salvador, BA',
      followers: 2890,
      following: 120,
      views: 67200,
      works: 32,
      posts: 18
    },
    category: 'Quadrinho',
    tags: ['urbano', 'ação', 'salvador'],
    pages: 28,
    likes: 892,
    views: 3450,
    description: 'Histórias das ruas de Salvador com muita ação e humor'
  },
  {
    id: '3',
    title: 'Iansã: Guerreira dos Ventos',
    cover: 'https://images.unsplash.com/photo-1760113671986-63ccb46ae202?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxtYW5nYSUyMGFydCUyMGlsbHVzdHJhdGlvbnxlbnwxfHx8fDE3NjU0MDI5NjZ8MA&ixlib=rb-4.1.0&q=80&w=1080',
    artist: {
      id: '4',
      name: 'Ana Paula Silva',
      username: '@anapauladraws',
      type: 'artist',
      avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=200&h=200&fit=crop',
      location: 'Salvador, BA',
      followers: 5120,
      following: 255,
      views: 123400,
      works: 67,
      posts: 26
    },
    category: 'Mangá',
    tags: ['fantasia', 'orixás', 'aventura'],
    pages: 55,
    likes: 2134,
    views: 8920,
    description: 'A jornada de Iansã pelos reinos dos ventos'
  }
];

export function Home({ user, onNavigate, onViewWork, onViewProfile }: HomeProps) {
  const [savedWorks, setSavedWorks] = useState<Set<string>>(new Set());
  const [allWorks, setAllWorks] = useState<Work[]>([]);
  const [allPosts, setAllPosts] = useState<Post[]>([]);
  
  // Estados de curtidas e contagens para cada obra/post
  const [workLikes, setWorkLikes] = useState<Record<string, { count: number; isLiked: boolean }>>({});
  const [postLikes, setPostLikes] = useState<Record<string, { count: number; isLiked: boolean }>>({});

  // Estados de comentários
  const [workComments, setWorkComments] = useState<Record<string, number>>({});
  const [postComments, setPostComments] = useState<Record<string, number>>({});
  const [commentsModal, setCommentsModal] = useState<{
    isOpen: boolean;
    type: CommentableType;
    itemId: string;
    itemTitle: string;
  }>({
    isOpen: false,
    type: 'work',
    itemId: '',
    itemTitle: ''
  });

  // Carregar obras do backend
  useEffect(() => {
    const loadWorks = async () => {
      try {
        const works = await fetchWorks();
        setAllWorks(works);
      } catch (error) {
        console.error('Erro ao carregar obras:', error);
        setAllWorks([]);
      }
    };

    loadWorks();
  }, [user.id]);

  useEffect(() => {
    const loadWorkStates = async () => {
      const likesState: Record<string, { count: number; isLiked: boolean }> = {};
      const commentsState: Record<string, number> = {};
      const bookmarked = new Set<string>();

      const bookmarkChecks = await Promise.all(
        allWorks.map(async work => {
          const saved = await isBookmarked(user.id, 'work', work.id);
          return { workId: work.id, saved };
        })
      );

      await Promise.all(
        allWorks.map(async work => {
          likesState[work.id] = await getLikeData(user.id, 'work', work.id, work.likes);
          commentsState[work.id] = await getCommentsCount('work', work.id);
        })
      );

      bookmarkChecks.forEach(check => {
        if (check.saved) {
          bookmarked.add(check.workId);
        }
      });

      setWorkLikes(likesState);
      setWorkComments(commentsState);
      setSavedWorks(bookmarked);
    };

    loadWorkStates();
  }, [user.id, allWorks]);

  // Carregar postagens do backend
  useEffect(() => {
    const loadPosts = async () => {
      try {
        const posts = await fetchPosts();
        setAllPosts(posts);
      } catch (error) {
        console.error('Erro ao carregar postagens:', error);
        setAllPosts([]);
      }
    };

    loadPosts();
  }, [user.id]);

  useEffect(() => {
    const loadPostStates = async () => {
      const likesState: Record<string, { count: number; isLiked: boolean }> = {};
      const commentsState: Record<string, number> = {};
      await Promise.all(
        allPosts.map(async (post: Post) => {
          likesState[post.id] = await getLikeData(user.id, 'post', post.id, post.likes);
          commentsState[post.id] = await getCommentsCount('post', post.id);
        })
      );
      setPostLikes(likesState);
      setPostComments(commentsState);
    };

    loadPostStates();
  }, [user.id, allPosts]);

  const handleWorkLike = async (workId: string) => {
    const currentData = workLikes[workId];
    const fallbackCount = currentData?.count ?? 0;
    const newData = await toggleLike(user.id, 'work', workId, fallbackCount);

    setWorkLikes(prev => ({
      ...prev,
      [workId]: newData
    }));

    setAllWorks(prev => prev.map(work =>
      work.id === workId ? { ...work, likes: newData.count } : work
    ));
  };

  const handlePostLike = async (postId: string) => {
    const currentData = postLikes[postId];
    const fallbackCount = currentData?.count ?? 0;
    const newData = await toggleLike(user.id, 'post', postId, fallbackCount);

    setPostLikes(prev => ({
      ...prev,
      [postId]: newData
    }));

    setAllPosts(prev => prev.map(post =>
      post.id === postId ? { ...post, likes: newData.count } : post
    ));
  };

  const toggleSave = async (workId: string) => {
    const isSaved = await toggleBookmark(user.id, 'work', workId);
    
    // Atualizar UI local
    const newSaved = new Set(savedWorks);
    if (isSaved) {
      newSaved.add(workId);
    } else {
      newSaved.delete(workId);
    }
    setSavedWorks(newSaved);
  };

  const openCommentsModal = (type: CommentableType, itemId: string, itemTitle: string) => {
    setCommentsModal({
      isOpen: true,
      type,
      itemId,
      itemTitle
    });
  };

  const closeCommentsModal = () => {
    setCommentsModal(prev => ({ ...prev, isOpen: false }));
  };

  const handleCommentAdded = async (createdComment?: any) => {
    // If we have the created comment, update local counters immediately without extra API call
    if (createdComment) {
      if (createdComment.target_type === 'work') {
        setWorkComments(prev => ({
          ...prev,
          [createdComment.target_id]: (prev[createdComment.target_id] || 0) + 1
        }));
      } else if (createdComment.target_type === 'post') {
        setPostComments(prev => ({
          ...prev,
          [createdComment.target_id]: (prev[createdComment.target_id] || 0) + 1
        }));
      }
      return;
    }

    // Fallback: fetch fresh counts
    if (commentsModal.type === 'work') {
      const updatedCount = await getCommentsCount('work', commentsModal.itemId);
      setWorkComments(prev => ({
        ...prev,
        [commentsModal.itemId]: updatedCount
      }));
    } else if (commentsModal.type === 'post') {
      const updatedCount = await getCommentsCount('post', commentsModal.itemId);
      setPostComments(prev => ({
        ...prev,
        [commentsModal.itemId]: updatedCount
      }));
    }
  };

  return (
    <div className="min-h-screen bg-[#FFF8E7] pb-20">
      {/* Header */}
      <div className="bg-white border-b-4 border-[#1E3A8A] p-0 h-20 sticky top-0 z-40 shadow-xl relative overflow-hidden">
        {/* Padrão de meio-tom estilo mangá */}
        <div className="absolute inset-0 opacity-5" style={{
          backgroundImage: 'radial-gradient(circle, #1E3A8A 1px, transparent 1px)',
          backgroundSize: '10px 10px'
        }}></div>
        <div className="max-w-lg mx-auto relative z-10 h-full flex flex-col sm:flex-row items-center justify-between px-4 py-3 gap-3">
            <img 
              src={symbolLogo} 
              alt="AxéLab" 
              className="h-14"
            />
            <button 
              onClick={() => onNavigate('messages')}
              className="text-[#1E3A8A] hover:text-[#DB2777] transition-colors relative"
            >
              <MessageCircle size={24} />
              {/* Badge de notificação estilo mangá */}
              <span className="absolute -top-1 -right-1 w-3 h-3 bg-[#DB2777] rounded-full border-2 border-white"></span>
            </button>
          </div>
        </div>

      <div className="max-w-lg mx-auto">
        {/* Featured Section */}
        <div className="p-4">
          <div className="flex items-center gap-2 mb-3">
            <div className="w-1 h-6 bg-[#FBBF24]"></div>
            <h2 className="text-[#1E3A8A] text-sm uppercase tracking-wide font-bold">
              Destaques ⚡
            </h2>
          </div>
          <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-hide">
            {allWorks.filter(work => (work.likes || 0) >= 10).slice(0, 3).map((work, index) => {
              const accentColors = ['#FBBF24', '#DB2777', '#1E3A8A'];
              const accentColor = accentColors[index % 3];
              return (
                <div
                  key={work.id}
                  onClick={() => onViewWork(work)}
                  className="flex-shrink-0 w-28 sm:w-32 cursor-pointer group"
                >
                  <div className="relative rounded-xl overflow-hidden shadow-lg group-hover:shadow-2xl transition-all border-4 border-black" style={{ transform: 'rotate(-1deg)' }}>
                    <img
                      src={work.cover}
                      alt={work.title}
                      className="w-full h-44 sm:h-48 object-cover"
                    />
                    {/* Borda superior colorida estilo quadrinho */}
                    <div className="absolute top-0 left-0 right-0 h-2" style={{ backgroundColor: accentColor }}></div>
                    <div className="absolute bottom-0 left-0 right-0 bg-black p-2">
                      <p className="text-white text-xs truncate font-bold">{work.title}</p>
                    </div>
                    {/* Estrela de destaque */}
                    <div className="absolute -top-2 -right-2 w-8 h-8 bg-[#FBBF24] rounded-full border-2 border-black flex items-center justify-center text-xs rotate-12">
                      ★
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Descobertas Section */}
        <div className="px-4 py-6">
          <div className="flex items-center gap-2 mb-3">
            <div className="w-1 h-6 bg-[#DB2777]"></div>
            <h2 className="text-[#1E3A8A] text-sm uppercase tracking-wide font-bold">
              Descobertas 🔬
            </h2>
          </div>
          <div className="flex gap-4 overflow-x-auto pb-2 scrollbar-hide">
            {mockWorks.map((work) => (
              <div
                key={`discovery-${work.id}`}
                onClick={() => onViewProfile(work.artist)}
                className="flex-shrink-0 text-center cursor-pointer group"
              >
                <div className="relative mb-2">
                  <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full overflow-hidden border-4 border-black shadow-lg" style={{
                    boxShadow: '4px 4px 0px #1E3A8A'
                  }}>
                    <img
                      src={work.artist.avatar}
                      alt={work.artist.name}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  {/* Badge de energia */}
                  <div className="absolute -bottom-1 -right-1 w-6 h-6 bg-[#FBBF24] rounded-full border-2 border-black flex items-center justify-center text-xs">
                    ⚡
                  </div>
                </div>
                <p className="text-sm text-gray-900 truncate w-20 font-semibold">
                  {work.artist.name.split(' ')[0]}
                </p>
                <p className="text-xs text-gray-600">{(work.artist.followers ?? 0).toLocaleString()}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Feed */}
        <div className="mt-2">
          <div className="flex items-center gap-2 px-4 mb-3">
            <div className="w-1 h-6 bg-[#1E3A8A]"></div>
            <h2 className="text-[#1E3A8A] text-sm uppercase tracking-wide font-bold">
              Seu Feed 📚
            </h2>
          </div>
          {allWorks.map((work, index) => {
            // Cores e estilos alternados para cada post
            const borderColors = ['#FBBF24', '#DB2777', '#1E3A8A'];
            const borderColor = borderColors[index % 3];
            const rotation = index % 2 === 0 ? '-1deg' : '1deg';
            
            return (
              <div 
                key={`feed-${work.id}`} 
                className="bg-white mb-6 rounded-2xl shadow-2xl overflow-hidden border-4 border-black mx-3 relative"
                style={{ 
                  transform: `rotate(${rotation})`,
                  boxShadow: `6px 6px 0px ${borderColor}`
                }}
              >
                {/* Padrão de meio-tom no canto */}
                <div className="absolute top-0 right-0 w-20 h-20 opacity-10" style={{
                  backgroundImage: `radial-gradient(circle, ${borderColor} 2px, transparent 2px)`,
                  backgroundSize: '8px 8px'
                }}></div>

                {/* Faixa superior decorativa */}
                <div className="h-3 relative overflow-hidden" style={{ backgroundColor: borderColor }}>
                  <div className="absolute inset-0" style={{
                    backgroundImage: 'repeating-linear-gradient(45deg, transparent, transparent 10px, rgba(0,0,0,0.1) 10px, rgba(0,0,0,0.1) 20px)'
                  }}></div>
                </div>

                {/* Post header */}
                <div className="flex items-center gap-3 p-4 bg-white">
                  <div className="relative">
                    <div className="w-12 h-12 rounded-full overflow-hidden border-3 border-black shadow-md">
                      <img
                        src={work.artist.avatar}
                        alt={work.artist.name}
                        className="w-full h-full object-cover"
                        onClick={() => onViewProfile(work.artist)}
                      />
                    </div>
                    {/* Badge de status ativo */}
                    <div className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full border-2 border-white" style={{ backgroundColor: borderColor }}></div>
                  </div>
                  <div className="flex-1">
                    <p 
                      className="text-gray-900 text-sm cursor-pointer hover:text-[#1E3A8A] font-bold"
                      onClick={() => onViewProfile(work.artist)}
                    >
                      {work.artist.name}
                    </p>
                    <p className="text-xs text-gray-600">📍 {work.artist.location}</p>
                  </div>
                  <div className="relative">
                    <span className="text-xs bg-black text-white px-3 py-1.5 font-bold uppercase tracking-wide relative z-10">
                      {work.category}
                    </span>
                    {/* Sombra estilo quadrinho */}
                    <div className="absolute inset-0 translate-x-1 translate-y-1" style={{ backgroundColor: borderColor }}></div>
                  </div>
                </div>

                {/* Post image com efeito de painel de mangá */}
                <div 
                  className="cursor-pointer relative overflow-hidden"
                  onClick={() => onViewWork(work)}
                >
                  <img
                    src={work.cover}
                    alt={work.title}
                    className="w-full h-64 sm:h-80 object-cover"
                  />
                  {/* Efeito de brilho/destaque estilo mangá no canto */}
                  <div className="absolute top-4 right-4">
                    <div className="relative w-12 h-12">
                      <div className="absolute inset-0 bg-white opacity-60 rounded-full blur-sm"></div>
                      <div className="absolute inset-2 bg-white opacity-80 rounded-full"></div>
                      <div className="absolute inset-4 bg-white rounded-full"></div>
                    </div>
                  </div>
                  {/* Bordas internas estilo painel */}
                  <div className="absolute inset-0 border-4 border-black pointer-events-none"></div>
                </div>

                {/* Post actions */}
                <div className="p-4 bg-white">
                  <div className="flex items-center gap-6 mb-3">
                    <button 
                      onClick={() => handleWorkLike(work.id)}
                      className="flex items-center gap-2 group"
                    >
                      <LikeIcon
                        size={26}
                        filled={workLikes[work.id]?.isLiked}
                        className={`transition-all ${
                          workLikes[work.id]?.isLiked
                            ? 'text-[#DB2777]'
                            : 'text-gray-700 group-hover:text-[#DB2777] group-hover:scale-110'
                        }`}
                      />
                      <span className="text-sm text-gray-900 font-bold">
                        {(workLikes[work.id]?.count ?? work.likes ?? 0).toLocaleString()}
                      </span>
                    </button>
                    <button 
                      onClick={() => openCommentsModal('work', work.id, work.title)}
                      className="flex items-center gap-2 group"
                    >
                      <CommentIcon 
                        size={26} 
                        className="text-gray-700 group-hover:text-[#1E3A8A] transition-all group-hover:scale-110" 
                      />
                      <span className="text-sm text-gray-900 font-bold">{workComments[work.id] || 0}</span>
                    </button>
                    <button className="flex items-center gap-2 group">
                      <ShareIcon 
                        size={26} 
                        className="text-gray-700 group-hover:text-[#1E3A8A] transition-all group-hover:scale-110" 
                      />
                    </button>
                    <button 
                      onClick={() => toggleSave(work.id)}
                      className="ml-auto"
                    >
                      <SaveIcon
                        size={26}
                        filled={savedWorks.has(work.id)}
                        className={`transition-all ${
                          savedWorks.has(work.id)
                            ? 'text-[#FBBF24]'
                            : 'text-gray-700 hover:text-[#FBBF24] hover:scale-110'
                        }`}
                      />
                    </button>
                  </div>

                  <div>
                    <p className="text-gray-900 mb-2 text-sm">
                      <span className="font-black text-[#1E3A8A]">{work.artist.name}</span>{' '}
                      <span className="font-semibold">{work.title}</span>
                    </p>
                    <p className="text-sm text-gray-700 mb-3">{work.description}</p>
                    <div className="flex flex-wrap gap-2">
                      {work.tags.map((tag) => (
                        <span
                          key={tag}
                          className="text-xs font-bold text-[#1E3A8A] bg-[#FBBF24]/20 px-3 py-1.5 rounded-full border-2 border-[#1E3A8A]/20 relative"
                        >
                          #{tag}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Faixa inferior decorativa */}
                <div className="h-2" style={{ backgroundColor: borderColor }}></div>
              </div>
            );
          })}

          {/* Postagens comuns */}
          {allPosts.map((post, index) => {
            const borderColors = ['#FBBF24', '#DB2777', '#1E3A8A'];
            const borderColor = borderColors[(allWorks.length + index) % 3];
            const rotation = (allWorks.length + index) % 2 === 0 ? '-1deg' : '1deg';
            
            return (
              <div 
                key={`post-${post.id}`} 
                className="bg-white mb-6 rounded-2xl shadow-2xl overflow-hidden border-4 border-black mx-3 relative"
                style={{ 
                  transform: `rotate(${rotation})`,
                  boxShadow: `6px 6px 0px ${borderColor}`
                }}
              >
                {/* Faixa superior decorativa */}
                <div className="h-3 relative overflow-hidden" style={{ backgroundColor: borderColor }}>
                  <div className="absolute inset-0" style={{
                    backgroundImage: 'repeating-linear-gradient(45deg, transparent, transparent 10px, rgba(0,0,0,0.1) 10px, rgba(0,0,0,0.1) 20px)'
                  }}></div>
                </div>

                {/* Post header */}
                <div className="flex items-center gap-3 p-4 bg-white">
                  <div className="relative">
                    <div className="w-12 h-12 rounded-full overflow-hidden border-3 border-black shadow-md">
                      <img
                        src={post.author.avatar}
                        alt={post.author.name}
                        className="w-full h-full object-cover"
                        onClick={() => onViewProfile(post.author)}
                      />
                    </div>
                    <div className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full border-2 border-white" style={{ backgroundColor: borderColor }}></div>
                  </div>
                  <div className="flex-1">
                    <p 
                      className="text-gray-900 text-sm cursor-pointer hover:text-[#1E3A8A] font-bold"
                      onClick={() => onViewProfile(post.author)}
                    >
                      {post.author.name}
                    </p>
                    <p className="text-xs text-gray-600">📍 {post.author.location}</p>
                  </div>
                  <div className="relative">
                    <span className="text-xs bg-black text-white px-3 py-1.5 font-bold uppercase tracking-wide relative z-10">
                      Postagem
                    </span>
                    <div className="absolute inset-0 translate-x-1 translate-y-1" style={{ backgroundColor: borderColor }}></div>
                  </div>
                </div>

                {/* Post content */}
                <div className="px-4 pb-3">
                  {post.content && (
                    <p className="text-sm text-gray-800 font-semibold">{post.content}</p>
                  )}
                </div>

                {/* Post media */}
                {post.media && post.media.length > 0 && (
                  <div className={`grid gap-1 ${post.media.length === 1 ? 'grid-cols-1' : 'grid-cols-1 sm:grid-cols-2'}`}>
                    {post.media.map((media, mediaIndex) => (
                      <div key={mediaIndex} className="relative overflow-hidden">
                        {post.mediaType === 'video' ? (
                          <video src={media} className="w-full h-48 sm:h-64 object-cover" controls />
                        ) : (
                          <img src={media} alt={`Media ${mediaIndex + 1}`} className="w-full h-48 sm:h-64 object-cover" />
                        )}
                        <div className="absolute inset-0 border-4 border-black pointer-events-none"></div>
                      </div>
                    ))}
                  </div>
                )}

                {/* Post actions */}
                <div className="p-4 bg-white">
                  <div className="flex items-center gap-6">
                    <button 
                      onClick={() => handlePostLike(post.id)}
                      className="flex items-center gap-2 group"
                    >
                      <LikeIcon
                        size={26}
                        filled={postLikes[post.id]?.isLiked}
                        className={`transition-all ${
                          postLikes[post.id]?.isLiked
                            ? 'text-[#DB2777]'
                            : 'text-gray-700 group-hover:text-[#DB2777] group-hover:scale-110'
                        }`}
                      />
                      <span className="text-sm text-gray-900 font-bold">{(postLikes[post.id]?.count ?? post.likes ?? 0).toLocaleString()}</span>
                    </button>
                    <button 
                      onClick={() => openCommentsModal('post', post.id, post.author.name)}
                      className="flex items-center gap-2 group"
                    >
                      <CommentIcon 
                        size={26} 
                        className="text-gray-700 group-hover:text-[#1E3A8A] transition-all group-hover:scale-110" 
                      />
                      <span className="text-sm text-gray-900 font-bold">{postComments[post.id] || 0}</span>
                    </button>
                    <button className="flex items-center gap-2 group">
                      <ShareIcon 
                        size={26} 
                        className="text-gray-700 group-hover:text-[#1E3A8A] transition-all group-hover:scale-110" 
                      />
                    </button>
                    <button className="ml-auto">
                      <SaveIcon
                        size={26}
                        filled={false}
                        className="text-gray-700 hover:text-[#FBBF24] hover:scale-110 transition-all"
                      />
                    </button>
                  </div>
                </div>

                {/* Faixa inferior decorativa */}
                <div className="h-2" style={{ backgroundColor: borderColor }}></div>
              </div>
            );
          })}
        </div>
      </div>

      <BottomNav currentScreen="home" onNavigate={onNavigate} />
      <ErrorBoundary>
        <CommentsModal
          isOpen={commentsModal.isOpen}
          type={commentsModal.type}
          itemId={commentsModal.itemId}
          itemTitle={commentsModal.itemTitle}
          user={user}
          onClose={closeCommentsModal}
          onCommentAdded={handleCommentAdded}
        />
      </ErrorBoundary>
    </div>
  );
}