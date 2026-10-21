import { User, Screen } from '../App';
import { BottomNav } from './BottomNav';
import { UserPlus, Award, Calendar } from 'lucide-react';
import { LikeIcon, CommentIcon } from './CustomIcons';
import symbolLogo from "../assets/simboloaxelab.png"

interface NotificationsProps {
  user: User;
  onNavigate: (screen: Screen) => void;
}

const mockNotifications = [
  {
    id: '1',
    type: 'like',
    user: {
      name: 'Mariana Santos',
      avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=200&h=200&fit=crop'
    },
    text: 'curtiu sua obra "Orixás do Pelourinho"',
    time: '5m',
    read: false
  },
  {
    id: '2',
    type: 'comment',
    user: {
      name: 'Carlos Eduardo',
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&h=200&fit=crop'
    },
    text: 'comentou: "Arte incrível! Quando sai o próximo?"',
    time: '15m',
    read: false
  },
  {
    id: '3',
    type: 'follow',
    user: {
      name: 'Ana Paula Silva',
      avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=200&h=200&fit=crop'
    },
    text: 'começou a seguir você',
    time: '1h',
    read: false
  },
  {
    id: '4',
    type: 'like',
    user: {
      name: 'Bruno Oliveira',
      avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=200&h=200&fit=crop'
    },
    text: 'curtiu sua obra "Cidade Baixa Chronicles"',
    time: '2h',
    read: true
  },
  {
    id: '5',
    type: 'award',
    user: null,
    text: 'Sua obra "Guerreira dos Ventos" atingiu 1000 visualizações! 🎉',
    time: '3h',
    read: true
  },
  {
    id: '6',
    type: 'event',
    user: null,
    text: 'Lembrete: Salvador Comic Con começa em 5 dias!',
    time: '5h',
    read: true
  },
  {
    id: '7',
    type: 'comment',
    user: {
      name: 'Juliana Souza',
      avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=200&h=200&fit=crop'
    },
    text: 'comentou: "Representatividade importa! Amei ❤️"',
    time: '1d',
    read: true
  }
];

