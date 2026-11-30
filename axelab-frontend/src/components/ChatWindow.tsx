import { useState, useEffect, useRef } from 'react';
import { User } from '../App';
import { ArrowLeft, Send } from 'lucide-react';
import { fetchMessagesWithUser, sendMessage } from '../services/api';

interface ChatWindowProps {
  currentUser: User;
  otherUser: User;
  onBack: () => void;
}

interface MessageItem {
  id: string;
  senderId: string;
  receiverId: string;
  content: string;
  timestamp: number;
  type: 'text' | 'image' | 'voice';
}

export function ChatWindow({ currentUser, otherUser, onBack }: ChatWindowProps) {
  const [messages, setMessages] = useState<MessageItem[]>([]);
  const [inputValue, setInputValue] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const messagesContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    loadMessages();
  }, [currentUser.id, otherUser.id]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const loadMessages = async () => {
    try {
      const msgs = await fetchMessagesWithUser(otherUser.id);
      setMessages(msgs.map((message: any) => ({
        id: message.id,
        senderId: message.sender_id,
        receiverId: message.receiver_id,
        content: message.content,
        timestamp: new Date(message.created_at).getTime(),
        type: message.type
      })));
    } catch (error) {
      console.error('Falha ao carregar mensagens:', error);
      setMessages([]);
    }
  };

  const scrollToBottom = () => {
    if (messagesContainerRef.current) {
      messagesContainerRef.current.scrollTop = messagesContainerRef.current.scrollHeight;
    }
  };

  const handleSendMessage = async () => {
    if (!inputValue.trim()) return;

    try {
      await sendMessage(otherUser.id, inputValue.trim());
      setInputValue('');
      await loadMessages();
    } catch (error) {
      console.error('Falha ao enviar mensagem:', error);
      alert(error instanceof Error ? error.message : 'Não foi possível enviar a mensagem.');
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const formatTime = (timestamp: number): string => {
    const date = new Date(timestamp);
    return date.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
  };

  const formatDateSeparator = (timestamp: number): string => {
    const date = new Date(timestamp);
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    if (date.toDateString() === today.toDateString()) {
      return 'Hoje';
    } else if (date.toDateString() === yesterday.toDateString()) {
      return 'Ontem';
    } else {
      return date.toLocaleDateString('pt-BR', { day: '2-digit', month: 'long' });
    }
  };

  const shouldShowDateSeparator = (currentMsg: MessageItem, previousMsg?: MessageItem): boolean => {
    if (!previousMsg) return true;

    const currentDate = new Date(currentMsg.timestamp).toDateString();
    const previousDate = new Date(previousMsg.timestamp).toDateString();

    return currentDate !== previousDate;
  };

  return (
    <div className="min-h-screen bg-[#F4F0E8] flex flex-col">
      <div className="bg-white border-b-4 border-[#E9553F] p-4 sticky top-0 z-40 shadow-xl">
        <div className="max-w-lg mx-auto flex items-center gap-3">
          <button
            onClick={onBack}
            className="text-[#171717] hover:text-[#E9553F] transition-colors p-2 rounded-full hover:bg-[#B8F23D]/20 border-2 border-transparent hover:border-[#171717]"
          >
            <ArrowLeft size={24} />
          </button>

          <div className="flex items-center gap-3 flex-1">
            <div className="relative">
              <div className="w-12 h-12 rounded-full border-3 border-black overflow-hidden bg-white shadow-md">
                <img
                  src={otherUser.avatar}
                  alt={otherUser.name}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 bg-[#B8F23D] rounded-full border-2 border-white"></div>
            </div>

            <div className="flex-1 min-w-0">
              <h2 className="text-[#171717] font-black text-sm truncate">
                {otherUser.name}
              </h2>
              <p className="text-xs text-gray-600 font-semibold truncate">
                {otherUser.username}
              </p>
            </div>
          </div>
        </div>
      </div>

      <div
        ref={messagesContainerRef}
        className="flex-1 overflow-y-auto px-4 py-6 space-y-4 max-w-lg mx-auto w-full"
        style={{ maxHeight: 'calc(100vh - 180px)' }}
      >
        {messages.map((message, index) => {
          const isSent = message.senderId === currentUser.id;
          const showDateSeparator = shouldShowDateSeparator(message, messages[index - 1]);

          return (
            <div key={message.id}>
              {showDateSeparator && (
                <div className="flex justify-center my-4">
                  <div className="bg-white px-4 py-1.5 rounded-full text-xs font-bold text-gray-600 border-2 border-black shadow-sm">
                    {formatDateSeparator(message.timestamp)}
                  </div>
                </div>
              )}

              <div className={`flex ${isSent ? 'justify-end' : 'justify-start'}`}>
                <div className={`relative max-w-[75%] ${isSent ? 'ml-12' : 'mr-12'}`}>
                  <div
                    className={`px-4 py-2.5 rounded-2xl border-3 border-black shadow-md ${
                      isSent
                        ? 'bg-[#B8F23D] text-[#171717] rounded-br-sm'
                        : 'bg-white text-gray-800 rounded-bl-sm'
                    }`}
                    style={{
                      boxShadow: isSent ? '3px 3px 0px #E9553F' : '3px 3px 0px #171717'
                    }}
                  >
                    <p className="text-sm font-semibold break-words whitespace-pre-wrap">
                      {message.content}
                    </p>

                    <div className="flex items-center justify-end gap-1 mt-1">
                      <span className={`text-[10px] font-bold ${isSent ? 'text-[#171717]/70' : 'text-gray-500'}`}>
                        {formatTime(message.timestamp)}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
        <div ref={messagesEndRef} />
      </div>

      <div className="bg-white border-t-4 border-[#E9553F] p-4 sticky bottom-0 shadow-2xl">
        <div className="max-w-lg mx-auto">
          <div className="flex items-center gap-2 bg-white p-2 rounded-3xl border-3 border-black shadow-md">
            <textarea
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyDown={handleKeyPress}
              placeholder="Escreva sua mensagem..."
              className="flex-1 resize-none bg-transparent outline-none text-sm font-semibold text-[#171717] placeholder:text-gray-400"
              rows={1}
            />
            <button
              onClick={handleSendMessage}
              className="bg-[#E9553F] text-white p-3 rounded-full border-2 border-black hover:bg-[#171717] transition-colors"
            >
              <Send size={20} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
