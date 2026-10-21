import { Home, Compass, PlusCircle, Bell, User, BookOpen, Search } from 'lucide-react';
import { Screen } from '../App';

interface BottomNavProps {
  currentScreen: Screen;
  onNavigate: (screen: Screen) => void;
}

export function BottomNav({ currentScreen, onNavigate }: BottomNavProps) {
  const navItems = [
    { screen: 'home' as Screen, icon: Home, label: 'Home' },
    { screen: 'search' as Screen, icon: Search, label: 'Buscar' },
    { screen: 'stories' as Screen, icon: BookOpen, label: 'Histórias' },
    { screen: 'publish' as Screen, icon: PlusCircle, label: 'Publicar' },
    { screen: 'explore' as Screen, icon: Compass, label: 'Conexões' },
    { screen: 'profile' as Screen, icon: User, label: 'Perfil' },
  ];

  return (
    <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-100 z-50 shadow-lg">
      <div className="max-w-lg mx-auto flex justify-around items-center py-2">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = currentScreen === item.screen;
          
          return (
            <button
              key={item.screen}
              onClick={() => onNavigate(item.screen)}
              className={`flex flex-col items-center gap-1 py-2 px-4 transition-all ${
                isActive ? '' : ''
              }`}
            >
              <div className={`relative transition-colors ${isActive ? 'text-[#FBBF24]' : 'text-gray-500'}`}>
                <Icon size={24} strokeWidth={isActive ? 2.5 : 2} />
              </div>
              <span className={`text-xs transition-colors ${isActive ? 'text-[#FBBF24]' : 'text-gray-500'}`}>
                {item.label}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}