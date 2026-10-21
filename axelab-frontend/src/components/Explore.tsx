import { useState, useEffect } from 'react';
import { User, Screen } from '../App';
import { BottomNav } from './BottomNav';
import { ArrowLeft, MapPin, Calendar, Briefcase, Filter, Search } from 'lucide-react';
import symbolLogo from "../assets/simboloaxelab.png"
import { EventOpportunityModal } from './EventOpportunityModal';
import { MapComponent } from './MapComponent';
import { toast } from 'sonner';
import { fetchEvents, fetchOpportunities, fetchSettings, saveSettings, getFollowing } from '../services/api';

interface ExploreProps {
  user: User;
  onNavigate: (screen: Screen) => void;
  onViewProfile: (user: User) => void;
}

interface Conexao {
  id: string;
  nome: string;
  foto: string;
  permiteLocalizacao: boolean;
  location: string;
  style: string;
  followers: number;
  username: string;
  lat?: number;
  lng?: number;
  following?: number;
  posts?: number;
}

interface FollowedConnection {
  id: string;
  name: string;
  username: string;
  avatar: string;
}

const neighborhoods = [
  'Pelourinho', 'Barra', 'Rio Vermelho', 'Itapuã', 'Pituba', 
  'Ondina', 'Cidade Baixa', 'Liberdade', 'Cajazeiras'
];

const styles = ['Mangá', 'Quadrinho', 'Cartoon', 'Realista', 'Chibi', 'Sketch'];

// Array de conexões com controle de visibilidade
const conexoes: Conexao[] = [
  {
    id: '2',
    nome: 'Mariana Santos',
    username: '@marianarts',
    foto: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=200&h=200&fit=crop',
    location: 'Pelourinho, Salvador',
    style: 'Mangá',
    followers: 3420,
    permiteLocalizacao: true,
    lat: -12.971,
    lng: -38.510
  },
  {
    id: '3',
    nome: 'Carlos Eduardo',
    username: '@cadu_comics',
    foto: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&h=200&fit=crop',
    location: 'Barra, Salvador',
    style: 'Quadrinho',
    followers: 2890,
    permiteLocalizacao: true,
    lat: -13.010,
    lng: -38.533
  },
  {
    id: '4',
    nome: 'Ana Paula Silva',
    username: '@anapauladraws',
    foto: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=200&h=200&fit=crop',
    location: 'Rio Vermelho, Salvador',
    style: 'Mangá',
    followers: 5120,
    permiteLocalizacao: false, // Não aparece no mapa
    lat: -13.005,
    lng: -38.501
  },
  {
    id: '5',
    nome: 'Bruno Oliveira',
    username: '@bruno_ink',
    foto: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=200&h=200&fit=crop',
    location: 'Itapuã, Salvador',
    style: 'Realista',
    followers: 1870,
    permiteLocalizacao: true,
    lat: -12.954,
    lng: -38.364
  },
  {
    id: '6',
    nome: 'Juliana Costa',
    username: '@juju_art',
    foto: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&h=200&fit=crop',
    location: 'Pituba, Salvador',
    style: 'Chibi',
    followers: 4200,
    permiteLocalizacao: false, // Não aparece no mapa
    lat: -13.000,
    lng: -38.450
  }
];

const mockEvents = [
  {
    id: '1',
    title: 'Salvador Comic Con 2024',
    date: '15 Dez, 2024',
    location: 'Centro de Convenções',
    latitude: -12.9644,
    longitude: -38.5014,
    image: 'https://images.unsplash.com/photo-1588497859490-85d1c17db96d?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=400',
    description: 'O maior evento de cultura pop e quadrinhos da Bahia! Venha conhecer artistas, comprar HQs e participar de painéis incríveis.'
  },
  {
    id: '2',
    title: 'Workshop: Mangá para Iniciantes',
    date: '20 Dez, 2024',
    location: 'Espaço Cultural da Barroquinha',
    latitude: -12.9789,
    longitude: -38.5091,
    image: 'https://images.unsplash.com/photo-1760113671986-63ccb46ae202?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=400',
    description: 'Aprenda as técnicas básicas de desenho de mangá com profissionais experientes. Materiais inclusos!'
  },
  {
    id: '3',
    title: 'Encontro de Quadrinistas SSA',
    date: '22 Dez, 2024',
    location: 'Pelourinho',
    latitude: -12.9714,
    longitude: -38.5369,
    image: 'https://images.unsplash.com/photo-1628522994788-53bc1b1502c5?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=400',
    description: 'Networking e troca de experiências entre quadrinistas soteropolitanos. Traga seu portfólio!'
  }
];

