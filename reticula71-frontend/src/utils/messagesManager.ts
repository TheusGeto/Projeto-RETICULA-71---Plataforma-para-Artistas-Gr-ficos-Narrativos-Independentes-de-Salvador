/**
 * Sistema Global de Gerenciamento de Mensagens Diretas (DMs) - AxéLab
 *
 * Utiliza API backend para persistir conversas e mensagens
 */

import { fetchMessages, sendMessage as apiSendMessage, fetchConversations } from '../services/api';

export interface Message {
  id: string;
  senderId: string;
  receiverId: string;
  content: string;
  timestamp: number;
  isEdited?: boolean;
  isDeleted?: boolean;
  type?: 'text' | 'image' | 'voice';
}

export interface Conversation {
  id: string; // ID da conversa única
  userId: string; // ID do usuário dono da conversa
  otherUserId: string; // ID do outro participante
  messages: Message[];
  lastMessage?: Message;
  unreadCount: number;
  updatedAt: number;
}

function getConversationId(userId1: string, userId2: string): string {
  return [userId1, userId2].sort().join('_');
}

export async function getUserConversations(userId: string): Promise<Conversation[]> {
  try {
    const conversations = await fetchConversations();
    return conversations.map((conv: any) => ({
      id: getConversationId(userId, conv.otherUserId),
      userId,
      otherUserId: conv.otherUserId,
      messages: [], // Não carregar todas as mensagens aqui para performance
      lastMessage: conv.lastMessage,
      unreadCount: conv.unreadCount,
      updatedAt: new Date(conv.updatedAt).getTime()
    }));
  } catch (error) {
    console.error('Erro ao carregar conversas:', error);
    return [];
  }
}

export async function getConversationMessages(userId: string, otherUserId: string): Promise<Message[]> {
  try {
    const messages = await fetchMessages(otherUserId);
    return messages.map((msg: any) => ({
      id: msg.id,
      senderId: msg.sender_id,
      receiverId: msg.receiver_id,
      content: msg.content,
      timestamp: new Date(msg.created_at).getTime(),
      type: msg.type || 'text'
    }));
  } catch (error) {
    console.error('Erro ao carregar mensagens:', error);
    return [];
  }
}

export async function sendMessage(senderId: string, receiverId: string, content: string, type: 'text' | 'image' | 'voice' = 'text'): Promise<Message | null> {
  try {
    const sentMessage = await apiSendMessage(receiverId, content);
    return {
      id: sentMessage.id,
      senderId: sentMessage.sender_id,
      receiverId: sentMessage.receiver_id,
      content: sentMessage.content,
      timestamp: new Date(sentMessage.created_at).getTime(),
      type: sentMessage.type || 'text'
    };
  } catch (error) {
    console.error('Erro ao enviar mensagem:', error);
    return null;
  }
}
