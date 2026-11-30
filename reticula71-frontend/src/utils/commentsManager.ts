/**
 * Sistema Global de Gerenciamento de Comentários - AxéLab
 * 
 * Utiliza API para persistir comentários e likes de comentários no backend.
 */

import { getAuthHeaders } from '../services/api';

const API_BASE = (import.meta.env.VITE_API_URL || '/api');

export type CommentableType = 'work' | 'post' | 'chapter';

export interface Comment {
  id: string;
  target_type?: CommentableType;
  target_id?: string;
  author: {
    id: string;
    name: string;
    avatar: string;
  };
  text: string;
  timestamp: number;
  likes: number;
}

const likedCommentIds = new Set<string>();

/**
 * Carrega todos os comentários de um item específico via API
 */
export async function loadComments(type: CommentableType, itemId: string): Promise<Comment[]> {
  try {
    const response = await fetch(`${API_BASE}/comments/${type}/${itemId}`, {
      headers: {
        'Content-Type': 'application/json',
        ...getAuthHeaders()
      }
    });

    if (!response.ok) {
      console.error('Erro ao carregar comentários');
      return [];
    }

    const comments = await response.json();
    return comments.map((c: any) => ({
      id: c.id,
      author: c.author,
      text: c.text,
      timestamp: new Date(c.created_at).getTime(),
      likes: c.likes
    }));
  } catch (error) {
    console.error('Erro ao carregar comentários:', error);
    return [];
  }
}

/**
 * Adiciona um comentário a um item
 */
export async function addComment(
  type: CommentableType,
  itemId: string,
  text: string,
  authorId: string,
  authorName: string,
  authorAvatar: string
): Promise<Comment | null> {
  try {
    const response = await fetch(`${API_BASE}/comments`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...getAuthHeaders()
      },
      body: JSON.stringify({ target_type: type, target_id: itemId, text })
    });

    if (!response.ok) {
      const dataText = await response.text().catch(() => '');
      console.error('addComment: response status', response.status, 'body:', dataText);
      let message = dataText;
      try {
        const parsed = JSON.parse(dataText);
        message = parsed.error || parsed.message || JSON.stringify(parsed);
      } catch (e) {
        // keep raw text
      }
      console.error('Erro ao adicionar comentário', message);
      throw new Error(message || `Erro ao adicionar comentário (status ${response.status})`);
    }

    const comment = await response.json();
    return {
      id: comment.id,
      target_type: comment.target_type,
      target_id: comment.target_id,
      author: comment.author || {
        id: authorId,
        name: authorName,
        avatar: authorAvatar
      },
      text: comment.text,
      timestamp: new Date(comment.created_at).getTime(),
      likes: comment.likes
    };
  } catch (error) {
    console.error('Erro ao adicionar comentário:', error);
    return null;
  }
}

/**
 * Obtém a contagem de comentários do backend
 */
export async function getCommentsCount(type: CommentableType, itemId: string): Promise<number> {
  const comments = await loadComments(type, itemId);
  return comments.length;
}

/**
 * Curte/descurte um comentário usando o backend
 */
export async function toggleCommentLike(commentId: string, currentLikes: number): Promise<number> {
  try {
    const action = likedCommentIds.has(commentId) ? 'decrement' : 'increment';
    const response = await fetch(`${API_BASE}/comments/${encodeURIComponent(commentId)}/likes`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        ...getAuthHeaders()
      },
      body: JSON.stringify({ action })
    });

    if (!response.ok) {
      const data = await response.json().catch(() => ({}));
      throw new Error((data as any).error || 'Falha ao atualizar curtida do comentário.');
    }

    const result = await response.json();
    if (action === 'increment') {
      likedCommentIds.add(commentId);
    } else {
      likedCommentIds.delete(commentId);
    }

    return result.likes;
  } catch (error) {
    console.error('Erro ao alternar like do comentário:', error);
    return currentLikes;
  }
}

/**
 * Obtém estatísticas de comentários do backend
 */
export async function getCommentStats(type: CommentableType, itemId: string) {
  const comments = await loadComments(type, itemId);

  if (comments.length === 0) {
    return {
      total: 0,
      mostRecent: null,
      totalLikes: 0
    };
  }

  return {
    total: comments.length,
    mostRecent: comments[comments.length - 1],
    totalLikes: comments.reduce((sum, c) => sum + c.likes, 0)
  };
}

