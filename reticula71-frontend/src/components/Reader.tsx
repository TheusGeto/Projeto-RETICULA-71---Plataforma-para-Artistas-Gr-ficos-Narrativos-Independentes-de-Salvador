import { useState, useEffect } from 'react';
import { Work, Screen, User } from '../App';
import { ArrowLeft, ChevronDown, List, ChevronRight } from 'lucide-react';
import { LikeIcon, CommentIcon, ShareIcon, SaveIcon } from './CustomIcons';
import { InkSplash } from './InkSplash';
import { getLikeData, toggleLike } from '../utils/likesManager';
import { isBookmarked, toggleBookmark } from '../utils/bookmarksManager';
import { loadComments, addComment } from '../utils/commentsManager';

interface ReaderProps {
  work: Work;
  onNavigate: (screen: Screen) => void;
  onBack: () => void;
  initialChapterIndex?: number; // Novo: para começar em um capítulo específico
  currentUser: User;
}

const mockPages = [
  'https://images.unsplash.com/photo-1588497859490-85d1c17db96d?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=1080',
  'https://images.unsplash.com/photo-1760113671986-63ccb46ae202?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=1080',
  'https://images.unsplash.com/photo-1628522994788-53bc1b1502c5?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=1080',
  'https://images.unsplash.com/photo-1763732397864-5b860bb298b0?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=1080',
  'https://images.unsplash.com/photo-1599252441131-5aafffcf7740?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=1080'
];

