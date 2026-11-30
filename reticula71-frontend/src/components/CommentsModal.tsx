import { LikeIcon, CommentIcon } from './CustomIcons';
import { useState, useEffect, useRef, FormEvent } from 'react';
import { X, Heart, Send } from 'lucide-react';
import { Comment, CommentableType, loadComments, addComment, toggleCommentLike } from '../utils/commentsManager';
import { User } from '../App';

interface CommentsModalProps {
  isOpen: boolean;
  onClose: () => void;
  type: CommentableType;
  itemId: string;
  itemTitle: string;
  user: User;
  onCommentAdded?: (comment?: Comment) => void;
}

export function CommentsModal({ 
  isOpen, 
  onClose, 
  type, 
  itemId, 
  itemTitle,
  user,
  onCommentAdded 
}: CommentsModalProps) {
  const [comments, setComments] = useState<Comment[]>([]);
  const [newComment, setNewComment] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    const previous = document.activeElement as HTMLElement | null;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
      if (event.key !== 'Tab') return;
      const elements = dialogRef.current?.querySelectorAll<HTMLElement>('button:not(:disabled),textarea');
      if (!elements?.length) return;
      const first = elements[0], last = elements[elements.length - 1];
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
    };
    document.addEventListener('keydown', onKey);
    return () => { document.body.style.overflow = overflow; document.removeEventListener('keydown', onKey); previous?.focus(); };
  }, [isOpen, onClose]);

  // Carregar comentários quando o modal abre ou o itemId muda
  useEffect(() => {
    if (isOpen) {
      loadCommentsAsync();
      // Focar no textarea quando abrir
      setTimeout(() => textareaRef.current?.focus(), 100);
    }
  }, [isOpen, itemId, type]);

  const loadCommentsAsync = async () => {
    const loadedComments = await loadComments(type, itemId);
    setComments(loadedComments);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    
    if (!newComment.trim() || isSubmitting) return;

    setIsSubmitting(true);
    setSubmitError(null);
    try {
      // Adicionar comentário
      const comment = await addComment(
        type,
        itemId,
        newComment.trim(),
        user.id,
        user.name,
        user.avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=200&h=200&fit=crop'
      );

      if (!comment) {
        setSubmitError('Não foi possível enviar o comentário. Tente novamente.');
        setIsSubmitting(false);
        return;
      }

      // Atualizar lista local
      setComments(prev => [comment, ...prev]);
      
      // Limpar campo
      setNewComment('');
      
      // Notificar componente pai com o comentário criado para atualização imediata
      if (onCommentAdded) {
        onCommentAdded(comment);
      }
    } catch (err: any) {
      console.error('Erro ao enviar comentário (capturado):', err);
      setSubmitError(err?.message || 'Não foi possível enviar o comentário. Verifique sua conexão e tente novamente.');
      setIsSubmitting(false);
      return;
    }

    setIsSubmitting(false);
  };

  const handleLikeComment = async (commentId: string) => {
    const comment = comments.find(c => c.id === commentId);
    if (!comment) return;

    const newLikes = await toggleCommentLike(commentId, comment.likes);

    setComments(prev => prev.map(c => 
      c.id === commentId ? { ...c, likes: newLikes } : c
    ));
  };

  const formatTimestamp = (timestamp: number): string => {
    const now = Date.now();
    const diff = now - timestamp;
    
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);
    
    if (minutes < 1) return 'agora';
    if (minutes < 60) return `${minutes}min`;
    if (hours < 24) return `${hours}h`;
    if (days < 7) return `${days}d`;
    
    return new Date(timestamp).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' });
  };

  if (!isOpen) return null;

  return (
    <div className="r-comments fixed inset-0 z-[110] flex items-end sm:items-center justify-center">
      {/* Overlay */}
      <div 
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        onClick={onClose}
      ></div>

      {/* Modal */}
      <div ref={dialogRef} role="dialog" aria-modal="true" aria-labelledby="comments-title" className="r-comment-dialog relative bg-white w-full sm:max-w-lg sm:mx-4 rounded-t-3xl sm:rounded-3xl shadow-2xl border-4 border-black max-h-[85vh] flex flex-col"
        style={{ boxShadow: '8px 8px 0px #171717' }}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b-4 border-[#B8F23D] bg-gradient-to-r from-[#B8F23D]/20 to-[#E9553F]/20">
          <div className="flex-1">
            <h3 id="comments-title" className="font-bold text-[#171717] text-lg">Comentários</h3>
            <p className="text-sm text-gray-600 truncate">{itemTitle}</p>
          </div>
          <button
            onClick={onClose}
            aria-label="Fechar comentários"
            className="w-10 h-10 flex items-center justify-center rounded-full bg-black text-white hover:bg-[#E9553F] transition-all"
          >
            <X size={20} />
          </button>
        </div>

        {/* Comments List */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {comments.length === 0 ? (
            <div className="text-center py-12">
              <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-[#B8F23D]/20 flex items-center justify-center border-4 border-[#B8F23D]/40">
                <CommentIcon size={34}/>
              </div>
              <p className="text-gray-500 font-semibold">Nenhum comentário ainda</p>
              <p className="text-sm text-gray-400 mt-1">Seja o primeiro a comentar!</p>
            </div>
          ) : (
            comments.map((comment, index) => {
              const borderColors = ['#B8F23D', '#E9553F', '#171717'];
              const borderColor = borderColors[index % 3];
              
              return (
                <div 
                  key={comment.id}
                  className="bg-white border-3 border-black rounded-xl p-3 relative"
                  style={{ boxShadow: `3px 3px 0px ${borderColor}` }}
                >
                  {/* Barra superior colorida */}
                  <div className="absolute top-0 left-0 right-0 h-1 rounded-t-xl" style={{ backgroundColor: borderColor }}></div>
                  
                  <div className="flex gap-3">
                    {/* Avatar */}
                    <div className="flex-shrink-0">
                      <div className="w-10 h-10 rounded-full overflow-hidden border-2 border-black">
                        <img 
                          src={comment.author.avatar} 
                          alt={comment.author.name}
                          className="w-full h-full object-cover"
                        />
                      </div>
                    </div>

                    {/* Content */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-bold text-sm text-[#171717]">
                          {comment.author.name}
                        </span>
                        <span className="text-xs text-gray-500">
                          {formatTimestamp(comment.timestamp)}
                        </span>
                      </div>
                      <p className="text-sm text-gray-800 break-words">
                        {comment.text}
                      </p>

                      {/* Actions */}
                      <div className="flex items-center gap-4 mt-2">
                        <button
                          aria-label="Curtir comentário" onClick={() => handleLikeComment(comment.id)}
                          className="flex items-center gap-1 text-xs text-gray-600 hover:text-[#E9553F] transition-colors"
                        >
                          <LikeIcon 
                            size={20} 
                            className="text-[#E9553F]"
                          />
                          {comment.likes > 0 && (
                            <span className="font-bold">{comment.likes}</span>
                          )}
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Input Area */}
        <div className="p-4 border-t-4 border-[#171717] bg-gradient-to-r from-[#171717]/5 to-[#B8F23D]/5">
          <form onSubmit={handleSubmit} className="flex gap-2">
            {/* User Avatar */}
            <div className="flex-shrink-0 pt-1">
              <div className="w-10 h-10 rounded-full overflow-hidden border-2 border-black">
                <img 
                  src={user.avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=200&h=200&fit=crop'} 
                  alt={user.name}
                  className="w-full h-full object-cover"
                />
              </div>
            </div>

            {/* Input */}
            <div className="flex-1 flex gap-2">
              <textarea
                aria-label="Escreva um comentário" ref={textareaRef}
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
                placeholder="Adicione um comentário..."
                className="flex-1 px-4 py-3 border-3 border-black rounded-xl resize-none focus:outline-none focus:ring-2 focus:ring-[#B8F23D] bg-white text-sm"
                rows={1}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    handleSubmit(e);
                  }
                }}
              />
              
              {/* Send Button */}
              <button
                aria-label="Enviar comentário" type="submit"
                disabled={!newComment.trim() || isSubmitting}
                className="w-12 h-12 flex items-center justify-center rounded-full bg-[#171717] text-white hover:bg-[#E9553F] disabled:bg-gray-300 disabled:cursor-not-allowed transition-all border-3 border-black relative"
                style={{ boxShadow: '3px 3px 0px #B8F23D' }}
              >
                <Send size={20} className={isSubmitting ? 'animate-pulse' : ''} />
              </button>
            </div>
          </form>
          {submitError && (
            <div className="text-sm text-red-600 mt-2 ml-14">{submitError}</div>
          )}
          
          <p className="text-xs text-gray-500 mt-2 ml-14">
            Pressione Enter para enviar, Shift+Enter para quebrar linha
          </p>
        </div>
      </div>
    </div>
  );
}
