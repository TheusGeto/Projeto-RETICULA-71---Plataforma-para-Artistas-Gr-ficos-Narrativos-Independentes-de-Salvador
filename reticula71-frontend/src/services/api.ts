const API_BASE = import.meta.env.VITE_API_URL || '/api';

let authToken: string | null = null;
export function setAuthToken(token: string | null) {
  authToken = token;
  try {
    if (token) {
      localStorage.setItem('axlab_auth_token', token);
    } else {
      localStorage.removeItem('axlab_auth_token');
    }
  } catch (e) {
    // ignore (e.g., SSR or storage blocked)
  }
}

const getToken = () => authToken;

export const getAuthHeaders = (): Record<string, string> => {
  let token = getToken();
  if (!token) {
    try {
      token = localStorage.getItem('axlab_auth_token');
    } catch (e) {
      token = null;
    }
  }
  const headers: Record<string, string> = {
    'Content-Type': 'application/json'
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  return headers;
};

export async function registerUser(payload: Record<string, unknown>) {
  const response = await fetch(`${API_BASE}/auth/register`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(payload)
  });

  if (!response.ok) {
    const data = await response.json().catch(() => ({}));
    throw new Error((data as any).error || 'Não foi possível criar a conta.');
  }

  return response.json();
}

export async function loginUser(email: string, password: string) {
  const response = await fetch(`${API_BASE}/auth/login`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({ email, password })
  });

  if (!response.ok) {
    const data = await response.json().catch(() => ({}));
    throw new Error((data as any).error || 'Não foi possível efetuar login.');
  }

  return response.json();
}

export async function fetchCurrentUser() {
  const response = await fetch(`${API_BASE}/auth/me`, {
    headers: {
      'Content-Type': 'application/json',
      ...getAuthHeaders()
    }
  });

  if (!response.ok) {
    throw new Error('Falha ao buscar usuário autenticado.');
  }

  return response.json();
}

export async function fetchUserProfile(userId: string) {
  const response = await fetch(`${API_BASE}/users/${userId}`, {
    headers: {
      'Content-Type': 'application/json',
      ...getAuthHeaders()
    }
  });

  if (!response.ok) {
    throw new Error('Falha ao buscar perfil do usuário.');
  }

  return response.json();
}

export async function updateUserProfile(userId: string, payload: Record<string, unknown>) {
  const response = await fetch(`${API_BASE}/users/${userId}`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      ...getAuthHeaders()
    },
    body: JSON.stringify(payload)
  });

  if (!response.ok) {
    const data = await response.json().catch(() => ({}));
    throw new Error((data as any).error || 'Falha ao atualizar perfil.');
  }

  return response.json();
}

export async function fetchWorks(userId?: string) {
  const query = userId ? `?userId=${encodeURIComponent(userId)}` : '';
  const response = await fetch(`${API_BASE}/works${query}`, {
    headers: {
      'Content-Type': 'application/json',
      ...getAuthHeaders()
    }
  });

  if (!response.ok) {
    throw new Error('Falha ao buscar obras.');
  }

  return response.json();
}

export async function createWork(payload: Record<string, unknown>) {
  const response = await fetch(`${API_BASE}/works`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...getAuthHeaders()
    },
    body: JSON.stringify(payload)
  });

  if (!response.ok) {
    const data = await response.json().catch(() => ({}));
    throw new Error((data as any).error || 'Falha ao criar obra.');
  }

  return response.json();
}

export async function recordWorkView(workId: string) {
  const response = await fetch(`${API_BASE}/works/${workId}/views`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...getAuthHeaders()
    }
  });

  if (!response.ok) {
    const data = await response.json().catch(() => ({}));
    throw new Error((data as any).error || 'Falha ao registrar visualização.');
  }

  return response.json();
}

export async function updateWork(workId: string, payload: Record<string, unknown>) {
  const response = await fetch(`${API_BASE}/works/${workId}`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      ...getAuthHeaders()
    },
    body: JSON.stringify(payload)
  });

  if (!response.ok) {
    const data = await response.json().catch(() => ({}));
    throw new Error((data as any).error || 'Falha ao atualizar obra.');
  }

  return response.json();
}

export async function fetchPosts(userId?: string) {
  const query = userId ? `?userId=${encodeURIComponent(userId)}` : '';
  const response = await fetch(`${API_BASE}/posts${query}`, {
    headers: {
      'Content-Type': 'application/json',
      ...getAuthHeaders()
    }
  });

  if (!response.ok) {
    throw new Error('Falha ao buscar postagens.');
  }

  return response.json();
}

export async function createPost(payload: Record<string, unknown>) {
  const response = await fetch(`${API_BASE}/posts`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...getAuthHeaders()
    },
    body: JSON.stringify(payload)
  });

  if (!response.ok) {
    const data = await response.json().catch(() => ({}));
    throw new Error((data as any).error || 'Falha ao criar postagem.');
  }

  return response.json();
}

export async function fetchConversations() {
  const response = await fetch(`${API_BASE}/messages`, {
    headers: {
      'Content-Type': 'application/json',
      ...getAuthHeaders()
    }
  });

  if (!response.ok) {
    throw new Error('Falha ao buscar conversas.');
  }

  return response.json();
}

export async function fetchMessagesWithUser(otherUserId: string) {
  const response = await fetch(`${API_BASE}/messages/${encodeURIComponent(otherUserId)}`, {
    headers: {
      'Content-Type': 'application/json',
      ...getAuthHeaders()
    }
  });

  if (!response.ok) {
    throw new Error('Falha ao buscar mensagens.');
  }

  return response.json();
}