const mockOpportunities = [
  {
    id: '1',
    title: 'Ilustrador para Projeto Cultural',
    type: 'Vaga' as const,
    company: 'Fundação Cultural BA',
    location: 'Centro, Salvador',
    latitude: -12.9749,
    longitude: -38.5117,
    deadline: '30 Dez, 2024',
    description: 'Buscamos ilustrador experiente para projeto de valorização da cultura afro-baiana.',
    salary: 'R$ 3.500,00'
  },
  {
    id: '2',
    title: 'Edital Arte Narrativa 2024',
    type: 'Edital' as const,
    company: 'Sec. Cultura Salvador',
    location: 'Secretaria de Cultura, Salvador',
    latitude: -12.9758,
    longitude: -38.5125,
    deadline: '10 Jan,2025',
    description: 'Edital de fomento para projetos de quadrinhos e graphic novels com temática baiana.',
    institution: 'Secretaria de Cultura de Salvador'
  },
  {
    id: '3',
    title: 'Concurso Melhor HQ Baiana',
    type: 'Concurso' as const,
    company: 'AxéLab',
    location: 'Online/Salvador',
    latitude: -12.9714,
    longitude: -38.5014,
    deadline: '25 Dez, 2024',
    description: 'Concorra a prêmios em dinheiro com sua melhor história em quadrinhos ambientada na Bahia!',
    institution: 'Plataforma AxéLab'
  }
];

