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
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center">
      {/* Overlay */}
      <div 
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        onClick={onClose}
      ></div>

      {/* Modal */}
      <div className="relative bg-white w-full sm:max-w-lg sm:mx-4 rounded-t-3xl sm:rounded-3xl shadow-2xl border-4 border-black max-h-[85vh] flex flex-col"
        style={{ boxShadow: '8px 8px 0px #1E3A8A' }}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b-4 border-[#FBBF24] bg-gradient-to-r from-[#FBBF24]/20 to-[#DB2777]/20">
          <div className="flex-1">
            <h3 className="font-bold text-[#1E3A8A] text-lg">💬 Comentários</h3>
            <p className="text-sm text-gray-600 truncate">{itemTitle}</p>
          </div>
          <button
            onClick={onClose}
            className="w-10 h-10 flex items-center justify-center rounded-full bg-black text-white hover:bg-[#DB2777] transition-all"
          >
            <X size={20} />
          </button>
        </div>

        {/* Comments List */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {comments.length === 0 ? (
            <div className="text-center py-12">
              <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-[#FBBF24]/20 flex items-center justify-center border-4 border-[#FBBF24]/40">
                <span className="text-4xl">💭</span>
              </div>
              <p className="text-gray-500 font-semibold">Nenhum comentário ainda</p>
              <p className="text-sm text-gray-400 mt-1">Seja o primeiro a comentar!</p>
            </div>
          ) : (
            comments.map((comment, index) => {
              const borderColors = ['#FBBF24', '#DB2777', '#1E3A8A'];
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
                        <span className="font-bold text-sm text-[#1E3A8A]">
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
                          onClick={() => handleLikeComment(comment.id)}
                          className="flex items-center gap-1 text-xs text-gray-600 hover:text-[#DB2777] transition-colors"
                        >
                          <Heart 
                            size={14} 
                            className={comment.likes > 0 ? 'fill-[#DB2777] text-[#DB2777]' : ''}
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
        <div className="p-4 border-t-4 border-[#1E3A8A] bg-gradient-to-r from-[#1E3A8A]/5 to-[#FBBF24]/5">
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
                ref={textareaRef}
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
                placeholder="Adicione um comentário..."
                className="flex-1 px-4 py-3 border-3 border-black rounded-xl resize-none focus:outline-none focus:ring-2 focus:ring-[#FBBF24] bg-white text-sm"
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
                type="submit"
                disabled={!newComment.trim() || isSubmitting}
                className="w-12 h-12 flex items-center justify-center rounded-full bg-[#1E3A8A] text-white hover:bg-[#DB2777] disabled:bg-gray-300 disabled:cursor-not-allowed transition-all border-3 border-black relative"
                style={{ boxShadow: '3px 3px 0px #FBBF24' }}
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