export async function sendMessage(receiverId: string, content: string, type: 'text' | 'image' | 'voice' = 'text') {
  const response = await fetch(`${API_BASE}/messages`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...getAuthHeaders()
    },
    body: JSON.stringify({ receiver_id: receiverId, content, type })
  });

  if (!response.ok) {
    const data = await response.json().catch(() => ({}));
    throw new Error((data as any).error || 'Falha ao enviar mensagem.');
  }

  return response.json();
}

export async function saveSettings(userId: string, payload: Record<string, unknown>) {
  const response = await fetch(`${API_BASE}/settings/${encodeURIComponent(userId)}`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      ...getAuthHeaders()
    },
    body: JSON.stringify(payload)
  });

  if (!response.ok) {
    const data = await response.json().catch(() => ({}));
    throw new Error((data as any).error || 'Falha ao salvar configurações.');
  }

  return response.json();
}

export async function fetchSettings(userId: string) {
  const response = await fetch(`${API_BASE}/settings/${encodeURIComponent(userId)}`, {
    headers: {
      'Content-Type': 'application/json',
      ...getAuthHeaders()
    }
  });

  if (!response.ok) {
    throw new Error('Falha ao buscar configurações.');
  }

  return response.json();
}

export async function toggleCommentLike(commentId: string, action: 'increment' | 'decrement') {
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

  return response.json();
}

export async function createEvent(payload: Record<string, unknown>) {
  const response = await fetch(`${API_BASE}/events`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...getAuthHeaders()
    },
    body: JSON.stringify(payload)
  });

  if (!response.ok) {
    const data = await response.json().catch(() => ({}));
    throw new Error((data as any).error || 'Falha ao criar evento.');
  }

  return response.json();
}

export async function createOpportunity(payload: Record<string, unknown>) {
  const response = await fetch(`${API_BASE}/opportunities`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...getAuthHeaders()
    },
    body: JSON.stringify(payload)
  });

  if (!response.ok) {
    const data = await response.json().catch(() => ({}));
    throw new Error((data as any).error || 'Falha ao criar oportunidade.');
  }

  return response.json();
}

export async function fetchUsers(query?: string) {
  const queryString = query ? `?q=${encodeURIComponent(query)}` : '';
  const response = await fetch(`${API_BASE}/users${queryString}`, {
    headers: {
      'Content-Type': 'application/json',
      ...getAuthHeaders()
    }
  });

  if (!response.ok) {
    throw new Error('Falha ao buscar usuários.');
  }

  return response.json();
}

export async function fetchEvents() {
  const response = await fetch(`${API_BASE}/events`, {
    headers: {
      'Content-Type': 'application/json',
      ...getAuthHeaders()
    }
  });

  if (!response.ok) {
    throw new Error('Falha ao buscar eventos.');
  }

  return response.json();
}

export async function fetchOpportunities() {
  const response = await fetch(`${API_BASE}/opportunities`, {
    headers: {
      'Content-Type': 'application/json',
      ...getAuthHeaders()
    }
  });

  if (!response.ok) {
    throw new Error('Falha ao buscar oportunidades.');
  }

  return response.json();
}

export async function fetchMessages(otherUserId: string) {
  const response = await fetch(`${API_BASE}/messages/${otherUserId}`, {
    headers: {
      'Content-Type': 'application/json',
      ...getAuthHeaders()
    }
  });

  if (!response.ok) {
    throw new Error('Falha ao buscar mensagens.');
  }

  return response.json();
}

export async function toggleLike(itemType: string, itemId: string) {
  const response = await fetch(`${API_BASE}/likes`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...getAuthHeaders()
    },
    body: JSON.stringify({ target_type: itemType, target_id: itemId })
  });

  if (!response.ok) {
    const data = await response.json().catch(() => ({}));
    throw new Error((data as any).error || 'Falha ao alternar like.');
  }

  return response.json();
}

export async function fetchLikeCount(itemType: string, itemId: string) {
  const response = await fetch(`${API_BASE}/likes/count/${itemType}/${itemId}`, {
    headers: {
      'Content-Type': 'application/json',
      ...getAuthHeaders()
    }
  });

  if (!response.ok) {
    throw new Error('Falha ao buscar contagem de likes.');
  }

  return response.json();
}

export async function fetchLikes() {
  const response = await fetch(`${API_BASE}/likes`, {
    headers: {
      'Content-Type': 'application/json',
      ...getAuthHeaders()
    }
  });

  if (!response.ok) {
    throw new Error('Falha ao buscar likes do usuário.');
  }

  return response.json();
}

export async function toggleFollow(followingId: string) {
  const response = await fetch(`${API_BASE}/follows`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...getAuthHeaders()
    },
    body: JSON.stringify({ following_id: followingId })
  });

  if (!response.ok) {
    const data = await response.json().catch(() => ({}));
    throw new Error((data as any).error || 'Falha ao gerenciar follow.');
  }

  return response.json();
}

export async function getFollowers(userId: string) {
  const response = await fetch(`${API_BASE}/follows/followers/${userId}`, {
    headers: {
      'Content-Type': 'application/json',
      ...getAuthHeaders()
    }
  });

  if (!response.ok) {
    throw new Error('Falha ao buscar seguidores.');
  }

  return response.json();
}

export async function getFollowing(userId: string) {
  const response = await fetch(`${API_BASE}/follows/following/${userId}`, {
    headers: {
      'Content-Type': 'application/json',
      ...getAuthHeaders()
    }
  });

  if (!response.ok) {
    throw new Error('Falha ao buscar seguindo.');
  }

  return response.json();
}

export async function apiRequest(path: string, method = 'GET', body?: unknown) {
  const response = await fetch(API_BASE + path, { method, headers: getAuthHeaders(), ...(body === undefined ? {} : { body: JSON.stringify(body) }) });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.error || 'Não foi possível concluir a solicitação.');
  return data;
}