export function Explore({ user, onNavigate, onViewProfile }: ExploreProps) {
  const [activeTab, setActiveTab] = useState<'mapa' | 'eventos' | 'oportunidades'>('mapa');
  const [selectedNeighborhood, setSelectedNeighborhood] = useState<string | null>(null);
  const [selectedStyle, setSelectedStyle] = useState<string | null>(null);
  const [showFilters, setShowFilters] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [events, setEvents] = useState<any[]>([]);
  const [opportunities, setOpportunities] = useState<any[]>([]);
  const [followedConnections, setFollowedConnections] = useState<FollowedConnection[]>([]);
  
  // Estado de visibilidade do usuário logado
  const [usuarioVisivelNoMapa, setUsuarioVisivelNoMapa] = useState(true);
  const [settingsData, setSettingsData] = useState<Record<string, unknown>>({});
  
  // Modal states
  const [modalOpen, setModalOpen] = useState(false);
  const [modalType, setModalType] = useState<'event' | 'opportunity'>('event');
  const [modalData, setModalData] = useState<any>(null);

  // Filtrar apenas artistas que permitem localização
  const artistasVisiveis = conexoes.filter(conexao => conexao.permiteLocalizacao);

  const artistData = followedConnections.length > 0
    ? followedConnections.map(connection => ({
        id: connection.id,
        nome: connection.name,
        username: connection.username,
        foto: connection.avatar,
        location: 'Salvador, BA',
        style: 'Mangá',
        followers: 0,
        permiteLocalizacao: true,
        lat: -12.98,
        lng: -38.51,
        following: 0,
        posts: 0
      }))
    : artistasVisiveis;

  const filteredArtists = artistData.filter(artist => {
    if (selectedNeighborhood && !artist.location.includes(selectedNeighborhood)) return false;
    if (selectedStyle && artist.style !== selectedStyle) return false;
    if (searchQuery && !artist.nome.toLowerCase().includes(searchQuery.toLowerCase())) return false;
    return true;
  });

  const handleToggleVisibility = async () => {
    const newValue = !usuarioVisivelNoMapa;
    setUsuarioVisivelNoMapa(newValue);

    const updatedSettings = {
      ...settingsData,
      mapVisibility: newValue
    };

    try {
      await saveSettings(user.id, updatedSettings);
      setSettingsData(updatedSettings);
      toast.success(newValue ? '✓ Você está visível no mapa!' : '✓ Você está invisível no mapa');
    } catch (error) {
      console.error('Falha ao salvar visibilidade do mapa:', error);
      toast.error('Não foi possível salvar sua visibilidade no mapa.');
    }
  };

  const handleOpenEventModal = (event: typeof mockEvents[0]) => {
    setModalType('event');
    setModalData(event);
    setModalOpen(true);
  };

  const handleOpenOpportunityModal = (opportunity: typeof mockOpportunities[0]) => {
    setModalType('opportunity');
    setModalData(opportunity);
    setModalOpen(true);
  };

  useEffect(() => {
    const loadExploreData = async () => {
      try {
        const settingsResult = await fetchSettings(user.id);
        const savedSettings = settingsResult?.data || {};
        setSettingsData(savedSettings as Record<string, unknown>);
        if (typeof savedSettings.mapVisibility === 'boolean') {
          setUsuarioVisivelNoMapa(savedSettings.mapVisibility as boolean);
        }
        const backendEvents = await fetchEvents();
        setEvents(backendEvents);
      } catch (error) {
        console.error('Falha ao carregar eventos do backend:', error);
        setEvents(mockEvents);
      }

      try {
        const backendOpportunities = await fetchOpportunities();
        setOpportunities(backendOpportunities);
      } catch (error) {
        console.error('Falha ao carregar oportunidades do backend:', error);
        setOpportunities(mockOpportunities);
      }
    };

    loadExploreData();
    loadFollowedConnections();
  }, []);

  const loadFollowedConnections = async () => {
    try {
      const following = await getFollowing(user.id);
      setFollowedConnections(following.map((follow: any) => ({
        id: follow.id,
        name: follow.name,
        username: follow.username || `@${follow.name.toLowerCase().replace(/\s+/g, '')}`,
        avatar: follow.avatar || 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=200&h=200&fit=crop'
      })));
    } catch (error) {
      console.error('Falha ao carregar conexões seguidas:', error);
      setFollowedConnections([]);
    }
  };

  return (
    <div className="min-h-screen bg-[#FFF8E7] pb-20">
      {/* Header */}
      <div className="bg-white border-b-4 border-[#1E3A8A] p-0 h-20 sticky top-0 z-40 shadow-xl relative overflow-hidden">
        {/* Padrão de bússola */}
        <div className="absolute inset-0 opacity-5">
          <svg className="w-full h-full" xmlns="http://www.w3.org/2000/svg">
            <pattern id="compass" x="0" y="0" width="80" height="80" patternUnits="userSpaceOnUse">
              <circle cx="40" cy="40" r="20" fill="none" stroke="#1E3A8A" strokeWidth="2"/>
              <path d="M40,20 L40,60 M20,40 L60,40" stroke="#1E3A8A" strokeWidth="1"/>
              <path d="M40,25 L35,40 L40,55 L45,40 Z" fill="#FBBF24"/>
            </pattern>
            <rect width="100%" height="100%" fill="url(#compass)"/>
          </svg>
        </div>
        
        <div className="max-w-lg mx-auto h-full relative z-10 px-4">
          <div className="flex items-center justify-between h-full gap-3">
            <button
              onClick={() => onNavigate('home')}
              className="rounded-full border-2 border-black bg-white p-2 text-[#1E3A8A] hover:bg-[#FBBF24]/20 transition-all"
            >
              <ArrowLeft size={20} />
            </button>
            <img 
              src={symbolLogo} 
              alt="AxéLab" 
              className="h-14 mx-auto"
            />
            <button
              onClick={() => setShowFilters(!showFilters)}
              className={`p-2 rounded-full border-2 transition-all ${
                showFilters 
                  ? 'bg-[#DB2777] text-white border-black' 
                  : 'bg-white text-[#DB2777] border-[#DB2777] hover:scale-110'
              }`}
            >
              <Filter size={20} />
            </button>
          </div>

          {/* Search */}
          <div className="relative mb-3">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-[#DB2777]" size={18} />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Buscar artistas... 🔍"
              className="w-full pl-10 pr-4 py-2.5 border-3 border-black rounded-xl focus:border-[#DB2777] focus:outline-none focus:ring-4 focus:ring-[#DB2777]/20 text-sm font-semibold shadow-md"
            />
          </div>

          {/* Tabs */}
          <div className="flex gap-2 overflow-x-auto scrollbar-hide">
            <button
              onClick={() => setActiveTab('mapa')}
              className={`px-4 py-2 rounded-full whitespace-nowrap transition-all text-sm font-bold border-2 ${
                activeTab === 'mapa'
                  ? 'bg-[#FBBF24] text-[#1E3A8A] border-black shadow-lg scale-105'
                  : 'bg-white text-gray-600 border-gray-300 hover:scale-105'
              }`}
            >
              🗺️ Mapa
            </button>
            <button
              onClick={() => setActiveTab('eventos')}
              className={`px-4 py-2 rounded-full whitespace-nowrap transition-all text-sm font-bold border-2 ${
                activeTab === 'eventos'
                  ? 'bg-[#DB2777] text-white border-black shadow-lg scale-105'
                  : 'bg-white text-gray-600 border-gray-300 hover:scale-105'
              }`}
            >
              🎉 Eventos
            </button>
            <button
              onClick={() => setActiveTab('oportunidades')}
              className={`px-4 py-2 rounded-full whitespace-nowrap transition-all text-sm font-bold border-2 ${
                activeTab === 'oportunidades'
                  ? 'bg-[#1E3A8A] text-white border-black shadow-lg scale-105'
                  : 'bg-white text-gray-600 border-gray-300 hover:scale-105'
              }`}
            >
              💼 Oportunidades
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-lg mx-auto">
        {/* Filters Panel */}
        {showFilters && (
          <div className="bg-white border-b-4 border-[#FBBF24] p-4 shadow-lg relative">
            <div className="absolute top-2 right-2 w-12 h-12 opacity-5">
              <svg viewBox="0 0 40 40">
                <circle cx="20" cy="20" r="15" fill="currentColor"/>
              </svg>
            </div>
            
            <h3 className="text-[#1E3A8A] mb-3 text-sm font-bold uppercase tracking-wide flex items-center gap-2">
              <Filter size={16} /> Filtros
            </h3>
            
            <div className="mb-4">
              <label className="block text-xs text-gray-700 mb-2 font-bold">📍 Bairro</label>
              <div className="flex flex-wrap gap-2">
                <button
                  onClick={() => setSelectedNeighborhood(null)}
                  className={`px-3 py-1.5 rounded-full text-xs transition-all font-bold border-2 ${
                    !selectedNeighborhood
                      ? 'bg-[#FBBF24] text-[#1E3A8A] border-black'
                      : 'bg-white text-gray-600 border-gray-300'
                  }`}
                >
                  Todos
                </button>
                {neighborhoods.slice(0, 5).map((n) => (
                  <button
                    key={n}
                    onClick={() => setSelectedNeighborhood(n)}
                    className={`px-3 py-1.5 rounded-full text-xs transition-all font-bold border-2 ${
                      selectedNeighborhood === n
                        ? 'bg-[#FBBF24] text-[#1E3A8A] border-black'
                        : 'bg-white text-gray-600 border-gray-300'
                    }`}
                  >
                    {n}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs text-gray-700 mb-2 font-bold">🎨 Estilo</label>
              <div className="flex flex-wrap gap-2">
                <button
                  onClick={() => setSelectedStyle(null)}
                  className={`px-3 py-1.5 rounded-full text-xs transition-all font-bold border-2 ${
                    !selectedStyle
                      ? 'bg-[#DB2777] text-white border-black'
                      : 'bg-white text-gray-600 border-gray-300'
                  }`}
                >
                  Todos
                </button>
                {styles.map((s) => (
                  <button
                    key={s}
                    onClick={() => setSelectedStyle(s)}
                    className={`px-3 py-1.5 rounded-full text-xs transition-all font-bold border-2 ${
                      selectedStyle === s
                        ? 'bg-[#DB2777] text-white border-black'
                        : 'bg-white text-gray-600 border-gray-300'
                    }`}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Mapa Tab */}
        {activeTab === 'mapa' && (
          <div className="p-4">
            {/* Toggle de Visibilidade */}
            <div className="bg-white rounded-2xl p-4 border-4 border-black mb-4 shadow-lg" style={{ boxShadow: '4px 4px 0px #FBBF24' }}>
              <div className="flex items-center justify-between">
                <div className="flex-1">
                  <h4 className="text-[#1E3A8A] font-bold text-sm mb-1">
                    📍 Ficar visível no mapa
                  </h4>
                  <p className="text-xs text-gray-600 font-semibold">
                    {usuarioVisivelNoMapa 
                      ? 'Você está visível para outros artistas' 
                      : 'Você está invisível no mapa'}
                  </p>
                </div>
                <button
                  onClick={handleToggleVisibility}
                  className={`relative inline-flex h-8 w-14 items-center rounded-full border-3 border-black transition-all ${
                    usuarioVisivelNoMapa ? 'bg-[#FBBF24]' : 'bg-gray-300'
                  }`}
                >
                  <span
                    className={`inline-block h-6 w-6 transform rounded-full bg-white border-2 border-black transition-transform ${
                      usuarioVisivelNoMapa ? 'translate-x-7' : 'translate-x-1'
                    }`}
                  />
                </button>
              </div>
            </div>

            {/* Conexões seguidas */}
            {followedConnections.length > 0 && (
              <div className="mb-4 bg-white rounded-2xl p-4 shadow-lg border-4 border-black" style={{ boxShadow: '6px 6px 0px #DB2777' }}>
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <p className="text-[#1E3A8A] text-sm font-black">Conexões</p>
                    <p className="text-xs text-gray-600 font-semibold">Perfis que você segue</p>
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {followedConnections.map((connection) => (
                    <div
                      key={connection.id}
                      onClick={() => onViewProfile({
                        id: connection.id,
                        name: connection.name,
                        username: connection.username,
                        type: 'artist',
                        avatar: connection.avatar,
                        location: 'Salvador, BA',
                        followers: 0,
                        views: 0,
                        works: 0,
                        posts: 0
                      })}
                      className="bg-[#FFF8E7] rounded-2xl p-3 border-3 border-black cursor-pointer hover:shadow-2xl transition-all"
                    >
                      <div className="flex items-center gap-3">
                        <img src={connection.avatar} alt={connection.name} className="w-12 h-12 rounded-full border-2 border-black object-cover" />
                        <div>
                          <p className="text-sm font-black text-[#1E3A8A]">{connection.name}</p>
                          <p className="text-[11px] text-gray-600 font-semibold">{connection.username}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Eventos e Oportunidades em destaque */}
            <div className="mb-4 bg-white rounded-2xl p-4 border-4 border-black shadow-lg" style={{ boxShadow: '6px 6px 0px #FBBF24' }}>
              <div className="flex items-center justify-between mb-3">
                <div>
                  <p className="text-[#1E3A8A] text-sm font-black">Eventos e oportunidades</p>
                  <p className="text-xs text-gray-600 font-semibold">Acompanhe novidades e vagas em um só lugar</p>
                </div>
              </div>

              <div className="grid gap-2 mb-3">
                <button
                  onClick={() => setActiveTab('eventos')}
                  className="w-full flex items-center justify-between bg-[#FFF8E7] border-2 border-black rounded-xl px-3 py-2 text-left"
                >
                  <span className="text-sm font-bold text-[#1E3A8A]">🎉 Próximos eventos</span>
                  <span className="text-xs font-bold text-[#DB2777]">Ver tudo</span>
                </button>
                <button
                  onClick={() => setActiveTab('oportunidades')}
                  className="w-full flex items-center justify-between bg-[#FFF8E7] border-2 border-black rounded-xl px-3 py-2 text-left"
                >
                  <span className="text-sm font-bold text-[#1E3A8A]">💼 Oportunidades</span>
                  <span className="text-xs font-bold text-[#1E3A8A]">Ver tudo</span>
                </button>
              </div>

              <div className="grid gap-2 sm:grid-cols-2">
                {events.slice(0, 2).map((event) => (
                  <div key={event.id} className="bg-[#FFF8E7] border-2 border-black rounded-xl p-3">
                    <p className="text-xs font-black text-[#DB2777]">Evento</p>
                    <p className="text-sm font-bold text-gray-900">{event.title}</p>
                    <p className="text-[11px] text-gray-600 mt-1">{event.location}</p>
                  </div>
                ))}
                {opportunities.slice(0, 2).map((opp) => (
                  <div key={opp.id} className="bg-[#FFF8E7] border-2 border-black rounded-xl p-3">
                    <p className="text-xs font-black text-[#1E3A8A]">Oportunidade</p>
                    <p className="text-sm font-bold text-gray-900">{opp.title}</p>
                    <p className="text-[11px] text-gray-600 mt-1">{opp.company}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Mapa Interativo */}
            <div className="mb-4 h-48 sm:h-64 w-full rounded-2xl overflow-hidden">
              <MapComponent 
                events={events}
                opportunities={opportunities}
                currentUser={user}
                filterType="all"
                userVisible={usuarioVisivelNoMapa}
              />
            </div>

            {/* Artists List */}
            <div className="flex items-center gap-2 mb-3">
              <div className="w-1 h-6 bg-[#DB2777]"></div>
              <h3 className="text-[#1E3A8A] text-sm uppercase tracking-wide font-bold">
                Artistas ({filteredArtists.length}) 👥
              </h3>
            </div>

            <div className="space-y-3">
              {filteredArtists.map((artist, index) => {
                const colors = ['#FBBF24', '#DB2777', '#1E3A8A'];
                const borderColor = colors[index % 3];
                
                return (
                  <div
                    key={artist.id}
                    onClick={() => onViewProfile({
                      id: artist.id,
                      name: artist.nome,
                      username: artist.username,
                      type: 'artist',
                      avatar: artist.foto,
                      location: artist.location,
                      followers: artist.followers,
                      following: artist.following ?? 0,
                      views: 0,
                      works: 0,
                      posts: artist.posts ?? 0
                    })}
                    className="bg-white rounded-xl p-4 shadow-md hover:shadow-2xl cursor-pointer transition-all border-4 border-black relative"
                    style={{
                      boxShadow: `4px 4px 0px ${borderColor}`
                    }}
                  >
                    <div className="flex items-center gap-3">
                      <div className="relative">
                        <img
                          src={artist.foto}
                          alt={artist.nome}
                          className="w-14 h-14 rounded-full border-3 border-black object-cover shadow-md"
                        />
                        <div 
                          className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full border-2 border-white"
                          style={{ backgroundColor: borderColor }}
                        ></div>
                      </div>
                      <div className="flex-1">
                        <p className="text-gray-900 text-sm font-bold">{artist.nome}</p>
                        <p className="text-xs text-gray-600 mb-1 font-semibold">{artist.username}</p>
                        <div className="flex items-center gap-1 text-xs text-gray-700">
                          <MapPin size={12} className="text-[#DB2777]" />
                          <span className="font-semibold">{artist.location}</span>
                        </div>
                      </div>
                      <div className="text-right">
                        <span 
                          className="px-2 py-1 rounded-full text-xs font-bold border-2 border-black"
                          style={{ 
                            backgroundColor: `${borderColor}30`,
                            color: borderColor 
                          }}
                        >
                          {artist.style}
                        </span>
                        <p className="text-xs text-gray-600 mt-1 font-bold">
                          {(artist.followers ?? 0).toLocaleString()}
                        </p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Eventos Tab */}
        {activeTab === 'eventos' && (
          <div className="p-4">
            <div className="flex items-center gap-2 mb-3">
              <div className="w-1 h-6 bg-[#DB2777]"></div>
              <h3 className="text-[#1E3A8A] text-sm uppercase tracking-wide font-bold">
                Próximos Eventos 🎉
              </h3>
            </div>

            {/* CTA Card - ADICIONADO NO TOPO */}
            <div className="mb-4 bg-white rounded-2xl p-6 border-4 border-black text-center shadow-lg" style={{
              boxShadow: '6px 6px 0px #DB2777'
            }}>
              <div className="text-4xl mb-2">🎉</div>
              <h4 className="text-gray-900 mb-2 text-sm font-bold">Vai organizar algo?</h4>
              <p className="text-xs text-gray-700 mb-4 font-semibold">
                Compartilhe seus eventos e exposições
              </p>
              <button 
                onClick={() => onNavigate('publish')}
                className="bg-[#DB2777] text-white px-6 py-2.5 rounded-full hover:scale-105 transition-all text-sm font-bold border-3 border-black shadow-md"
              >
                Publicar Evento ✨
              </button>
            </div>

            <div className="space-y-4">
              {events.length > 0 ? (
                events.map((event, index) => {
                  const colors = ['#FBBF24', '#DB2777', '#1E3A8A'];
                  const accentColor = colors[index % 3];
                  
                  return (
                    <div
                      key={event.id}
                      className="bg-white rounded-2xl overflow-hidden shadow-lg hover:shadow-2xl transition-all cursor-pointer border-4 border-black"
                      style={{
                        boxShadow: `6px 6px 0px ${accentColor}`
                      }}
                    >
                      <div className="relative">
                        <img
                          src={event.image || 'https://images.unsplash.com/photo-1588497859490-85d1c17db96d?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=400'}
                          alt={event.title}
                          className="w-full h-40 object-cover"
                        />
                        <div 
                          className="absolute top-0 left-0 right-0 h-2"
                          style={{ backgroundColor: accentColor }}
                        ></div>
                        {/* Badge decorativo */}
                        <div 
                          className="absolute -top-2 -right-2 w-10 h-10 rounded-full border-3 border-black flex items-center justify-center text-lg rotate-12"
                          style={{ backgroundColor: accentColor }}
                        >
                          ★
                        </div>
                      </div>
                      <div className="p-4">
                        <h4 className="text-gray-900 mb-2 text-sm font-bold">{event.title}</h4>
                        <div className="flex items-center gap-2 text-xs text-gray-700 mb-1">
                          <Calendar size={14} className="text-[#DB2777]" />
                          <span className="font-semibold">{new Date(event.date).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short', year: 'numeric' })}</span>
                        </div>
                        <div className="flex items-center gap-2 text-xs text-gray-700 mb-3">
                          <MapPin size={14} className="text-[#DB2777]" />
                          <span className="font-semibold">{event.location}</span>
                        </div>
                        <button 
                          className="w-full py-2.5 rounded-xl transition-all text-sm font-bold border-3 border-black shadow-md hover:scale-105"
                          style={{
                            backgroundColor: accentColor,
                            color: accentColor === '#1E3A8A' ? 'white' : '#1E3A8A'
                          }}
                          onClick={() => handleOpenEventModal(event)}
                        >
                          Participar →
                        </button>
                      </div>
                    </div>
                  );
                })
              ) : (
                <div className="bg-white rounded-2xl p-8 text-center border-4 border-black shadow-lg" style={{ boxShadow: '6px 6px 0px #DB2777' }}>
                  <p className="text-gray-600 font-bold mb-2">Nenhum evento encontrado</p>
                  <p className="text-sm text-gray-500">Volte após publicar ou crie um evento novo.</p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Oportunidades Tab */}
        {activeTab === 'oportunidades' && (
          <div className="p-4">
            <div className="flex items-center gap-2 mb-3">
              <div className="w-1 h-6 bg-[#1E3A8A]"></div>
              <h3 className="text-[#1E3A8A] text-sm uppercase tracking-wide font-bold">
                💼 Oportunidades
              </h3>
            </div>

            {/* CTA Card - MOVIDO PARA O TOPO */}
            <div className="mb-4 bg-white rounded-2xl p-6 border-4 border-black text-center shadow-lg" style={{
              boxShadow: '6px 6px 0px #FBBF24'
            }}>
              <div className="text-4xl mb-2">💼</div>
              <h4 className="text-gray-900 mb-2 text-sm font-bold">Tem uma oportunidade?</h4>
              <p className="text-xs text-gray-700 mb-4 font-semibold">
                Compartilhe vagas, editais e concursos
              </p>
              <button 
                onClick={() => onNavigate('publish')}
                className="bg-[#FBBF24] text-[#1E3A8A] px-6 py-2.5 rounded-full hover:scale-105 transition-all text-sm font-bold border-3 border-black shadow-md"
              >
                Publicar Oportunidade ✨
              </button>
            </div>

            <div className="space-y-3">
              {opportunities.length > 0 ? (
                opportunities.map((opp, index) => {
                  const colors = ['#FBBF24', '#DB2777', '#1E3A8A'];
                  const borderColor = colors[index % 3];
                  
                  return (
                    <div
                      key={opp.id}
                      className="bg-white rounded-xl p-4 shadow-md hover:shadow-2xl transition-all cursor-pointer border-4 border-black"
                      style={{
                        boxShadow: `4px 4px 0px ${borderColor}`
                      }}
                    >
                      <div className="flex items-start gap-3">
                        <div 
                          className="w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0 border-3 border-black"
                          style={{ backgroundColor: `${borderColor}40` }}
                        >
                          <Briefcase size={24} style={{ color: borderColor }} />
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1 flex-wrap">
                            <span 
                              className="text-xs px-2 py-1 rounded-full font-bold border-2 border-black"
                              style={{
                                backgroundColor: `${borderColor}30`,
                                color: borderColor
                              }}
                            >
                              {opp.type}
                            </span>
                            <span className="text-xs text-gray-600 font-semibold">
                              até {new Date(opp.deadline).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short', year: 'numeric' })}
                            </span>
                          </div>
                          <h4 className="text-gray-900 mb-1 text-sm font-bold">{opp.title}</h4>
                          <p className="text-xs text-gray-600 font-semibold">{opp.company}</p>
                          <button 
                            className="mt-2 text-xs font-bold hover:underline"
                            style={{ color: borderColor }}
                            onClick={() => handleOpenOpportunityModal(opp)}
                          >
                            Ver detalhes →
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })
              ) : (
                <div className="bg-white rounded-2xl p-8 text-center border-4 border-black shadow-lg" style={{ boxShadow: '6px 6px 0px #FBBF24' }}>
                  <p className="text-gray-600 font-bold mb-2">Nenhuma oportunidade encontrada</p>
                  <p className="text-sm text-gray-500">Volte após publicar ou crie uma nova oportunidade.</p>
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      <BottomNav currentScreen="explore" onNavigate={onNavigate} />
      
      {/* Modal */}
      <EventOpportunityModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        type={modalType}
        data={modalData}
      />
    </div>
  );
}