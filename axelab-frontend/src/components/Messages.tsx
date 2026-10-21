import { useState, useEffect } from 'react';
import { User, Screen } from '../App';
import { BottomNav } from './BottomNav';
import { Search, MessageCircle } from 'lucide-react';
import symbolLogo from "../assets/simboloaxelab.png"
import { fetchConversations, getFollowing } from '../services/api';

interface ConversationItem {
  id: string;
  user: {
    id: string;
    name: string;
    username: string;
    avatar: string;
  };
  lastMessage?: {
    id: string;
    senderId: string;
    receiverId: string;
    content: string;
    timestamp: number;
    type: string;
  };
  unreadCount: number;
}

interface MessagesProps {
  user: User;
  onNavigate: (screen: Screen) => void;
  onOpenChat: (otherUser: User) => void;
}

export function Messages({ user, onNavigate, onOpenChat }: MessagesProps) {
  const [conversations, setConversations] = useState<ConversationItem[]>([]);
  const [followedUsers, setFollowedUsers] = useState<Array<{ id: string; name: string; username?: string; avatar: string }>>([]);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    loadConversations();
    loadFollowedUsers();
  }, [user.id]);

  const loadFollowedUsers = async () => {
    try {
      const following = await getFollowing(user.id);
      setFollowedUsers(following.map((follow: any) => ({
        id: follow.id,
        name: follow.name,
        username: follow.username || `@${follow.name.toLowerCase().replace(/\s+/g, '')}`,
        avatar: follow.avatar || 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=200&h=200&fit=crop'
      })));
    } catch (error) {
      console.error('Falha ao carregar usuários seguidos:', error);
      setFollowedUsers([]);
    }
  };

  const loadConversations = async () => {
    try {
      const convs = await fetchConversations();
      setConversations(convs);
    } catch (error) {
      console.error('Falha ao carregar conversas:', error);
      setConversations([]);
    }
  };

  const buildOtherUser = (conversation: ConversationItem): User => {
    return {
      id: conversation.user.id,
      name: conversation.user.name,
      username: conversation.user.username,
      type: 'artist',
      avatar: conversation.user.avatar,
      location: 'Salvador, BA',
      followers: 0,
      following: 0,
      views: 0,
      works: 0,
      posts: 0
    };
  };

  const formatTimestamp = (timestamp: number): string => {
    const now = Date.now();
    const diff = now - timestamp;
    
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);
    
    if (minutes < 1) return 'Agora';
    if (minutes < 60) return `${minutes}m`;
    if (hours < 24) return `${hours}h`;
    if (days < 7) return `${days}d`;
    
    const date = new Date(timestamp);
    return date.toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' });
  };

  const mergedConversations = (() => {
    const conversationMap = new Map<string, ConversationItem>();
    conversations.forEach((conversation) => {
      conversationMap.set(conversation.user.id, conversation);
    });

    followedUsers.forEach((followed) => {
      if (!conversationMap.has(followed.id)) {
        conversationMap.set(followed.id, {
          id: followed.id,
          user: {
            id: followed.id,
            name: followed.name,
            username: followed.username || `@${followed.name.toLowerCase().replace(/\s+/g, '')}`,
            avatar: followed.avatar
          },
          lastMessage: {
            id: `follow-${followed.id}`,
            senderId: user.id,
            receiverId: followed.id,
            content: 'Comece a conversar agora',
            timestamp: 0,
            type: 'text'
          },
          unreadCount: 0
        });
      }
    });

    return Array.from(conversationMap.values());
  })();

  const filteredConversations = mergedConversations.filter(conv => {
    const otherUser = conv.user;
    return otherUser.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
           otherUser.username.toLowerCase().includes(searchQuery.toLowerCase());
  });

  return (
    <div className="min-h-screen bg-[#FFF8E7] pb-20">
      {/* Header */}
      <div className="bg-white border-b-4 border-[#DB2777] p-0 h-20 sticky top-0 z-40 shadow-xl relative overflow-hidden">
        {/* Padrão de pinceladas */}
        <div className="absolute inset-0 opacity-5">
          <svg className="w-full h-full" xmlns="http://www.w3.org/2000/svg">
            <pattern id="brushstrokes-messages" x="0" y="0" width="100" height="100" patternUnits="userSpaceOnUse">
              <path d="M10,20 Q30,10 50,20 T90,20" stroke="#1E3A8A" strokeWidth="3" fill="none"/>
              <path d="M20,50 Q40,40 60,50 T100,50" stroke="#FBBF24" strokeWidth="3" fill="none"/>
              <path d="M5,80 Q25,70 45,80 T85,80" stroke="#DB2777" strokeWidth="3" fill="none"/>
            </pattern>
            <rect width="100%" height="100%" fill="url(#brushstrokes-messages)"/>
          </svg>
        </div>
        
        <div className="max-w-lg mx-auto h-full flex items-center gap-3 relative z-10 px-4">
          <img src={symbolLogo} alt="AxéLab" className="h-14" />
          <h1 className="flex-1 text-xl text-[#1E3A8A] font-black">💬 Mensagens</h1>
        </div>
      </div>

      <div className="max-w-lg mx-auto p-4">
        {/* Barra de Busca */}
        <div className="mb-4">
          <div className="relative">
            <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
            <input
              type="text"
              placeholder="Buscar conversas..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-12 pr-4 py-3 bg-white border-3 border-black rounded-2xl focus:outline-none focus:ring-2 focus:ring-[#FBBF24] text-sm font-semibold shadow-md"
              style={{ boxShadow: '4px 4px 0px #1E3A8A' }}
            />
          </div>
        </div>

        {/* Lista de Conversas */}
        <div className="space-y-3">
          {filteredConversations.length === 0 ? (
            <div className="bg-white rounded-2xl p-12 text-center border-4 border-black shadow-md">
              <div className="text-6xl mb-4">💬</div>
              <p className="text-gray-600 font-bold mb-2">
                Nenhuma conversa ainda
              </p>
              <p className="text-sm text-gray-500 font-semibold">
                Comece a conversar com outros artistas!
              </p>
            </div>
          ) : (
            filteredConversations.map((conversation) => {
              const otherUser = buildOtherUser(conversation);
              const lastMessage = conversation.lastMessage;
              
              return (
                <div
                  key={conversation.id}
                  onClick={() => onOpenChat(otherUser)}
                  className="bg-white rounded-2xl p-4 border-4 border-black cursor-pointer hover:scale-[1.02] transition-all shadow-md relative overflow-hidden"
                  style={{ boxShadow: '4px 4px 0px #FBBF24' }}
                >
                  {/* Badge de não lidas */}
                  {conversation.unreadCount > 0 && (
                    <div className="absolute top-2 right-2 z-10">
                      <div className="bg-[#DB2777] text-white text-xs font-black px-2 py-1 rounded-full border-2 border-black min-w-[24px] text-center">
                        {conversation.unreadCount}
                      </div>
                    </div>
                  )}
                  
                  <div className="flex items-start gap-3">
                    {/* Avatar */}
                    <div className="relative flex-shrink-0">
                      <div className="w-14 h-14 rounded-full border-3 border-black overflow-hidden bg-white shadow-md">
                        <img
                          src={otherUser.avatar}
                          alt={otherUser.name}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      {/* Indicador online (decorativo) */}
                      <div className="absolute -bottom-0.5 -right-0.5 w-4 h-4 bg-[#FBBF24] rounded-full border-2 border-black"></div>
                    </div>

                    {/* Conteúdo */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2 mb-1">
                        <h3 className="text-[#1E3A8A] font-black text-sm truncate">
                          {otherUser.name}
                        </h3>
                        {lastMessage && (
                          <span className="text-xs text-gray-500 font-bold flex-shrink-0">
                            {formatTimestamp(lastMessage.timestamp)}
                          </span>
                        )}
                      </div>
                      
                      <p className="text-xs text-gray-600 font-semibold mb-1">
                        {otherUser.username}
                      </p>
                      
                      {lastMessage && (
                        <p className={`text-sm truncate ${
                          conversation.unreadCount > 0 
                            ? 'text-gray-900 font-bold' 
                            : 'text-gray-600 font-semibold'
                        }`}>
                          {lastMessage.senderId === user.id && lastMessage.timestamp > 0 && (
                            <span className="text-[#1E3A8A] mr-1">Você:</span>
                          )}
                          {lastMessage.timestamp === 0 ? 'Comece a conversar agora' : lastMessage.content}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Decoração de canto */}
                  <div className="absolute bottom-0 right-0 w-16 h-16 opacity-5">
                    <MessageCircle size={64} className="text-[#DB2777]" />
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      <BottomNav currentScreen="messages" onNavigate={onNavigate} />
    </div>
  );
}