const mockComments = [
  { id: '1', user: 'Carla Lima', avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=200&h=200&fit=crop', text: 'Adorei essa cena! A arte está incrível! 🔥', page: 1 },
  { id: '2', user: 'Rafael Costa', avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=200&h=200&fit=crop', text: 'Quando sai o próximo capítulo?', page: 1 },
  { id: '3', user: 'Juliana Souza', avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=200&h=200&fit=crop', text: 'Plot twist maravilhoso! Não esperava', page: 3 }
];

// Componente de ícone de tinta derramada customizado
function InkDropIcon({ filled, size = 24 }: { filled: boolean; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <path
        d="M12 2C12 2 7 7 7 12C7 14.7614 9.23858 17 12 17C14.7614 17 17 14.7614 17 12C17 7 12 2 12 2Z"
        fill={filled ? 'currentColor' : 'none'}
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M12 17C12 17 9 19 9 20.5C9 21.328 10.119 22 12 22C13.881 22 15 21.328 15 20.5C15 19 12 17 12 17Z"
        fill={filled ? 'currentColor' : 'none'}
        stroke="currentColor"
        strokeWidth="2"
      />
    </svg>
  );
}

export function Reader({ work, onNavigate, onBack, initialChapterIndex = 0, currentUser }: ReaderProps) {
  const [currentPage, setCurrentPage] = useState(0);
  const [likesCount, setLikesCount] = useState(work.likes);
  const [isLiked, setIsLiked] = useState(false);
  const [isSaved, setIsSaved] = useState(false);
  const [showComments, setShowComments] = useState(false);
  const [showChapters, setShowChapters] = useState(false);
  const [newComment, setNewComment] = useState('');
  const [currentChapterIndex, setCurrentChapterIndex] = useState(initialChapterIndex);
  const [currentPageInView, setCurrentPageInView] = useState(1);
  const [comments, setComments] = useState<any[]>([]);

  // Carregar estado de curtida, salvamento e comentários
  useEffect(() => {
    let active = true;

    const loadInitialState = async () => {
      const likeData = await getLikeData(currentUser.id, 'work', work.id, work.likes);
      setIsLiked(likeData.isLiked);
      setLikesCount(likeData.count);

      const bookmarkData = await isBookmarked(currentUser.id, 'work', work.id);
      if (!active) return;
      setIsSaved(bookmarkData);

      const workComments = await loadComments('work', work.id);
      if (!active) return;
      setComments(workComments);
    };

    loadInitialState();

    return () => {
      active = false;
    };
  }, [work.id, currentUser.id, work.likes]);

  // Reset página ao mudar de capítulo
  useEffect(() => {
    setCurrentPage(0);
    setCurrentPageInView(1);
    window.scrollTo(0, 0);
  }, [currentChapterIndex]);

  // Determinar as páginas a serem exibidas - CORREÇÃO CRÍTICA
  let pages: string[] = [];
  let chapters = work.chapters || [];
  
  if (work.type === 'serial' && chapters.length > 0 && chapters[currentChapterIndex]) {
    // Para obras serializadas, usar as páginas do capítulo atual (arquivosAnexados)
    pages = chapters[currentChapterIndex].pages || [];
  } else if (work.images && work.images.length > 0) {
    // Para posts comuns, usar as imagens da obra
    pages = work.images;
  } else {
    // Se não houver páginas, mostrar mensagem
    pages = [];
  }

  const totalPages = pages.length;
  const currentChapter = chapters[currentChapterIndex];
  const hasNextChapter = chapters.length > currentChapterIndex + 1;

  // Função para detectar se é PDF
  const isPDF = (url: string) => {
    return url.includes('.pdf') || url.startsWith('data:application/pdf');
  };

  // Navegar para o próximo capítulo
  const handleNextChapter = () => {
    if (hasNextChapter) {
      setCurrentChapterIndex(prev => prev + 1);
    }
  };

  const handleNextPage = () => {
    if (currentPage < totalPages - 1) {
      setCurrentPage(currentPage + 1);
      setCurrentPageInView(currentPage + 2);
      window.scrollTo(0, 0);
    }
  };

  const handlePrevPage = () => {
    if (currentPage > 0) {
      setCurrentPage(currentPage - 1);
      setCurrentPageInView(currentPage);
      window.scrollTo(0, 0);
    }
  };

  const handleAddComment = async () => {
    if (!newComment.trim()) return;
    try {
      const comment = await addComment(
        'work',
        work.id,
        newComment.trim(),
        currentUser.id,
        currentUser.name,
        currentUser.avatar || 'https://api.dicebear.com/7.x/avataaars/svg?seed=default'
      );

      if (comment) {
        setNewComment('');
        // Atualizar lista local sem recarregar tudo
        setComments(prev => [comment, ...prev]);

      }
    } catch (err) {
      console.error('Falha ao adicionar comentário no Reader:', err);
      // opcional: mostrar aviso ao usuário
    }
  };

  const handleLikeToggle = async () => {
    const newData = await toggleLike(currentUser.id, 'work', work.id, likesCount);
    setIsLiked(newData.isLiked);
    setLikesCount(newData.count);
  };

  const handleSaveToggle = async () => {
    const isSaved = await toggleBookmark(currentUser.id, 'work', work.id);
    setIsSaved(isSaved);
  };

  // Mudar para um capítulo específico
  const handleSelectChapter = (index: number) => {
    if (!chapters[index]) return;
    setCurrentChapterIndex(index);
    setShowChapters(false);
  };

  return (
    <div className="min-h-screen bg-black">
      {/* Header Flutuante com estilo mangá */}
      <div className="fixed top-0 left-0 right-0 bg-gradient-to-b from-black via-black/95 to-transparent p-4 z-50 border-b-2 border-[#B8F23D]/30">
        <div className="max-w-4xl mx-auto">
          <div className="flex items-center gap-3">
            <button 
              onClick={onBack} 
              className="text-white hover:text-[#B8F23D] transition-colors p-2 rounded-full hover:bg-white/10 border-2 border-transparent hover:border-[#B8F23D]"
            >
              <ArrowLeft size={24} />
            </button>
            <div className="flex-1">
              <p className="text-white font-bold">{work.title}</p>
              <p className="text-xs text-[#B8F23D] font-semibold">📖 Cap. {currentChapter?.chapterNumber || 1}</p>
            </div>
            <button
              onClick={() => setShowChapters(!showChapters)}
              className="bg-[#B8F23D]/20 backdrop-blur-sm text-[#B8F23D] px-4 py-2 rounded-full hover:bg-[#B8F23D]/30 transition-all text-xs flex items-center gap-1 font-bold border-2 border-[#B8F23D]/50"
            >
              <List size={16} />
              Capítulos
            </button>
          </div>
        </div>
      </div>

      {/* Leitor Vertical - Scroll Contínuo */}
      <div className="pt-20 pb-32">
        <div className="max-w-4xl mx-auto space-y-1">
          {pages.map((page, index) => (
            <div key={index} className="relative group">
              {/* Borda colorida no topo de cada página */}
              <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-[#B8F23D] via-[#E9553F] to-[#171717] z-10"></div>
              
              <img
                src={page}
                alt={`Página ${index + 1}`}
                className="w-full h-auto"
              />
              
              {/* Contador de página estilizado */}
              <div className="absolute bottom-4 right-4 bg-black/80 backdrop-blur-sm text-white px-4 py-2 rounded-full text-xs font-bold border-2 border-[#B8F23D] shadow-lg opacity-0 group-hover:opacity-100 transition-opacity">
                📄 {index + 1} / {totalPages}
              </div>
              
              {/* Indicador de progresso na lateral esquerda */}
              <div className="absolute left-0 top-0 bottom-0 w-1 bg-gradient-to-b from-transparent via-[#B8F23D] to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
            </div>
          ))}

          {/* Final do Capítulo com estilo Retícula 71 */}
          <div className="relative bg-gradient-to-b from-black via-[#171717] to-black py-16 text-center overflow-hidden">
            {/* Padrão de estrelas/energia */}
            <div className="absolute inset-0 opacity-10" style={{
              backgroundImage: 'radial-gradient(circle, white 2px, transparent 2px)',
              backgroundSize: '30px 30px'
            }}></div>
            
            {/* Linhas de velocidade mangá */}
            <div className="absolute inset-0 opacity-20">
              <div className="absolute top-20 left-0 right-0 h-px bg-gradient-to-r from-transparent via-[#B8F23D] to-transparent"></div>
              <div className="absolute top-32 left-0 right-0 h-px bg-gradient-to-r from-transparent via-[#E9553F] to-transparent"></div>
              <div className="absolute bottom-32 left-0 right-0 h-px bg-gradient-to-r from-transparent via-[#B8F23D] to-transparent"></div>
              <div className="absolute bottom-20 left-0 right-0 h-px bg-gradient-to-r from-transparent via-[#E9553F] to-transparent"></div>
            </div>
            
            <div className="relative z-10">
              {/* Badge de conclusão */}
              <div className="inline-block mb-4">
                <div className="bg-[#B8F23D] text-[#171717] px-6 py-3 rounded-full font-black text-sm border-4 border-black shadow-2xl">
                  ✨ CAPÍTULO COMPLETO ✨
                </div>
              </div>
              
              <div className="text-white mb-6">
                <h3 className="text-3xl mb-3 font-black">Fim do Capítulo {currentChapter?.chapterNumber || 1}</h3>
                <p className="text-[#B8F23D] font-bold">🎉 Parabéns! Você completou este capítulo!</p>
              </div>

              <div className="flex gap-3 justify-center max-w-sm mx-auto px-4">
                <button
                  onClick={onBack}
                  className="flex-1 bg-white/10 backdrop-blur-sm text-white py-3 rounded-xl hover:bg-white/20 transition-all font-bold border-2 border-white/30"
                >
                  ← Voltar
                </button>
                
                {/* Botão "Próximo Capítulo" - SOMENTE se existir próximo capítulo */}
                {hasNextChapter && (
                  <button
                    onClick={handleNextChapter}
                    className="flex-1 bg-[#B8F23D] text-[#171717] py-3 rounded-xl hover:scale-105 transition-all font-black border-4 border-black shadow-lg flex items-center justify-center gap-2"
                  >
                    Próximo Capítulo
                    <ChevronRight size={20} />
                  </button>
                )}
              </div>

              {/* Easter egg: Balão de quadrinho */}
              <div className="mt-8 inline-block relative">
                <div className="bg-white text-gray-800 px-6 py-3 rounded-2xl text-sm relative shadow-lg">
                  <div className="absolute -bottom-2 left-1/2 -ml-2 w-0 h-0 border-l-8 border-r-8 border-t-8 border-transparent border-t-white" />
                  Obrigado por ler! 💛
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Controles Flutuantes Inferiores */}
      <div className="fixed bottom-0 left-0 right-0 bg-gradient-to-t from-black/90 to-transparent p-4 z-50">
        <div className="max-w-4xl mx-auto">
          {/* Contador de Página */}
          <div className="text-center mb-3">
            <div className="inline-block bg-white/10 backdrop-blur-sm text-white px-4 py-2 rounded-full text-sm">
              Página {currentPageInView} de {totalPages} | Cap. {currentChapter?.chapterNumber || 1}
            </div>
          </div>

          {/* Action buttons com ícones únicos */}
          <div className="flex items-center justify-around">
            <button
              onClick={handleLikeToggle}
              className="flex flex-col items-center gap-1 group"
            >
              <LikeIcon 
                size={24}
                filled={isLiked}
                className={`transition-all ${isLiked ? 'text-[#E9553F]' : 'text-white group-hover:text-[#E9553F]'}`}
              />
              <span className="text-xs text-gray-300">Curtir</span>
            </button>
            
            <button
              onClick={() => setShowComments(!showComments)}
              className="flex flex-col items-center gap-1 group"
            >
              <CommentIcon 
                size={24}
                className="text-white group-hover:text-[#B8F23D] transition-colors"
              />
              <span className="text-xs text-gray-300">Comentar</span>
            </button>
            
            <button className="flex flex-col items-center gap-1 group">
              <ShareIcon 
                size={24}
                className="text-white group-hover:text-[#B8F23D] transition-colors"
              />
              <span className="text-xs text-gray-300">Compartilhar</span>
            </button>
            
            <button
              onClick={handleSaveToggle}
              className="flex flex-col items-center gap-1 group"
            >
              <SaveIcon
                size={24}
                filled={isSaved}
                className={`transition-all ${
                  isSaved ? 'text-[#B8F23D]' : 'text-white group-hover:text-[#B8F23D]'
                }`}
              />
              <span className="text-xs text-gray-300">Marcar</span>
            </button>
          </div>
        </div>
      </div>

      {/* Dropdown de Capítulos */}
      {showChapters && (
        <div className="fixed inset-0 bg-black/80 z-50 flex items-start pt-20" onClick={() => setShowChapters(false)}>
          <div className="bg-white w-full max-w-md mx-auto rounded-t-3xl overflow-hidden" onClick={(e) => e.stopPropagation()}>
            <div className="p-4 border-b border-gray-100">
              <div className="flex items-center justify-between">
                <h3 className="text-gray-800">Selecionar Capítulo</h3>
                <button
                  onClick={() => setShowChapters(false)}
                  className="text-gray-600 hover:text-gray-800"
                >
                  <ChevronDown size={24} />
                </button>
              </div>
            </div>
            
            <div className="max-h-96 overflow-y-auto">
              {chapters.map((chapter, index) => (
                <button
                  key={chapter.id}
                  onClick={() => handleSelectChapter(index)}
                  className={`w-full text-left p-4 hover:bg-gray-50 transition-all border-b border-gray-50 ${
                    currentChapter?.id === chapter.id ? 'bg-[#B8F23D]/10' : ''
                  }`}
                >
                  <p className="text-gray-800 text-sm">{chapter.title}</p>
                  {currentChapter?.id === chapter.id && (
                    <p className="text-xs text-[#171717] mt-1">Lendo agora</p>
                  )}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Comments Panel */}
      {showComments && (
        <div className="fixed inset-0 bg-black/80 z-50 flex items-end" onClick={() => setShowComments(false)}>
          <div className="bg-white w-full max-h-[70vh] rounded-t-3xl overflow-y-auto" onClick={(e) => e.stopPropagation()}>
            <div className="sticky top-0 bg-white border-b border-gray-100 p-4 flex items-center justify-between shadow-sm">
              <h3 className="text-gray-800">Comentários</h3>
              <button
                onClick={() => setShowComments(false)}
                className="text-gray-600 hover:text-gray-800 text-2xl w-8 h-8"
              >
                ×
              </button>
            </div>
            
            <div className="p-4">
              {/* Add comment */}
              <div className="mb-4 flex gap-2">
                <input
                  type="text"
                  value={newComment}
                  onChange={(e) => setNewComment(e.target.value)}
                  placeholder="Adicione um comentário..."
                  className="flex-1 px-4 py-2 border border-gray-200 rounded-full focus:border-[#B8F23D] focus:outline-none focus:ring-2 focus:ring-[#B8F23D]/20 text-sm"
                />
                <button
                  onClick={handleAddComment}
                  className="bg-[#B8F23D] text-[#171717] px-6 py-2 rounded-full hover:bg-[#F59E0B] transition-all text-sm"
                >
                  Enviar
                </button>
              </div>

              {/* Comments list */}
              <div className="space-y-4">
                {comments.length === 0 ? (
                  <div className="text-center py-8 text-gray-500 text-sm">
                    Nenhum comentário ainda. Seja o primeiro! 💬
                  </div>
                ) : (
                  comments.map((comment) => (
                    <div key={comment.id} className="flex gap-3">
                      <img
                        src={comment.author.avatar}
                        alt={comment.author.name}
                        className="w-10 h-10 rounded-full border-2 border-[#B8F23D] object-cover flex-shrink-0"
                      />
                      <div className="flex-1">
                        {/* Balão de quadrinho para comentário */}
                        <div className="bg-gray-50 rounded-2xl rounded-tl-none p-3 relative">
                          <div className="absolute -left-2 top-0 w-0 h-0 border-t-8 border-r-8 border-transparent border-r-gray-50" />
                          <p className="text-gray-800 text-sm font-bold mb-1">{comment.author.name}</p>
                          <p className="text-gray-700 text-sm">{comment.text}</p>
                          <p className="text-xs text-gray-400 mt-1">
                            {new Date(comment.timestamp).toLocaleDateString('pt-BR', {
                              day: '2-digit',
                              month: 'short',
                              hour: '2-digit',
                              minute: '2-digit'
                            })}
                          </p>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
