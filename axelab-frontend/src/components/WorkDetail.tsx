import { SectionHeading } from './SectionHeading';
import { useState, useEffect } from 'react';
import { Work, Screen } from '../App';
import { ArrowLeft, Eye, Clock, User } from 'lucide-react';
import { LikeIcon, ShareIcon } from './CustomIcons';
import { InkSplash } from './InkSplash';
import { getLikeData, toggleLike } from '../utils/likesManager';

interface WorkDetailProps {
  work: Work;
  currentUserId: string;
  onNavigate: (screen: Screen) => void;
  onBack: () => void;
  onStartReading: (work: Work, chapterIndex?: number) => void;
  onViewProfile: () => void;
  onDeleteChapter: (work: Work, chapterIndex: number) => void;
}

export function WorkDetail({ work, currentUserId, onNavigate, onBack, onStartReading, onViewProfile, onDeleteChapter }: WorkDetailProps) {
  const [likesCount, setLikesCount] = useState(work.likes);
  const [isLiked, setIsLiked] = useState(false);
  const [activeTab, setActiveTab] = useState<'chapters' | 'about'>('chapters');
  const [showNoChaptersAlert, setShowNoChaptersAlert] = useState(false);

  // Usar os capítulos reais da obra
  const chapters = work.chapters || [];
  const hasChapters = chapters.length > 0;

  useEffect(() => {
    // Carregar estado de curtida
    const loadLikeData = async () => {
      const likeData = await getLikeData(currentUserId, 'work', work.id, work.likes);
      setIsLiked(likeData.isLiked);
      setLikesCount(likeData.count);
    };
    loadLikeData();
  }, [work.id, currentUserId, work.likes]);

  const handleLikeToggle = async () => {
    const newData = await toggleLike(currentUserId, 'work', work.id, likesCount);
    setIsLiked(newData.isLiked);
    setLikesCount(newData.count);
  };

  const handleStartReading = (chapterIndex: number = 0) => {
    if (!hasChapters) {
      setShowNoChaptersAlert(true);
      setTimeout(() => setShowNoChaptersAlert(false), 3000);
    } else {
      onStartReading(work, chapterIndex);
    }
  };

  return (
    <div className="r-content-page r-work-detail min-h-screen bg-[#F4F0E8] pb-20">
      {/* Alert de Sem Capítulos */}
      {showNoChaptersAlert && (
        <div className="fixed top-20 left-1/2 transform -translate-x-1/2 z-50 animate-bounce">
          <div className="bg-[#E9553F] text-white px-6 py-4 rounded-2xl shadow-2xl border-4 border-black max-w-sm">
            <div className="flex items-center gap-3">
              <div className="text-3xl"></div>
              <div>
                <p className="font-black text-sm">Ops! Nada para ler ainda </p>
                <p className="text-xs font-semibold mt-1 opacity-90">
                  Esta obra ainda não tem capítulos publicados
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      <SectionHeading title="Detalhes da obra" subtitle="Cada história tem um universo. Entre neste." eyebrow="LEITURAS / NARRATIVAS INDEPENDENTES" onBack={onBack}/>
      <div className="max-w-lg mx-auto">
        {/* Capa e Info Principal */}
        <div className="relative bg-white p-6 border-b-4 border-[#B8F23D]">
          {/* Padrão de fundo sutil */}
          <div className="absolute inset-0 opacity-5" style={{
            backgroundImage: 'radial-gradient(circle, #171717 1px, transparent 1px)',
            backgroundSize: '15px 15px'
          }}></div>
          
          <div className="r-work-overview flex gap-4 mb-6 relative z-10">
            {/* Capa com borda estilizada */}
            <div className="relative flex-shrink-0">
              <div className="w-32 h-48 rounded-xl overflow-hidden shadow-2xl border-4 border-black" style={{
                boxShadow: '6px 6px 0px #B8F23D'
              }}>
                <img
                  src={work.cover}
                  alt={work.title}
                  className="w-full h-full object-cover"
                />
              </div>
              {/* Badge de categoria */}
              <div className="absolute -top-2 -right-2 bg-[#E9553F] text-white px-3 py-1 rounded-full text-xs font-bold border-2 border-black shadow-md">
                {work.category}
              </div>
            </div>

            {/* Info */}
            <div className="flex-1">
              <h2 className="text-gray-900 mb-3 font-black text-lg leading-tight">{work.title}</h2>
              <div className="space-y-2 text-sm">
                <button 
                  onClick={onViewProfile}
                  className="flex items-center gap-2 text-gray-700 hover:text-[#E9553F] transition-colors font-semibold"
                >
                  <User size={14} className="text-[#E9553F]" />
                  <span>{work.artist.name}</span>
                </button>
                <div className="flex items-center gap-2 text-gray-700">
                  <Eye size={14} className="text-[#B8F23D]" />
                    <span className="font-semibold">{(work.views ?? 0).toLocaleString()} leituras</span>
                  </div>
                  <div className="flex items-center gap-2 text-gray-700">
                    <LikeIcon size={14} className="text-[#E9553F]" />
                    <span className="font-semibold">{(likesCount ?? 0).toLocaleString()} curtidas</span>
                </div>
              </div>

              {/* Tags */}
              <div className="flex flex-wrap gap-2 mt-3">
                {work.tags.map((tag, index) => {
                  const colors = ['#B8F23D', '#E9553F', '#171717'];
                  const bgColor = colors[index % 3];
                  return (
                    <span
                      key={tag}
                      className="px-3 py-1 rounded-full text-xs font-bold border-2 border-black"
                      style={{
                        backgroundColor: `${bgColor}30`,
                        color: '#171717'
                      }}
                    >
                      {tag}
                    </span>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Botões de Ação */}
          <div className="flex gap-3 relative z-10">
            <button
              onClick={() => handleStartReading(0)}
              className="flex-1 bg-[#B8F23D] text-[#171717] py-3.5 rounded-xl hover:scale-105 transition-all font-black border-3 border-black shadow-md"
              style={{
                boxShadow: '4px 4px 0px #171717'
              }}
            >
              Começar leitura
            </button>
            <button
              aria-label="Curtir obra"
              aria-pressed={isLiked}
              onClick={handleLikeToggle}
              className={`w-14 h-14 rounded-xl flex items-center justify-center transition-all border-3 border-black shadow-md hover:scale-110 ${
                isLiked ? 'bg-[#E9553F] text-white' : 'bg-white text-gray-700'
              }`}
            >
              <LikeIcon size={24} filled={isLiked} />
            </button>
          </div>
        </div>

        {/* Tabs */}
        <div className="bg-white border-b-2 border-gray-200 sticky top-[73px] z-30">
          <div className="flex gap-0">
            <button
              onClick={() => setActiveTab('chapters')}
              className={`flex-1 py-3 text-sm transition-all font-bold ${
                activeTab === 'chapters'
                  ? 'text-[#171717] border-b-4 border-[#B8F23D] bg-[#B8F23D]/10'
                  : 'text-gray-600 hover:bg-gray-50'
              }`}
            >
              Capítulos
            </button>
            <button
              onClick={() => setActiveTab('about')}
              className={`flex-1 py-3 text-sm transition-all font-bold ${
                activeTab === 'about'
                  ? 'text-[#171717] border-b-4 border-[#E9553F] bg-[#E9553F]/10'
                  : 'text-gray-600 hover:bg-gray-50'
              }`}
            >
              ℹ Sobre
            </button>
          </div>
        </div>

        {/* Conteúdo das Tabs */}
        <div className="p-4">
          {activeTab === 'chapters' && (
            <div className="space-y-3">
              {hasChapters ? (
                chapters.map((chapter, index) => {
                  const colors = ['#B8F23D', '#E9553F', '#171717'];
                  const borderColor = colors[index % 3];
                  
                  // Formatar data de publicação
                  const publishDate = chapter.publishedAt 
                    ? new Date(chapter.publishedAt).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' })
                    : 'Recente';
                  
                  // Contar número de páginas no array
                  const pageCount = Array.isArray(chapter.pages) ? chapter.pages.length : 0;
                  
                  return (
                    <div
                      key={chapter.id}
                      className="bg-white rounded-xl p-4 shadow-md hover:shadow-2xl transition-all relative overflow-hidden group border-4 border-black"
                      style={{
                        boxShadow: `4px 4px 0px ${borderColor}`
                      }}
                    >
                      {/* Barra lateral */}
                      <div 
                        className="absolute left-0 top-0 bottom-0 w-2"
                        style={{ backgroundColor: borderColor }}
                      ></div>
                      
                      <div className="flex items-start gap-3">
                        <div 
                          className="w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0 text-white font-black text-lg border-3 border-black shadow-md cursor-pointer"
                          style={{ backgroundColor: borderColor }}
                          onClick={() => handleStartReading(index)}
                        >
                          {chapter.chapterNumber}
                        </div>
                        <div className="flex-1 cursor-pointer" onClick={() => handleStartReading(index)}>
                          <div className="flex items-center gap-2 mb-1 flex-wrap">
                            <h3 className="text-gray-900 text-sm font-bold">{chapter.title}</h3>
                            {index === 0 && (
                              <span className="bg-[#E9553F] text-white px-2 py-1 rounded-full text-xs font-bold animate-pulse border-2 border-black">
                                 Novo
                              </span>
                            )}
                          </div>
                          <div className="flex items-center gap-3 text-xs text-gray-700 font-semibold">
                            <div className="flex items-center gap-1">
                              <Clock size={12} />
                              {publishDate}
                            </div>
                            <div>
                               {pageCount} página{pageCount !== 1 ? 's' : ''}
                            </div>
                          </div>
                        </div>
                        
                        {/* Botão de deletar - SÓ aparece para o dono */}
                        {currentUserId === work.artist.id ? (
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              onDeleteChapter(work, index);
                            }}
                            className="w-10 h-10 rounded-full bg-red-500/10 hover:bg-red-500 text-red-500 hover:text-white flex items-center justify-center transition-all border-2 border-red-500 font-bold opacity-0 group-hover:opacity-100"
                            title="Deletar capítulo"
                          >
                            
                          </button>
                        ) : (
                          <div className="text-gray-400 group-hover:text-[#171717] transition-colors text-2xl font-bold">
                            →
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })
              ) : (
                <div className="bg-white rounded-2xl p-6 text-center border-4 border-dashed border-[#E9553F] relative overflow-hidden">
                  {/* Padrão de fundo */}
                  <div className="absolute inset-0 opacity-5" style={{
                    backgroundImage: 'radial-gradient(circle, #E9553F 2px, transparent 2px)',
                    backgroundSize: '20px 20px'
                  }}></div>
                  
                  <div className="relative z-10">
                    <div className="text-5xl mb-2"></div>
                    <p className="text-gray-900 mb-1 font-bold">Nenhum capítulo publicado ainda</p>
                    <p className="text-sm text-gray-700 font-semibold">
                      Esta obra ainda não possui capítulos
                    </p>
                  </div>
                </div>
              )}
            </div>
          )}

          {activeTab === 'about' && (
            <div className="space-y-4">
              {/* Sinopse */}
              <div className="bg-white rounded-xl p-5 shadow-md relative overflow-hidden border-4 border-black" style={{
                boxShadow: '4px 4px 0px #B8F23D'
              }}>
                <InkSplash position="top-right" color="blue" />
                <h3 className="text-gray-800 mb-2 text-sm">Sinopse</h3>
                <p className="text-gray-700 text-sm leading-relaxed">
                  {work.description || 'Uma história incrível ambientada nas ruas vibrantes de Salvador, misturando elementos da cultura baiana com narrativas visuais impressionantes.'}
                </p>
              </div>

              {/* Sobre o Artista */}
              <div className="bg-white rounded-xl p-4 shadow-sm">
                <h3 className="text-gray-800 mb-3 text-sm">Sobre o Artista</h3>
                <div 
                  onClick={onViewProfile}
                  className="flex items-center gap-3 cursor-pointer hover:bg-gray-50 -m-2 p-2 rounded-xl transition-all"
                >
                  <img
                    src={work.artist.avatar}
                    alt={work.artist.name}
                    className="w-12 h-12 rounded-full border-2 border-[#B8F23D] object-cover"
                  />
                  <div className="flex-1">
                    <p className="text-gray-800 text-sm">{work.artist.name}</p>
                    <p className="text-xs text-gray-500">{work.artist.username}</p>
                    <p className="text-xs text-gray-600 mt-1">
                      {(work.artist.followers ?? 0).toLocaleString()} seguidores
                    </p>
                  </div>
                  <div className="text-[#B8F23D]">→</div>
                </div>
              </div>

              {/* Estatísticas */}
              <div className="bg-gradient-to-br from-[#171717]/5 to-[#E9553F]/5 rounded-2xl p-4 border border-gray-100">
                <h3 className="text-gray-800 mb-3 text-sm">Estatísticas</h3>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="text-center">
                    <div className="text-[#171717]">{chapters.length}</div>
                    <p className="text-xs text-gray-600 mt-1">Capítulos</p>
                  </div>
                  <div className="text-center">
                    <div className="text-[#E9553F]">{(likesCount ?? 0).toLocaleString()}</div>
                    <p className="text-xs text-gray-600 mt-1">Curtidas</p>
                  </div>
                  <div className="text-center">
                    <div className="text-[#B8F23D]">{(work.views ?? 0).toLocaleString()}</div>
                    <p className="text-xs text-gray-600 mt-1">Leituras</p>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
