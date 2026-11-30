/**
 * Sistema Global de Gerenciamento de Salvamentos (Bookmarks) - AxéLab
 * 
 * Utiliza API para persistir itens salvos organizados por usuário
 * Cada usuário tem sua própria lista de IDs de obras e posts salvos
 */

import { getAuthHeaders } from '../services/api';

const API_BASE = (import.meta.env.VITE_API_URL || '/api');

export type BookmarkableType = 'work' | 'post' | 'chapter';

interface BookmarkItem {
  id: string;
  type: BookmarkableType;
  savedAt: number;
}

interface UserBookmarks {
  items: BookmarkItem[];
}

async function loadUserBookmarks(userId: string): Promise<UserBookmarks> {
  try {
    const response = await fetch(`${API_BASE}/bookmarks`, {
      headers: getAuthHeaders()
    });

    if (!response.ok) {
      console.error('Erro ao carregar bookmarks');
      return { items: [] };
    }

    const bookmarks = await response.json();
    const items: BookmarkItem[] = bookmarks.map((b: any) => ({
      id: b.target_id,
      type: b.target_type,
      savedAt: new Date(b.created_at).getTime()
    }));

    return { items };
  } catch (error) {
    console.error('Erro ao carregar bookmarks:', error);
    return { items: [] };
  }
}

export async function isBookmarked(userId: string, type: BookmarkableType, itemId: string): Promise<boolean> {
  const bookmarks = await loadUserBookmarks(userId);
  return bookmarks.items.some(item => item.type === type && item.id === itemId);
}

export async function addBookmark(userId: string, type: BookmarkableType, itemId: string): Promise<boolean> {
  try {
    const response = await fetch(`${API_BASE}/bookmarks`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...getAuthHeaders()
      },
      body: JSON.stringify({ target_type: type, target_id: itemId })
    });

    if (!response.ok) {
      console.error('Erro ao adicionar bookmark');
      return false;
    }

    const data = await response.json();
    return data.bookmarked;
  } catch (error) {
    console.error('Erro ao adicionar bookmark:', error);
    return false;
  }
}

export async function removeBookmark(userId: string, type: BookmarkableType, itemId: string): Promise<boolean> {
  try {
    const response = await fetch(`${API_BASE}/bookmarks`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...getAuthHeaders()
      },
      body: JSON.stringify({ target_type: type, target_id: itemId })
    });

    if (!response.ok) {
      console.error('Erro ao remover bookmark');
      return false;
    }

    const data = await response.json();
    return data.bookmarked === true;
  } catch (error) {
    console.error('Erro ao remover bookmark:', error);
    return false;
  }
}

export async function toggleBookmark(userId: string, type: BookmarkableType, itemId: string): Promise<boolean> {
  const isSaved = await isBookmarked(userId, type, itemId);
  if (isSaved) {
    return await removeBookmark(userId, type, itemId);
  }

  return await addBookmark(userId, type, itemId);
}

export async function getBookmarkedIds(userId: string, type: BookmarkableType): Promise<string[]> {
  const bookmarks = await loadUserBookmarks(userId);
  return bookmarks.items.filter(item => item.type === type).map(item => item.id);
}

export async function getAllBookmarks(userId: string): Promise<BookmarkItem[]> {
  const bookmarks = await loadUserBookmarks(userId);
  return bookmarks.items;
}

export async function getBookmarksByType(userId: string, type: BookmarkableType): Promise<BookmarkItem[]> {
  const bookmarks = await loadUserBookmarks(userId);
  return bookmarks.items.filter(item => item.type === type);
}

export async function getBookmarksCount(userId: string, type?: BookmarkableType): Promise<number> {
  const bookmarks = await loadUserBookmarks(userId);

  if (type) {
    return bookmarks.items.filter(item => item.type === type).length;
  }

  return bookmarks.items.length;
}
