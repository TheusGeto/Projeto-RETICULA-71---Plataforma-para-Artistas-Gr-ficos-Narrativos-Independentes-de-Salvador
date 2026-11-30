/**
 * Sistema Global de Gerenciamento de Curtidas - AxéLab
 * 
 * Utiliza API backend para persistir curtidas
 */

import { toggleLike as apiToggleLike, fetchLikeCount, fetchLikes } from '../services/api';
import { Work } from '../App';

export type LikeableType = 'work' | 'post' | 'chapter';

export interface LikeData {
  count: number;
  isLiked: boolean;
  work?: Work; // Para quando o backend retorna o work atualizado
}

// Cache em memória para evitar chamadas excessivas
const likeCache = new Map<string, LikeData>();

function getCacheKey(type: LikeableType, id: string): string {
  return `${type}_${id}`;
}

export async function getLikeData(userId: string, type: LikeableType, id: string, initialCount: number = 0): Promise<LikeData> {
  const cacheKey = userId + ":" + getCacheKey(type, id);
  if (likeCache.has(cacheKey)) {
    return likeCache.get(cacheKey)!;
  }

  try {
    // Buscar se o usuário curtiu
    const userLikes = await fetchLikes();
    const isLiked = userLikes.some((like: any) => like.target_type === type && like.target_id === id);

    // Buscar contagem
    const countData = await fetchLikeCount(type, id);
    const count = countData.count;

    const data = { count, isLiked };
    likeCache.set(cacheKey, data);
    return data;
  } catch (error) {
    console.error('Erro ao buscar dados de like:', error);
    return { count: initialCount, isLiked: false };
  }
}

export async function toggleLike(userId: string, type: LikeableType, id: string, currentCount: number): Promise<LikeData> {
  try {
    const result = await apiToggleLike(type, id);
    const isLiked = result.liked;

    // Atualizar cache com a contagem do servidor (que é mais confiável)
    const cacheKey = userId + ":" + getCacheKey(type, id);
    const newCount = result.likeCount !== undefined ? result.likeCount : (isLiked ? currentCount + 1 : Math.max(0, currentCount - 1));
    const data = { count: newCount, isLiked, work: result.work };
    likeCache.set(cacheKey, data);

    return data;
  } catch (error) {
    console.error('Erro ao alternar like:', error);
    return { count: currentCount, isLiked: false };
  }
}