export function Notifications({ user, onNavigate }: NotificationsProps) {
  const getIcon = (type: string) => {
    switch (type) {
      case 'like':
        return <LikeIcon size={18} className="text-[#DB2777]" />;
      case 'comment':
        return <CommentIcon size={18} className="text-[#1E3A8A]" />;
      case 'follow':
        return <UserPlus size={18} className="text-[#FBBF24]" />;
      case 'award':
        return <Award size={18} className="text-[#FBBF24]" />;
      case 'event':
        return <Calendar size={18} className="text-[#DB2777]" />;
      default:
        return <LikeIcon size={18} />;
    }
  };

  const unreadCount = mockNotifications.filter(n => !n.read).length;

  return (
    <div className="min-h-screen bg-[#FFF8E7] pb-20">
      {/* Header */}
      <div className="bg-white border-b-4 border-[#DB2777] p-0 h-20 sticky top-0 z-40 shadow-xl relative overflow-hidden">
        {/* Padrão de circuitos/conexões */}
        <div className="absolute inset-0 opacity-5">
          <svg className="w-full h-full" xmlns="http://www.w3.org/2000/svg">
            <pattern id="circuits" x="0" y="0" width="60" height="60" patternUnits="userSpaceOnUse">
              <circle cx="10" cy="10" r="3" fill="#1E3A8A"/>
              <circle cx="50" cy="30" r="3" fill="#DB2777"/>
              <circle cx="30" cy="50" r="3" fill="#FBBF24"/>
              <path d="M10,10 L50,30 M50,30 L30,50" stroke="#1E3A8A" strokeWidth="1" strokeDasharray="2,2"/>
            </pattern>
            <rect width="100%" height="100%" fill="url(#circuits)"/>
          </svg>
        </div>
        
        <div className="max-w-lg mx-auto h-full flex items-center justify-center relative z-10 px-4">
          <div className="flex items-center justify-center gap-4">
            <div>
              <img 
                src={symbolLogo} 
                alt="AxéLab" 
                className="h-14 mx-auto"
              />
              {unreadCount > 0 && (
                <div className="flex items-center gap-1">
                  <div className="w-2 h-2 bg-[#DB2777] rounded-full animate-pulse"></div>
                  <p className="text-xs text-[#1E3A8A] font-bold">
                    {unreadCount} nova{unreadCount !== 1 ? 's' : ''} ⚡
                  </p>
                </div>
              )}
            </div>
            <button className="text-[#1E3A8A] hover:text-[#DB2777] text-xs font-bold px-3 py-2 bg-[#FBBF24]/20 rounded-full border-2 border-[#1E3A8A]/20 transition-all hover:scale-105">
              Marcar lidas ✓
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-lg mx-auto">
        {/* Notifications List */}
        {unreadCount > 0 && (
          <div className="p-4">
            <div className="flex items-center gap-2 mb-3">
              <div className="w-1 h-6 bg-[#DB2777]"></div>
              <h2 className="text-[#1E3A8A] text-sm uppercase tracking-wide font-bold">
                Novas Notificações 🔔
              </h2>
            </div>
            {mockNotifications
              .filter(n => !n.read)
              .map((notif, index) => {
                const colors = ['#FBBF24', '#DB2777', '#1E3A8A'];
                const borderColor = colors[index % 3];
                
                return (
                  <div
                    key={notif.id}
                    className="bg-white rounded-xl p-4 mb-3 shadow-lg hover:shadow-2xl cursor-pointer transition-all border-4 border-black relative overflow-hidden"
                    style={{
                      boxShadow: `4px 4px 0px ${borderColor}`
                    }}
                  >
                    {/* Barra lateral colorida */}
                    <div 
                      className="absolute left-0 top-0 bottom-0 w-2" 
                      style={{ backgroundColor: borderColor }}
                    ></div>
                    
                    {/* Efeito de brilho no canto */}
                    <div className="absolute top-0 right-0 w-16 h-16 opacity-10" style={{
                      backgroundImage: `radial-gradient(circle, ${borderColor} 2px, transparent 2px)`,
                      backgroundSize: '8px 8px'
                    }}></div>

                    <div className="flex items-start gap-3 relative z-10">
                      {notif.user ? (
                        <div className="relative">
                          <img
                            src={notif.user.avatar}
                            alt={notif.user.name}
                            className="w-12 h-12 rounded-full border-3 border-black object-cover shadow-md"
                          />
                          <div 
                            className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full border-2 border-white flex items-center justify-center"
                            style={{ backgroundColor: borderColor }}
                          >
                            <div className="text-[10px]">{getIcon(notif.type)}</div>
                          </div>
                        </div>
                      ) : (
                        <div 
                          className="w-12 h-12 rounded-full flex items-center justify-center border-3 border-black shadow-md"
                          style={{ backgroundColor: `${borderColor}40` }}
                        >
                          {getIcon(notif.type)}
                        </div>
                      )}
                      <div className="flex-1 pt-1">
                        <p className="text-gray-900 text-sm leading-relaxed">
                          {notif.user && (
                            <span className="font-black text-[#1E3A8A]">
                              {notif.user.name}{' '}
                            </span>
                          )}
                          <span className="font-semibold">{notif.text}</span>
                        </p>
                        <div className="flex items-center gap-2 mt-2">
                          <span className="text-xs text-gray-600 font-bold bg-gray-100 px-2 py-1 rounded-full">
                            {notif.time}
                          </span>
                        </div>
                      </div>
                      <div className="flex-shrink-0 mt-1">
                        <div className="w-8 h-8 rounded-full flex items-center justify-center" style={{ backgroundColor: `${borderColor}20` }}>
                          {getIcon(notif.type)}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
          </div>
        )}

        {/* Separador */}
        {unreadCount > 0 && mockNotifications.filter(n => n.read).length > 0 && (
          <div className="flex items-center justify-center my-6 px-4">
            <div className="h-px bg-gradient-to-r from-transparent via-[#1E3A8A] to-transparent w-full max-w-xs" />
            <div className="px-3 text-xl">⚗️</div>
            <div className="h-px bg-gradient-to-r from-transparent via-[#1E3A8A] to-transparent w-full max-w-xs" />
          </div>
        )}

        {/* Earlier Notifications */}
        {mockNotifications.filter(n => n.read).length > 0 && (
          <div className="p-4">
            <div className="flex items-center gap-2 mb-3">
              <div className="w-1 h-6 bg-gray-400"></div>
              <h2 className="text-gray-600 text-sm uppercase tracking-wide font-bold">
                Anteriores 📋
              </h2>
            </div>
            {mockNotifications
              .filter(n => n.read)
              .map((notif) => (
                <div
                  key={notif.id}
                  className="bg-white rounded-xl p-4 mb-3 shadow-sm hover:shadow-md cursor-pointer transition-all border-2 border-gray-200 opacity-75 hover:opacity-100"
                >
                  <div className="flex items-start gap-3">
                    {notif.user ? (
                      <img
                        src={notif.user.avatar}
                        alt={notif.user.name}
                        className="w-10 h-10 rounded-full border-2 border-gray-200 object-cover"
                      />
                    ) : (
                      <div className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center border-2 border-gray-200">
                        {getIcon(notif.type)}
                      </div>
                    )}
                    <div className="flex-1">
                      <p className="text-gray-700 text-sm">
                        {notif.user && (
                          <span className="font-bold text-gray-900">
                            {notif.user.name}{' '}
                          </span>
                        )}
                        {notif.text}
                      </p>
                      <span className="text-xs text-gray-500 mt-1 block font-semibold">
                        {notif.time}
                      </span>
                    </div>
                    <div className="flex-shrink-0 opacity-50">
                      {getIcon(notif.type)}
                    </div>
                  </div>
                </div>
              ))}
          </div>
        )}

        {/* Empty State for all read */}
        {unreadCount === 0 && mockNotifications.filter(n => n.read).length === 0 && (
          <div className="p-8 text-center mt-12">
            <div className="w-24 h-24 bg-white rounded-full flex items-center justify-center mx-auto mb-4 border-4 border-black shadow-lg" style={{
              boxShadow: '6px 6px 0px #FBBF24'
            }}>
              <LikeIcon size={40} className="text-[#1E3A8A]" />
            </div>
            <p className="text-gray-900 mb-2 font-bold text-lg">Tudo limpo! ✨</p>
            <p className="text-sm text-gray-600">
              Suas notificações aparecerão aqui
            </p>
          </div>
        )}
      </div>

      <BottomNav currentScreen="notifications" onNavigate={onNavigate} />
    </div>
  );
}