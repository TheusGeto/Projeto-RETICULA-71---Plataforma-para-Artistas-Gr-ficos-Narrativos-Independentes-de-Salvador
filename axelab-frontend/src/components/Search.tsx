import { useState, useEffect } from 'react';
import { User, Work, Post, Screen } from '../App';
import { BottomNav } from './BottomNav';
import { Search as SearchIcon, Filter, X, TrendingUp, Clock, User as UserIcon, BookOpen, FileText, Calendar, Briefcase } from 'lucide-react';
import symbolLogo from "../assets/simboloaxelab.png"
import { fetchWorks, fetchPosts, fetchUsers, fetchEvents, fetchOpportunities, fetchSettings, saveSettings } from '../services/api';

interface SearchProps {
  user: User;
  onNavigate: (screen: Screen) => void;
  onViewWork: (work: Work) => void;
  onViewProfile: (user: User) => void;
}

type SearchTab = 'obras' | 'postagens' | 'usuarios' | 'eventos' | 'oportunidades';
type SortBy = 'relevance' | 'popular' | 'recent' | 'rating' | 'updated';
type StatusFilter = 'all' | 'ongoing' | 'completed' | 'hiatus';

interface SearchFilters {
  genres: string[];
  status: StatusFilter;
  minChapters: number;
  maxChapters: number;
  updatedWithin: string; // 'day' | 'week' | 'month' | 'all'
  excludeGenres: string[];
}

const GENRES = [
  'Ação', 'Aventura', 'Comédia', 'Drama', 'Fantasia', 
  'Ficção Científica', 'Horror', 'Mistério', 'Romance', 
  'Slice of Life', 'Sobrenatural', 'Esporte', 'Thriller',
  'BL/GL', 'Isekai', 'Cyberpunk', 'Steampunk'
];

const TRENDING_TAGS = ['#fantasia', '#ação', '#romance', '#sobrenatural', '#comédia', '#mistério'];

export function Search({ user, onNavigate, onViewWork, onViewProfile }: SearchProps) {
  const [activeTab, setActiveTab] = useState<SearchTab>('obras');
  const [searchQuery, setSearchQuery] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [sortBy, setSortBy] = useState<SortBy>('relevance');
  const [recentSearches, setRecentSearches] = useState<string[]>([]);
  
  // Filters
  const [filters, setFilters] = useState<SearchFilters>({
    genres: [],
    status: 'all',
    minChapters: 0,
    maxChapters: 1000,
    updatedWithin: 'all',
    excludeGenres: []
  });

  // Results
  const [workResults, setWorkResults] = useState<Work[]>([]);
  const [postResults, setPostResults] = useState<Post[]>([]);
  const [userResults, setUserResults] = useState<User[]>([]);
  const [eventResults, setEventResults] = useState<any[]>([]);
  const [opportunityResults, setOpportunityResults] = useState<any[]>([]);
  const [allWorks, setAllWorks] = useState<Work[]>([]);
  const [allPosts, setAllPosts] = useState<Post[]>([]);
  const [allUsers, setAllUsers] = useState<User[]>([]);
  const [allEvents, setAllEvents] = useState<any[]>([]);
  const [allOpportunities, setAllOpportunities] = useState<any[]>([]);
  const [hasSearched, setHasSearched] = useState(false);
  const [settingsData, setSettingsData] = useState<Record<string, unknown>>({});

  // Carregar buscas recentes do backend
  useEffect(() => {
    const loadSettings = async () => {
      try {
        const settingsResult = await fetchSettings(user.id);
        const savedSettings = settingsResult?.data || {};
        setSettingsData(savedSettings as Record<string, unknown>);
        if (Array.isArray(savedSettings.recentSearches)) {
          setRecentSearches(savedSettings.recentSearches as string[]);
        }
      } catch (error) {
        console.error('Falha ao carregar buscas recentes:', error);
        setRecentSearches([]);
      }
    };

    loadSettings();
  }, [user.id]);

  // Carregar obras e postagens do backend
  useEffect(() => {
    const loadData = async () => {
      try {
        const works = await fetchWorks();
        setAllWorks(works.filter((work: Work) => !work.isDraft));
        const posts = await fetchPosts();
        setAllPosts(posts.filter((post: Post) => !post.isDraft));
        const users = await fetchUsers();
        setAllUsers(users);
        const events = await fetchEvents();
        setAllEvents(events);
        const opportunities = await fetchOpportunities();
        setAllOpportunities(opportunities);
      } catch (error) {
        console.error('Falha ao carregar dados de busca do backend:', error);
        setAllWorks([]);
        setAllPosts([]);
        setAllUsers([]);
        setAllEvents([]);
        setAllOpportunities([]);
      }
    };

    loadData();
  }, []);

  // Função de busca
  const handleSearch = () => {
    if (!searchQuery.trim() && filters.genres.length === 0) return;

    setHasSearched(true);

    // Salvar na busca recente
    if (searchQuery.trim()) {
      const updated = [searchQuery, ...recentSearches.filter(s => s !== searchQuery)].slice(0, 5);
      setRecentSearches(updated);

      const updatedSettings = {
        ...settingsData,
        recentSearches: updated
      };
      setSettingsData(updatedSettings);

      saveSettings(user.id, updatedSettings).catch(error => {
        console.error('Falha ao salvar buscas recentes:', error);
      });
    }

    // Processar query
    const query = searchQuery.toLowerCase().trim();
    const isAuthorSearch = searchQuery.startsWith('@');
    const isTagSearch = searchQuery.includes('#');
    const hasExclusions = searchQuery.includes('-');

    // Parse da query
    let authorQuery = '';
    let tags: string[] = [];
    let excludeTags: string[] = [];
    let textQuery = searchQuery;

    if (isAuthorSearch) {
      const match = searchQuery.match(/@(\w+)/);
      if (match) authorQuery = match[1];
    }

    if (isTagSearch) {
      const tagMatches = searchQuery.match(/#(\w+)/g);
      if (tagMatches) {
        tags = tagMatches.map(t => t.substring(1));
      }
    }

    if (hasExclusions) {
      const excludeMatches = searchQuery.match(/-(\w+)/g);
      if (excludeMatches) {
        excludeTags = excludeMatches.map(t => t.substring(1));
      }
    }

    // Limpar texto da query
    textQuery = textQuery.replace(/@\w+/g, '').replace(/#\w+/g, '').replace(/-\w+/g, '').trim();

    // Buscar em TODOS os arrays simultaneamente
    
    // 1. Buscar Obras do backend
    let workResults = allWorks.filter((work: Work) => !work.isDraft);

    if (textQuery) {
      workResults = workResults.filter((work: Work) => 
        work.title?.toLowerCase().includes(query) ||
        work.description?.toLowerCase().includes(query) ||
        work.artist?.name?.toLowerCase().includes(query)
      );
    }

    if (authorQuery) {
      workResults = workResults.filter((work: Work) => 
        work.artist?.username?.toLowerCase().includes(authorQuery.toLowerCase()) ||
        work.artist?.name?.toLowerCase().includes(authorQuery.toLowerCase())
      );
    }

    if (tags.length > 0) {
      workResults = workResults.filter((work: Work) => {
        if (!work.tags || work.tags.length === 0) return false;
        return tags.some(tag => 
          work.tags?.some(t => {
            const workTag = t?.toLowerCase().trim();
            const searchTag = tag.toLowerCase().trim();
            return workTag === searchTag || workTag?.includes(searchTag);
          })
        );
      });
    }

    if (excludeTags.length > 0) {
      workResults = workResults.filter((work: Work) =>
        !excludeTags.some(tag => {
          if (!work.tags || work.tags.length === 0) return false;
          return work.tags.some(t => {
            const workTag = t?.toLowerCase().trim();
            const searchTag = tag.toLowerCase().trim();
            return workTag === searchTag || workTag?.includes(searchTag);
          });
        })
      );
    }

    // 2. Buscar Usuários (backend)
    let userResults = allUsers;

    if (textQuery) {
      userResults = userResults.filter((u: User) =>
        u.name?.toLowerCase().includes(query) ||
        u.username?.toLowerCase().includes(query) ||
        u.realName?.toLowerCase().includes(query) ||
        u.bio?.toLowerCase().includes(query) ||
        u.location?.toLowerCase().includes(query)
      );
    }

    const mappedUserResults = userResults;

    // 3. Buscar Eventos (backend)
    let eventResults = allEvents;

    if (textQuery) {
      eventResults = eventResults.filter((event: any) =>
        event.title?.toLowerCase().includes(query) ||
        event.location?.toLowerCase().includes(query) ||
        event.description?.toLowerCase().includes(query)
      );
    }

    // 4. Buscar Oportunidades (backend)
    let opportunityResults = allOpportunities;

    if (textQuery) {
      opportunityResults = opportunityResults.filter((opp: any) =>
        opp.title?.toLowerCase().includes(query) ||
        opp.description?.toLowerCase().includes(query) ||
        opp.company?.toLowerCase().includes(query)
      );
    }

    // 5. Buscar Posts (backend)
    let postResults = allPosts.filter((post: Post) => !post.isDraft);

    if (textQuery) {
      postResults = postResults.filter((post: Post) =>
        post.content?.toLowerCase().includes(query) ||
        post.author?.name?.toLowerCase().includes(query)
      );
    }

    // Aplicar filtros avançados
    if (filters.genres.length > 0) {
      workResults = workResults.filter((work: Work) =>
        filters.genres.some(genre => work.tags?.includes(genre) || work.category === genre)
      );
    }

    if (filters.excludeGenres.length > 0) {
      workResults = workResults.filter((work: Work) =>
        !filters.excludeGenres.some(genre => work.tags?.includes(genre) || work.category === genre)
      );
    }

    if (filters.status !== 'all') {
      workResults = workResults.filter((work: Work) => {
        if (filters.status === 'completed') return work.status === 'Concluída';
        if (filters.status === 'ongoing') return work.status === 'Em andamento';
        if (filters.status === 'hiatus') return work.status === 'Hiato';
        return true;
      });
    }

    // Filtrar por número de capítulos
    workResults = workResults.filter((work: Work) => {
      const chapters = work.chapters?.length || 0;
      return chapters >= filters.minChapters && chapters <= filters.maxChapters;
    });

    // Ordenar
    workResults = sortResults(workResults, sortBy);

    setWorkResults(workResults);
    setUserResults(mappedUserResults);
    setEventResults(eventResults);
    setOpportunityResults(opportunityResults);
    setPostResults(postResults);
  };

  // Função de ordenação
  const sortResults = (results: Work[], sortType: SortBy): Work[] => {
    const sorted = [...results];
    
    switch (sortType) {
      case 'popular':
        return sorted.sort((a, b) => (b.views || 0) - (a.views || 0));
      case 'recent':
        return sorted.sort((a, b) => 
          new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime()
        );
      case 'rating':
        return sorted.sort((a, b) => (b.likes || 0) - (a.likes || 0));
      case 'updated':
        return sorted.sort((a, b) => 
          new Date(b.updatedAt || b.createdAt || 0).getTime() - 
          new Date(a.updatedAt || a.createdAt || 0).getTime()
        );
      case 'relevance':
      default:
        // Relevância: combina match de texto + popularidade
        return sorted.sort((a, b) => {
          const aScore = (a.views || 0) * 0.3 + (a.likes || 0) * 0.7;
          const bScore = (b.views || 0) * 0.3 + (b.likes || 0) * 0.7;
          return bScore - aScore;
        });
    }
  };

  // Toggle gênero
  const toggleGenre = (genre: string) => {
    setFilters(prev => ({
      ...prev,
      genres: prev.genres.includes(genre)
        ? prev.genres.filter(g => g !== genre)
        : [...prev.genres, genre]
    }));
  };

  // Toggle exclusão de gênero
  const toggleExcludeGenre = (genre: string) => {
    setFilters(prev => ({
      ...prev,
      excludeGenres: prev.excludeGenres.includes(genre)
        ? prev.excludeGenres.filter(g => g !== genre)
        : [...prev.excludeGenres, genre]
    }));
  };

  // Limpar filtros
  const clearFilters = () => {
    setFilters({
      genres: [],
      status: 'all',
      minChapters: 0,
      maxChapters: 1000,
      updatedWithin: 'all',
      excludeGenres: []
    });
  };

  // Buscar ao pressionar Enter
  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSearch();
    }
  };

  return (
    <div className="min-h-screen bg-[#FFF8E7] pb-20">
      {/* Header */}
      <div className="bg-white border-b-4 border-[#1E3A8A] p-0 sticky top-0 z-40 shadow-xl">
        <div className="max-w-lg mx-auto px-4 py-4">
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
            <img src={symbolLogo} alt="AxéLab" className="h-14" />
            <h1 className="flex-1 text-xl font-black text-[#1E3A8A]">
              🔍 Explorar
            </h1>
            <button
              onClick={() => setShowFilters(!showFilters)}
              className={`p-2 rounded-full border-2 transition-all ${
                showFilters 
                  ? 'bg-[#FBBF24] border-black text-[#1E3A8A]'
                  : 'bg-gray-100 border-gray-300 text-gray-600'
              }`}
            >
              <Filter size={20} />
            </button>
          </div>

          {/* Barra de busca */}
          <div className="relative">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="Buscar por título, @autor ou #tag..."
              className="w-full pl-12 pr-12 py-3 border-3 border-black rounded-xl font-semibold outline-none focus:border-[#FBBF24] transition-all"
            />
            <SearchIcon className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
            {searchQuery && (
              <button
                onClick={() => {
                  setSearchQuery('');
                  setHasSearched(false);
                }}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
              >
                <X size={20} />
              </button>
            )}
          </div>

          {/* Dica de sintaxe */}
          <p className="text-xs text-gray-500 mt-2 font-semibold">
            💡 Use @usuario para buscar por autor, #tag para tags, -tag para excluir
          </p>
        </div>
      </div>

      <div className="max-w-lg mx-auto p-4">
        {/* Tabs */}
        <div className="flex gap-2 mb-4 overflow-x-auto pb-2 scrollbar-hide">
          <button
            onClick={() => {
              setActiveTab('obras');
              if (hasSearched) handleSearch();
            }}
            className={`px-4 py-2 rounded-full whitespace-nowrap transition-all text-sm font-bold border-2 ${
              activeTab === 'obras'
                ? 'bg-[#FBBF24] text-[#1E3A8A] border-black scale-105 shadow-md'
                : 'bg-white text-gray-600 border-gray-300'
            }`}
          >
            📚 Obras
          </button>
          <button
            onClick={() => {
              setActiveTab('postagens');
              if (hasSearched) handleSearch();
            }}
            className={`px-4 py-2 rounded-full whitespace-nowrap transition-all text-sm font-bold border-2 ${
              activeTab === 'postagens'
                ? 'bg-[#DB2777] text-white border-black scale-105 shadow-md'
                : 'bg-white text-gray-600 border-gray-300'
            }`}
          >
            📝 Postagens
          </button>
          <button
            onClick={() => {
              setActiveTab('usuarios');
              if (hasSearched) handleSearch();
            }}
            className={`px-4 py-2 rounded-full whitespace-nowrap transition-all text-sm font-bold border-2 ${
              activeTab === 'usuarios'
                ? 'bg-[#1E3A8A] text-white border-black scale-105 shadow-md'
                : 'bg-white text-gray-600 border-gray-300'
            }`}
          >
            👤 Usuários
          </button>
          <button
            onClick={() => {
              setActiveTab('eventos');
              if (hasSearched) handleSearch();
            }}
            className={`px-4 py-2 rounded-full whitespace-nowrap transition-all text-sm font-bold border-2 ${
              activeTab === 'eventos'
                ? 'bg-[#10B981] text-white border-black scale-105 shadow-md'
                : 'bg-white text-gray-600 border-gray-300'
            }`}
          >
            📅 Eventos
          </button>
          <button
            onClick={() => {
              setActiveTab('oportunidades');
              if (hasSearched) handleSearch();
            }}
            className={`px-4 py-2 rounded-full whitespace-nowrap transition-all text-sm font-bold border-2 ${
              activeTab === 'oportunidades'
                ? 'bg-[#8B5CF6] text-white border-black scale-105 shadow-md'
                : 'bg-white text-gray-600 border-gray-300'
            }`}
          >
            💼 Oportunidades
          </button>
        </div>

        {/* Filtros Avançados */}
        {showFilters && activeTab === 'obras' && (
          <div className="bg-white rounded-2xl p-4 border-4 border-black mb-4 shadow-lg" style={{ boxShadow: '6px 6px 0px #DB2777' }}>
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-black text-[#1E3A8A]">🎯 Filtros Avançados</h3>
              <button
                onClick={clearFilters}
                className="text-sm text-[#DB2777] font-bold hover:underline"
              >
                Limpar
              </button>
            </div>

            {/* Ordenação */}
            <div className="mb-4">
              <label className="block text-sm font-bold text-gray-800 mb-2">
                📊 Ordenar por
              </label>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortBy)}
                className="w-full px-3 py-2 border-2 border-gray-300 rounded-xl font-semibold outline-none focus:border-[#FBBF24]"
              >
                <option value="relevance">Relevância</option>
                <option value="popular">Mais Lidos</option>
                <option value="rating">Melhor Avaliados</option>
                <option value="recent">Recentes</option>
                <option value="updated">Última Atualização</option>
              </select>
            </div>

            {/* Status */}
            <div className="mb-4">
              <label className="block text-sm font-bold text-gray-800 mb-2">
                📖 Status
              </label>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                {[
                  { value: 'all', label: 'Todos' },
                  { value: 'ongoing', label: 'Em Andamento' },
                  { value: 'completed', label: 'Concluído' },
                  { value: 'hiatus', label: 'Hiato' }
                ].map(status => (
                  <button
                    key={status.value}
                    onClick={() => setFilters(prev => ({ ...prev, status: status.value as StatusFilter }))}
                    className={`py-2 rounded-xl text-sm font-bold border-2 transition-all ${
                      filters.status === status.value
                        ? 'bg-[#FBBF24] border-black text-[#1E3A8A]'
                        : 'bg-gray-100 border-gray-300 text-gray-600'
                    }`}
                  >
                    {status.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Gêneros */}
            <div className="mb-4">
              <label className="block text-sm font-bold text-gray-800 mb-2">
                🎭 Incluir Gêneros
              </label>
              <div className="flex flex-wrap gap-2 max-h-40 overflow-y-auto">
                {GENRES.map(genre => (
                  <button
                    key={genre}
                    onClick={() => toggleGenre(genre)}
                    className={`px-3 py-1 rounded-full text-xs font-bold border-2 transition-all ${
                      filters.genres.includes(genre)
                        ? 'bg-[#DB2777] text-white border-black'
                        : 'bg-gray-100 text-gray-600 border-gray-300'
                    }`}
                  >
                    {genre}
                  </button>
                ))}
              </div>
            </div>

            {/* Excluir Gêneros */}
            <div className="mb-4">
              <label className="block text-sm font-bold text-gray-800 mb-2">
                🚫 Excluir Gêneros
              </label>
              <div className="flex flex-wrap gap-2 max-h-40 overflow-y-auto">
                {GENRES.map(genre => (
                  <button
                    key={genre}
                    onClick={() => toggleExcludeGenre(genre)}
                    className={`px-3 py-1 rounded-full text-xs font-bold border-2 transition-all ${
                      filters.excludeGenres.includes(genre)
                        ? 'bg-red-500 text-white border-black'
                        : 'bg-gray-100 text-gray-600 border-gray-300'
                    }`}
                  >
                    {genre}
                  </button>
                ))}
              </div>
            </div>

            {/* Número de Capítulos */}
            <div className="mb-4">
              <label className="block text-sm font-bold text-gray-800 mb-2">
                📄 Número de Capítulos
              </label>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                <div>
                  <label className="text-xs text-gray-600 font-semibold">Mínimo</label>
                  <input
                    type="number"
                    value={filters.minChapters}
                    onChange={(e) => setFilters(prev => ({ ...prev, minChapters: parseInt(e.target.value) || 0 }))}
                    min="0"
                    className="w-full px-3 py-2 border-2 border-gray-300 rounded-xl font-semibold outline-none focus:border-[#FBBF24]"
                  />
                </div>
                <div>
                  <label className="text-xs text-gray-600 font-semibold">Máximo</label>
                  <input
                    type="number"
                    value={filters.maxChapters}
                    onChange={(e) => setFilters(prev => ({ ...prev, maxChapters: parseInt(e.target.value) || 1000 }))}
                    min="0"
                    className="w-full px-3 py-2 border-2 border-gray-300 rounded-xl font-semibold outline-none focus:border-[#FBBF24]"
                  />
                </div>
              </div>
            </div>

            <button
              onClick={handleSearch}
              className="w-full bg-[#FBBF24] text-[#1E3A8A] py-3 rounded-xl font-bold border-3 border-black hover:scale-105 transition-all"
            >
              Aplicar Filtros
            </button>
          </div>
        )}

        {/* Conteúdo antes de buscar */}
        {!hasSearched && (
          <div className="space-y-4">
            {/* Buscas Recentes */}
            {recentSearches.length > 0 && (
              <div className="bg-white rounded-2xl p-4 border-4 border-black shadow-lg" style={{ boxShadow: '6px 6px 0px #1E3A8A' }}>
                <div className="flex items-center gap-2 mb-3">
                  <Clock size={20} className="text-[#1E3A8A]" />
                  <h3 className="font-black text-[#1E3A8A]">Buscas Recentes</h3>
                </div>
                <div className="space-y-2">
                  {recentSearches.map((search, index) => (
                    <button
                      key={index}
                      onClick={() => {
                        setSearchQuery(search);
                        handleSearch();
                      }}
                      className="w-full text-left px-3 py-2 rounded-xl hover:bg-[#FBBF24]/20 transition-all font-semibold text-gray-700"
                    >
                      {search}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Tags em Alta */}
            <div className="bg-white rounded-2xl p-4 border-4 border-black shadow-lg" style={{ boxShadow: '6px 6px 0px #FBBF24' }}>
              <div className="flex items-center gap-2 mb-3">
                <TrendingUp size={20} className="text-[#FBBF24]" />
                <h3 className="font-black text-[#1E3A8A]">Tags em Alta</h3>
              </div>
              <div className="flex flex-wrap gap-2">
                {TRENDING_TAGS.map(tag => (
                  <button
                    key={tag}
                    onClick={() => {
                      setSearchQuery(tag);
                      handleSearch();
                    }}
                    className="px-4 py-2 bg-[#FBBF24]/20 border-2 border-[#FBBF24] rounded-full text-sm font-bold text-[#1E3A8A] hover:bg-[#FBBF24] hover:scale-105 transition-all"
                  >
                    {tag}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Resultados */}
        {hasSearched && (
          <div>
            {/* Obras */}
            {activeTab === 'obras' && (
              <div>
                {workResults.length > 0 ? (
                  <>
                    <p className="text-sm text-gray-600 font-semibold mb-4">
                      {workResults.length} obra{workResults.length !== 1 ? 's' : ''} encontrada{workResults.length !== 1 ? 's' : ''}
                    </p>
                    <div className="space-y-4">
                      {workResults.map((work, index) => {
                        const colors = ['#FBBF24', '#DB2777', '#1E3A8A'];
                        const borderColor = colors[index % 3];

                        return (
                          <div
                            key={work.id}
                            onClick={() => onViewWork(work)}
                            className="bg-white rounded-2xl p-4 border-4 border-black cursor-pointer hover:scale-105 transition-all shadow-lg"
                            style={{ boxShadow: `6px 6px 0px ${borderColor}` }}
                          >
                            <div className="flex gap-4">
                              <img
                                src={work.cover}
                                alt={work.title}
                                className="w-20 h-28 object-cover rounded-lg border-2 border-black"
                              />
                              <div className="flex-1">
                                <h3 className="text-lg font-black text-[#1E3A8A] mb-1">
                                  {work.title}
                                </h3>
                                <p className="text-sm text-gray-600 font-semibold mb-2">
                                  por {work.artist.name}
                                </p>
                                {work.description && (
                                  <p className="text-xs text-gray-500 mb-2 line-clamp-2 font-semibold">
                                    {work.description}
                                  </p>
                                )}
                                <div className="flex flex-wrap gap-1 mb-2">
                                  {work.tags?.slice(0, 3).map(tag => (
                                    <span
                                      key={tag}
                                      className="px-2 py-1 bg-[#FBBF24]/20 rounded-full text-xs font-bold text-[#1E3A8A]"
                                    >
                                      {tag}
                                    </span>
                                  ))}
                                </div>
                                <div className="flex items-center gap-3 text-xs text-gray-500 font-bold">
                                  <span>📖 {work.chapters?.length || 0} cap.</span>
                                  <span>👁️ {(work.views || 0).toLocaleString()}</span>
                                  <span>❤️ {(work.likes || 0).toLocaleString()}</span>
                                </div>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </>
                ) : (
                  <div className="bg-white rounded-2xl p-8 text-center border-4 border-black">
                    <BookOpen size={48} className="mx-auto mb-4 text-gray-400" />
                    <p className="text-gray-600 font-bold mb-2">Nenhuma obra encontrada</p>
                    <p className="text-sm text-gray-500">Tente buscar com outros termos</p>
                  </div>
                )}
              </div>
            )}

            {/* Postagens */}
            {activeTab === 'postagens' && (
              <div>
                {postResults.length > 0 ? (
                  <>
                    <p className="text-sm text-gray-600 font-semibold mb-4">
                      {postResults.length} postage{postResults.length !== 1 ? 'ns' : 'm'} encontrada{postResults.length !== 1 ? 's' : ''}
                    </p>
                    <div className="space-y-4">
                      {postResults.map(post => (
                        <div
                          key={post.id}
                          className="bg-white rounded-2xl p-4 border-4 border-black shadow-lg"
                          style={{ boxShadow: '6px 6px 0px #DB2777' }}
                        >
                          <div className="flex items-center gap-3 mb-3">
                            <img
                              src={post.author.avatar}
                              alt={post.author.name}
                              className="w-10 h-10 rounded-full border-2 border-black"
                            />
                            <div>
                              <p className="font-bold text-[#1E3A8A]">{post.author.name}</p>
                              <p className="text-xs text-gray-500 font-semibold">
                                {new Date(post.createdAt).toLocaleDateString()}
                              </p>
                            </div>
                          </div>
                          {post.content && (
                            <p className="text-sm text-gray-700 mb-3 font-semibold">
                              {post.content}
                            </p>
                          )}
                          {post.media && (
                            <img
                              src={Array.isArray(post.media) ? post.media[0] : post.media}
                              alt="Post"
                              className="w-full rounded-xl border-2 border-black"
                            />
                          )}
                        </div>
                      ))}
                    </div>
                  </>
                ) : (
                  <div className="bg-white rounded-2xl p-8 text-center border-4 border-black">
                    <FileText size={48} className="mx-auto mb-4 text-gray-400" />
                    <p className="text-gray-600 font-bold mb-2">Nenhuma postagem encontrada</p>
                    <p className="text-sm text-gray-500">Tente buscar com outros termos</p>
                  </div>
                )}
              </div>
            )}

            {/* Usuários */}
            {activeTab === 'usuarios' && (
              <div>
                {userResults.length > 0 ? (
                  <>
                    <p className="text-sm text-gray-600 font-semibold mb-4">
                      {userResults.length} usuário{userResults.length !== 1 ? 's' : ''} encontrado{userResults.length !== 1 ? 's' : ''}
                    </p>
                    <div className="space-y-3">
                      {userResults.map(u => (
                        <div
                          key={u.id}
                          onClick={() => onViewProfile(u)}
                          className="bg-white rounded-2xl p-4 border-4 border-black cursor-pointer hover:scale-105 transition-all shadow-lg flex items-center gap-4"
                          style={{ boxShadow: '6px 6px 0px #1E3A8A' }}
                        >
                          <img
                            src={u.avatar}
                            alt={u.name}
                            className="w-16 h-16 rounded-full border-3 border-black"
                          />
                          <div className="flex-1">
                            <h3 className="font-black text-[#1E3A8A]">{u.name}</h3>
                            <p className="text-sm text-gray-600 font-semibold">{u.username}</p>
                            {u.bio && (
                              <p className="text-xs text-gray-500 mt-1 line-clamp-1 font-semibold">
                                {u.bio}
                              </p>
                            )}
                          </div>
                          <div className="text-center">
                            <p className="text-lg font-black text-[#1E3A8A]">
                              {(u.followers || 0).toLocaleString()}
                            </p>
                            <p className="text-xs text-gray-600 font-bold">seguidores</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </>
                ) : (
                  <div className="bg-white rounded-2xl p-8 text-center border-4 border-black">
                    <UserIcon size={48} className="mx-auto mb-4 text-gray-400" />
                    <p className="text-gray-600 font-bold mb-2">Nenhum usuário encontrado</p>
                    <p className="text-sm text-gray-500">Tente buscar com outros termos</p>
                  </div>
                )}
              </div>
            )}

            {/* Eventos */}
            {activeTab === 'eventos' && (
              <div>
                {eventResults.length > 0 ? (
                  <>
                    <p className="text-sm text-gray-600 font-semibold mb-4">
                      {eventResults.length} evento{eventResults.length !== 1 ? 's' : ''} encontrado{eventResults.length !== 1 ? 's' : ''}
                    </p>
                    <div className="space-y-4">
                      {eventResults.map(event => (
                        <div
                          key={event.id}
                          className="bg-white rounded-2xl p-4 border-4 border-black shadow-lg"
                          style={{ boxShadow: '6px 6px 0px #10B981' }}
                        >
                          <div className="flex items-start gap-4 mb-3">
                            <div className="rounded-full bg-[#10B981]/10 p-3">
                              <Calendar size={24} className="text-[#10B981]" />
                            </div>
                            <div className="flex-1">
                              <h3 className="font-black text-[#0F766E] text-lg">{event.title}</h3>
                              <p className="text-xs text-gray-500 font-semibold mt-1">
                                {event.date ? new Date(event.date).toLocaleDateString() : 'Data indefinida'} • {event.location || 'Local indefinido'}
                              </p>
                            </div>
                          </div>
                          {event.description && (
                            <p className="text-sm text-gray-700 font-semibold mb-3">
                              {event.description}
                            </p>
                          )}
                          <div className="flex flex-wrap gap-2 text-xs text-gray-500 font-bold">
                            {event.tags?.slice(0, 3).map((tag: string) => (
                              <span key={tag} className="px-2 py-1 bg-[#10B981]/20 rounded-full">
                                {tag}
                              </span>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  </>
                ) : (
                  <div className="bg-white rounded-2xl p-8 text-center border-4 border-black">
                    <Calendar size={48} className="mx-auto mb-4 text-gray-400" />
                    <p className="text-gray-600 font-bold mb-2">Nenhum evento encontrado</p>
                    <p className="text-sm text-gray-500">Tente buscar com outros termos</p>
                  </div>
                )}
              </div>
            )}

            {/* Oportunidades */}
            {activeTab === 'oportunidades' && (
              <div>
                {opportunityResults.length > 0 ? (
                  <>
                    <p className="text-sm text-gray-600 font-semibold mb-4">
                      {opportunityResults.length} oportunidade{opportunityResults.length !== 1 ? 's' : ''} encontrada{opportunityResults.length !== 1 ? 's' : ''}
                    </p>
                    <div className="space-y-4">
                      {opportunityResults.map(opp => (
                        <div
                          key={opp.id}
                          className="bg-white rounded-2xl p-4 border-4 border-black shadow-lg"
                          style={{ boxShadow: '6px 6px 0px #8B5CF6' }}
                        >
                          <div className="flex items-start gap-4 mb-3">
                            <div className="rounded-full bg-[#8B5CF6]/10 p-3">
                              <Briefcase size={24} className="text-[#8B5CF6]" />
                            </div>
                            <div className="flex-1">
                              <h3 className="font-black text-[#5B21B6] text-lg">{opp.title}</h3>
                              <p className="text-xs text-gray-500 font-semibold mt-1">
                                {opp.company || 'Empresa não informada'} • {opp.location || 'Localização não informada'}
                              </p>
                            </div>
                          </div>
                          {opp.description && (
                            <p className="text-sm text-gray-700 font-semibold mb-3">
                              {opp.description}
                            </p>
                          )}
                          <div className="flex flex-wrap gap-2 text-xs text-gray-500 font-bold">
                            {opp.type && (
                              <span className="px-2 py-1 bg-[#8B5CF6]/20 rounded-full">
                                {opp.type}
                              </span>
                            )}
                            {opp.remote && (
                              <span className="px-2 py-1 bg-[#8B5CF6]/20 rounded-full">
                                Remoto
                              </span>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </>
                ) : (
                  <div className="bg-white rounded-2xl p-8 text-center border-4 border-black">
                    <Briefcase size={48} className="mx-auto mb-4 text-gray-400" />
                    <p className="text-gray-600 font-bold mb-2">Nenhuma oportunidade encontrada</p>
                    <p className="text-sm text-gray-500">Tente buscar com outros termos</p>
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>

      <BottomNav currentScreen="search" onNavigate={onNavigate} />
    </div>
  );
}