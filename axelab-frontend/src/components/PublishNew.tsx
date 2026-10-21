import { useState, useEffect } from 'react';
import { User, Screen, Work, Chapter, Post } from '../App';
import { BottomNav } from './BottomNav';
import { ArrowLeft, Upload, Image as ImageIcon, X, BookOpen, FileText, Video, Calendar, Briefcase, MapPin, Loader } from 'lucide-react';
import symbolLogo from "../assets/simboloaxelab.png"
import { toast } from 'sonner';
import { createEvent, createOpportunity, updateWork, fetchWorks } from '../services/api';
import { geocodifyAddress, getNeighborhoodCoordinates, SALVADOR_NEIGHBORHOODS } from '../utils/geocoding';

interface PublishProps {
  user: User;
  onNavigate: (screen: Screen) => void;
  onBack: () => void;
  onPublish: (workData: Partial<Work> | Partial<Post>, type: 'work' | 'post') => Promise<void>;
}

type PublishMode = 'select' | 'newWork' | 'newChapter' | 'commonPost' | 'event' | 'opportunity';
type CategoryType = 'Quadrinho' | 'Mangá' | 'Ilustração' | 'Personagem';
type OpportunityType = 'Vaga' | 'Edital' | 'Concurso';

export function PublishNew({ user, onNavigate, onBack, onPublish }: PublishProps) {
  const [mode, setMode] = useState<PublishMode>('select');
  const [userWorks, setUserWorks] = useState<Work[]>([]);
  const [selectedWork, setSelectedWork] = useState<Work | null>(null);
  
  // Campos comuns
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [coverPreview, setCoverPreview] = useState('');
  const [imagesPreview, setImagesPreview] = useState<string[]>([]);
  const [category, setCategory] = useState<CategoryType>('Mangá');
  const [tags, setTags] = useState<string[]>([]);
  const [tagInput, setTagInput] = useState('');
  const [visibility, setVisibility] = useState<'Público' | 'Rascunho'>('Público');
  
  // Para postagem comum
  const [postContent, setPostContent] = useState('');
  const [postMediaType, setPostMediaType] = useState<'image' | 'video' | null>(null);
  const [postMedia, setPostMedia] = useState<string[]>([]);
  
  // Para capítulo
  const [chapterTitle, setChapterTitle] = useState('');
  const [chapterNumber, setChapterNumber] = useState(1);
  
  // Para eventos
  const [eventTitle, setEventTitle] = useState('');
  const [eventDate, setEventDate] = useState('');
  const [eventLocation, setEventLocation] = useState('');
  const [eventImage, setEventImage] = useState('');
  const [eventLatitude, setEventLatitude] = useState<number | null>(null);
  const [eventLongitude, setEventLongitude] = useState<number | null>(null);
  const [eventGeocoding, setEventGeocoding] = useState(false);
  
  // Para oportunidades
  const [opportunityTitle, setOpportunityTitle] = useState('');
  const [opportunityType, setOpportunityType] = useState<OpportunityType>('Vaga');
  const [opportunityCompany, setOpportunityCompany] = useState('');
  const [opportunityDeadline, setOpportunityDeadline] = useState('');
  const [opportunityDescription, setOpportunityDescription] = useState('');
  const [opportunitySalary, setOpportunitySalary] = useState('');
  const [opportunityHours, setOpportunityHours] = useState('');
  const [opportunityInstitution, setOpportunityInstitution] = useState('');
  const [opportunityLocation, setOpportunityLocation] = useState('');
  const [opportunityLatitude, setOpportunityLatitude] = useState<number | null>(null);
  const [opportunityLongitude, setOpportunityLongitude] = useState<number | null>(null);
  const [opportunityGeocoding, setOpportunityGeocoding] = useState(false);

  const categories: CategoryType[] = ['Quadrinho', 'Mangá', 'Ilustração', 'Personagem'];
  const genres = ['Ação', 'Aventura', 'Fantasia', 'Romance', 'Mistério', 'Sci-Fi', 'Horror', 'Comédia', 'Drama'];

  // Carregar obras do usuário
  useEffect(() => {
    const loadUserWorks = async () => {
      try {
        const works = await fetchWorks(user.id);
        setUserWorks(works.filter((work: Work) => work.artist.id === user.id && work.type === 'serial'));
      } catch (error) {
        console.error('Falha ao carregar obras do usuário:', error);
        setUserWorks([]);
      }
    };

    loadUserWorks();
  }, [user.id]);

  const handleAddTag = () => {
    if (tagInput.trim() && !tags.includes(tagInput.trim())) {
      setTags([...tags, tagInput.trim()]);
      setTagInput('');
    }
  };

  const maxUploadSize = 8 * 1024 * 1024; // 8MB per file

  const handleCoverUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && file.type.startsWith('image/')) {
      if (file.size > maxUploadSize) {
        alert('A imagem de capa é muito grande. Máximo 8MB.');
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        setCoverPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleImagesUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    files.forEach(file => {
      if (file.size > maxUploadSize) {
        alert('Uma das imagens é muito grande. Máximo 8MB cada.');
        return;
      }
      if (file.type.startsWith('image/') || file.type === 'application/pdf') {
        const reader = new FileReader();
        reader.onloadend = () => {
          setImagesPreview(prev => [...prev, reader.result as string]);
        };
        reader.readAsDataURL(file);
      }
    });
  };

  const handleMediaUpload = (e: React.ChangeEvent<HTMLInputElement>, type: 'image' | 'video') => {
    const files = Array.from(e.target.files || []);
    setPostMediaType(type);
    files.forEach(file => {
      if (file.size > maxUploadSize) {
        alert('A mídia é muito grande. Máximo 8MB cada.');
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        setPostMedia(prev => [...prev, reader.result as string]);
      };
      reader.readAsDataURL(file);
    });
  };

  const handlePublishNewWork = async () => {
    if (!title || !coverPreview || imagesPreview.length === 0) {
      alert('Preencha todos os campos obrigatórios!');
      return;
    }

    const chapter1Title = chapterTitle.trim() || 'Capítulo 1';

    const newChapter: Chapter = {
      id: Date.now().toString(),
      chapterNumber: 1,
      title: chapter1Title,
      pages: imagesPreview,
      publishedAt: new Date().toISOString()
    };

    const workData: Partial<Work> = {
      title,
      cover: coverPreview,
      description,
      category,
      tags,
      type: 'serial',
      chapters: [newChapter],
      pages: imagesPreview.length,
      isDraft: visibility === 'Rascunho',
      createdAt: new Date().toISOString()
    };

    try {
      await onPublish(workData, 'work');
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Falha ao publicar a obra.');
    }
  };

  const handlePublishChapter = async () => {
    if (!selectedWork || !chapterTitle || imagesPreview.length === 0) {
      alert('Preencha todos os campos!');
      return;
    }

    const newChapter: Chapter = {
      id: Date.now().toString(),
      chapterNumber: chapterNumber,
      title: chapterTitle,
      pages: imagesPreview,
      publishedAt: new Date().toISOString()
    };

    const updatedPages = Number(selectedWork.pages ?? 0) + imagesPreview.length;

    try {
      await updateWork(selectedWork.id, {
        chapters: [newChapter],
        pages: updatedPages,
        updatedAt: new Date().toISOString()
      });

      toast.success('Capítulo publicado com sucesso!');
      onBack();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Falha ao publicar capítulo.');
    }
  };

  const handlePublishPost = async () => {
    if (!postContent) {
      alert('Escreva algo para postar!');
      return;
    }

    const postData: Partial<Post> = {
      content: postContent,
      media: postMedia.length > 0 ? postMedia : undefined,
      mediaType: postMediaType || undefined,
      isDraft: visibility === 'Rascunho',
      createdAt: new Date().toISOString()
    };

    try {
      await onPublish(postData, 'post');
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Falha ao publicar a postagem.');
    }
  };

  const handleEventImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && file.type.startsWith('image/')) {
      if (file.size > maxUploadSize) {
        alert('A imagem do evento é muito grande. Máximo 8MB.');
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        setEventImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handlePublishEvent = async () => {
    if (!eventTitle || !eventDate || !eventLocation) {
      toast.error('Preencha todos os campos obrigatórios!');
      return;
    }

    try {
      setEventGeocoding(true);
      
      // Tentar geocodificar o endereço
      let lat = eventLatitude;
      let lng = eventLongitude;
      
      if (!lat || !lng) {
        const geocodeResult = await geocodifyAddress(eventLocation);
        
        if (geocodeResult.success) {
          lat = geocodeResult.latitude;
          lng = geocodeResult.longitude;
          toast.success('📍 Localização obtida');
        } else {
          // Tentar bairro como fallback
          const coords = getNeighborhoodCoordinates(eventLocation);
          if (coords) {
            lat = coords[0];
            lng = coords[1];
            toast.success('📍 Localização (aproximada)');
          } else {
            toast.warning('⚠️ Endereço não encontrado. Publicando sem localização.');
          }
        }
      }

      await createEvent({
        title: eventTitle,
        date: eventDate,
        location: eventLocation,
        latitude: lat,
        longitude: lng,
        image: eventImage || 'https://images.unsplash.com/photo-1540575467063-178a50c2df87'
      });

      toast.success('Evento publicado com sucesso! 🎉');

      setEventTitle('');
      setEventDate('');
      setEventLocation('');
      setEventImage('');
      setEventLatitude(null);
      setEventLongitude(null);
      setMode('select');
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Falha ao publicar evento.');
    } finally {
      setEventGeocoding(false);
    }
  };

  const handlePublishOpportunity = async () => {
    if (!opportunityTitle || !opportunityCompany || !opportunityDeadline || !opportunityLocation) {
      toast.error('Preencha todos os campos obrigatórios!');
      return;
    }

    try {
      setOpportunityGeocoding(true);
      
      // Tentar geocodificar o endereço
      let lat = opportunityLatitude;
      let lng = opportunityLongitude;
      
      if (!lat || !lng) {
        const geocodeResult = await geocodifyAddress(opportunityLocation);
        
        if (geocodeResult.success) {
          lat = geocodeResult.latitude;
          lng = geocodeResult.longitude;
          toast.success('📍 Localização obtida');
        } else {
          // Tentar bairro como fallback
          const coords = getNeighborhoodCoordinates(opportunityLocation);
          if (coords) {
            lat = coords[0];
            lng = coords[1];
            toast.success('📍 Localização (aproximada)');
          } else {
            toast.warning('⚠️ Endereço não encontrado. Publicando sem localização.');
          }
        }
      }

      await createOpportunity({
        title: opportunityTitle,
        type: opportunityType,
        company: opportunityCompany,
        location: opportunityLocation,
        latitude: lat,
        longitude: lng,
        deadline: opportunityDeadline,
        description: opportunityDescription,
        salary: opportunityType === 'Vaga' ? opportunitySalary : undefined,
        hours: opportunityType === 'Vaga' ? opportunityHours : undefined,
        institution: (opportunityType === 'Edital' || opportunityType === 'Concurso') ? opportunityInstitution : undefined
      });

      toast.success('Oportunidade publicada com sucesso! 💼');

      setOpportunityTitle('');
      setOpportunityCompany('');
      setOpportunityDeadline('');
      setOpportunityDescription('');
      setOpportunitySalary('');
      setOpportunityLocation('');
      setOpportunityLatitude(null);
      setOpportunityLongitude(null);
      setOpportunityHours('');
      setOpportunityInstitution('');
      setMode('select');
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Falha ao publicar oportunidade.');
    }
  };

  // Tela de seleção
  if (mode === 'select') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-[#FFF8E7] via-[#FBBF24]/10 to-[#DB2777]/10 pb-20">
        {/* Header */}
        <div className="bg-white border-b-4 border-[#FBBF24] p-0 h-20 sticky top-0 z-40 shadow-xl">
          <div className="max-w-lg mx-auto flex items-center gap-3 h-full px-4">
            <button onClick={onBack} className="text-[#1E3A8A]">
              <ArrowLeft size={24} />
            </button>
            <img src={symbolLogo} alt="AxéLab" className="h-14" />
            <h1 className="flex-1 text-xl font-black text-[#1E3A8A]">
              Publicar
            </h1>
          </div>
        </div>

        <div className="max-w-lg mx-auto p-4 space-y-4">
          <h2 className="text-2xl font-black text-[#1E3A8A] text-center mb-6">
            O que você quer publicar? 🎨
          </h2>

          {/* Nova Obra Serializada */}
          <button
            onClick={() => setMode('newWork')}
            className="w-full bg-white border-4 border-black rounded-2xl p-6 hover:scale-105 transition-all shadow-lg text-left"
            style={{ boxShadow: '6px 6px 0px #FBBF24' }}
          >
            <div className="flex items-start gap-4">
              <div className="w-16 h-16 bg-[#FBBF24] rounded-xl flex items-center justify-center border-3 border-black">
                <BookOpen size={32} className="text-[#1E3A8A]" />
              </div>
              <div className="flex-1">
                <h3 className="text-xl font-black text-[#1E3A8A] mb-2">
                  📚 Nova Obra Serializada
                </h3>
                <p className="text-sm text-gray-600 font-semibold">
                  Crie uma nova obra com o primeiro capítulo. Perfeito para mangás, quadrinhos e histórias em capítulos.
                </p>
              </div>
            </div>
          </button>

          {/* Novo Capítulo */}
          {userWorks.length > 0 && (
            <button
              onClick={() => setMode('newChapter')}
              className="w-full bg-white border-4 border-black rounded-2xl p-6 hover:scale-105 transition-all shadow-lg text-left"
              style={{ boxShadow: '6px 6px 0px #DB2777' }}
            >
              <div className="flex items-start gap-4">
                <div className="w-16 h-16 bg-[#DB2777] rounded-xl flex items-center justify-center border-3 border-black">
                  <FileText size={32} className="text-white" />
                </div>
                <div className="flex-1">
                  <h3 className="text-xl font-black text-[#1E3A8A] mb-2">
                    ➕ Adicionar Capítulo
                  </h3>
                  <p className="text-sm text-gray-600 font-semibold">
                    Continue uma das suas obras existentes com um novo capítulo.
                  </p>
                </div>
              </div>
            </button>
          )}

          {/* Postagem Comum */}
          <button
            onClick={() => setMode('commonPost')}
            className="w-full bg-white border-4 border-black rounded-2xl p-6 hover:scale-105 transition-all shadow-lg text-left"
            style={{ boxShadow: '6px 6px 0px #1E3A8A' }}
          >
            <div className="flex items-start gap-4">
              <div className="w-16 h-16 bg-[#1E3A8A] rounded-xl flex items-center justify-center border-3 border-black">
                <ImageIcon size={32} className="text-white" />
              </div>
              <div className="flex-1">
                <h3 className="text-xl font-black text-[#1E3A8A] mb-2">
                  ✨ Postagem Comum
                </h3>
                <p className="text-sm text-gray-600 font-semibold">
                  Compartilhe uma ilustração, arte, foto ou vídeo com seus seguidores.
                </p>
              </div>
            </div>
          </button>

          {/* Evento */}
          <button
            onClick={() => setMode('event')}
            className="w-full bg-white border-4 border-black rounded-2xl p-6 hover:scale-105 transition-all shadow-lg text-left"
            style={{ boxShadow: '6px 6px 0px #DB2777' }}
          >
            <div className="flex items-start gap-4">
              <div className="w-16 h-16 bg-[#DB2777] rounded-xl flex items-center justify-center border-3 border-black">
                <Calendar size={32} className="text-white" />
              </div>
              <div className="flex-1">
                <h3 className="text-xl font-black text-[#1E3A8A] mb-2">
                  🎉 Evento
                </h3>
                <p className="text-sm text-gray-600 font-semibold">
                  Divulgue workshops, encontros, feiras e outros eventos para artistas.
                </p>
              </div>
            </div>
          </button>

          {/* Oportunidade */}
          <button
            onClick={() => setMode('opportunity')}
            className="w-full bg-white border-4 border-black rounded-2xl p-6 hover:scale-105 transition-all shadow-lg text-left"
            style={{ boxShadow: '6px 6px 0px #FBBF24' }}
          >
            <div className="flex items-start gap-4">
              <div className="w-16 h-16 bg-[#FBBF24] rounded-xl flex items-center justify-center border-3 border-black">
                <Briefcase size={32} className="text-[#1E3A8A]" />
              </div>
              <div className="flex-1">
                <h3 className="text-xl font-black text-[#1E3A8A] mb-2">
                  💼 Oportunidade
                </h3>
                <p className="text-sm text-gray-600 font-semibold">
                  Publique vagas de emprego, editais ou concursos para artistas.
                </p>
              </div>
            </div>
          </button>
        </div>

        <BottomNav currentScreen="publish" onNavigate={onNavigate} />
      </div>
    );
  }

  // Tela de postagem comum
  if (mode === 'commonPost') {
    return (
      <div className="min-h-screen bg-[#FFF8E7] pb-20">
        {/* Header */}
        <div className="bg-white border-b-4 border-[#1E3A8A] p-4 sticky top-0 z-40 shadow-xl">
          <div className="max-w-lg mx-auto flex items-center gap-3">
            <button onClick={() => setMode('select')} className="text-[#1E3A8A]">
              <ArrowLeft size={24} />
            </button>
            <h1 className="flex-1 text-xl font-black text-[#1E3A8A]">
              Nova Postagem
            </h1>
            <button
              onClick={handlePublishPost}
              className="bg-[#1E3A8A] text-white px-4 py-2 rounded-xl font-bold border-2 border-black"
            >
              Publicar
            </button>
          </div>
        </div>

        <div className="max-w-lg mx-auto p-4 space-y-4">
          {/* Textarea */}
          <div className="bg-white rounded-2xl p-4 border-3 border-black shadow-md">
            <textarea
              value={postContent}
              onChange={(e) => setPostContent(e.target.value)}
              placeholder="O que você está criando hoje? ✨"
              className="w-full min-h-[150px] resize-none border-none outline-none font-semibold text-gray-800"
            />
          </div>

          {/* Media Preview */}
          {postMedia.length > 0 && (
            <div className="grid grid-cols-2 gap-3">
              {postMedia.map((media, index) => (
                <div key={index} className="relative rounded-xl overflow-hidden border-3 border-black">
                  {postMediaType === 'image' ? (
                    <img src={media} alt="Preview" className="w-full h-40 object-cover" />
                  ) : (
                    <video src={media} className="w-full h-40 object-cover" controls />
                  )}
                  <button
                    onClick={() => setPostMedia(prev => prev.filter((_, i) => i !== index))}
                    className="absolute top-2 right-2 bg-red-500 text-white p-1 rounded-full"
                  >
                    <X size={16} />
                  </button>
                </div>
              ))}
            </div>
          )}

          {/* Botões de mídia */}
          <div className="flex gap-3">
            <label className="flex-1 bg-white border-3 border-black rounded-xl p-4 cursor-pointer hover:scale-105 transition-all text-center font-bold">
              <ImageIcon className="mx-auto mb-2" size={24} />
              Foto
              <input type="file" accept="image/*" multiple onChange={(e) => handleMediaUpload(e, 'image')} className="hidden" />
            </label>
            <label className="flex-1 bg-white border-3 border-black rounded-xl p-4 cursor-pointer hover:scale-105 transition-all text-center font-bold">
              <Video className="mx-auto mb-2" size={24} />
              Vídeo
              <input type="file" accept="video/*" onChange={(e) => handleMediaUpload(e, 'video')} className="hidden" />
            </label>
          </div>

          {/* Visibilidade */}
          <div className="bg-white rounded-2xl p-4 border-3 border-black">
            <label className="font-bold text-gray-800 mb-2 block">Visibilidade:</label>
            <div className="flex gap-3">
              <button
                onClick={() => setVisibility('Público')}
                className={`flex-1 py-2 rounded-xl font-bold border-2 ${
                  visibility === 'Público'
                    ? 'bg-[#FBBF24] border-black'
                    : 'bg-gray-100 border-gray-300'
                }`}
              >
                🌍 Público
              </button>
              <button
                onClick={() => setVisibility('Rascunho')}
                className={`flex-1 py-2 rounded-xl font-bold border-2 ${
                  visibility === 'Rascunho'
                    ? 'bg-[#FBBF24] border-black'
                    : 'bg-gray-100 border-gray-300'
                }`}
              >
                ✏️ Rascunho
              </button>
            </div>
          </div>
        </div>

        <BottomNav currentScreen="publish" onNavigate={onNavigate} />
      </div>
    );
  }

  // Tela de nova obra serializada
  if (mode === 'newWork') {
    return (
      <div className="min-h-screen bg-[#FFF8E7] pb-20">
        {/* Header */}
        <div className="bg-white border-b-4 border-[#FBBF24] p-4 sticky top-0 z-40 shadow-xl">
          <div className="max-w-lg mx-auto flex items-center gap-3">
            <button onClick={() => setMode('select')} className="text-[#1E3A8A]">
              <ArrowLeft size={24} />
            </button>
            <h1 className="flex-1 text-xl font-black text-[#1E3A8A]">
              📚 Nova Obra Serializada
            </h1>
            <button
              onClick={handlePublishNewWork}
              className="bg-[#FBBF24] text-[#1E3A8A] px-4 py-2 rounded-xl font-bold border-3 border-black hover:scale-105 transition-all"
            >
              Publicar
            </button>
          </div>
        </div>

        <div className="max-w-lg mx-auto p-4 space-y-4">
          {/* Capa da Obra */}
          <div className="bg-white rounded-2xl p-4 border-4 border-black shadow-lg" style={{ boxShadow: '6px 6px 0px #FBBF24' }}>
            <label className="block text-sm font-bold text-gray-800 mb-2">
              🎨 Capa da Obra *
            </label>
            <div className="relative">
              {coverPreview ? (
                <div className="relative rounded-xl overflow-hidden border-3 border-black">
                  <img src={coverPreview} alt="Capa" className="w-full h-48 sm:h-64 object-cover" />
                  <button
                    onClick={() => setCoverPreview('')}
                    className="absolute top-2 right-2 bg-red-500 text-white p-2 rounded-full hover:scale-110 transition-all border-2 border-black"
                  >
                    <X size={20} />
                  </button>
                </div>
              ) : (
                <label className="flex flex-col items-center justify-center h-48 sm:h-64 border-3 border-dashed border-[#FBBF24] rounded-xl cursor-pointer hover:bg-[#FBBF24]/10 transition-all">
                  <Upload size={48} className="text-[#FBBF24] mb-2" />
                  <span className="text-sm font-bold text-gray-600">Clique para fazer upload da capa</span>
                  <input type="file" accept="image/*" onChange={handleCoverUpload} className="hidden" />
                </label>
              )}
            </div>
          </div>

          {/* Título */}
          <div className="bg-white rounded-2xl p-4 border-4 border-black shadow-lg" style={{ boxShadow: '6px 6px 0px #DB2777' }}>
            <label className="block text-sm font-bold text-gray-800 mb-2">
              📖 Título da Obra *
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Ex: Orixás do Pelourinho"
              className="w-full px-4 py-3 border-2 border-gray-300 rounded-xl font-semibold outline-none focus:border-[#FBBF24] transition-all"
            />
          </div>

          {/* Descrição */}
          <div className="bg-white rounded-2xl p-4 border-4 border-black shadow-lg" style={{ boxShadow: '6px 6px 0px #1E3A8A' }}>
            <label className="block text-sm font-bold text-gray-800 mb-2">
              ✍️ Sinopse
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Conte um pouco sobre sua história..."
              className="w-full px-4 py-3 border-2 border-gray-300 rounded-xl font-semibold outline-none focus:border-[#FBBF24] transition-all min-h-[100px] resize-none"
            />
          </div>

          {/* Categoria */}
          <div className="bg-white rounded-2xl p-4 border-4 border-black shadow-lg" style={{ boxShadow: '6px 6px 0px #FBBF24' }}>
            <label className="block text-sm font-bold text-gray-800 mb-2">
              🎭 Categoria *
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {categories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setCategory(cat)}
                  className={`py-3 rounded-xl font-bold border-3 transition-all ${
                    category === cat
                      ? 'bg-[#FBBF24] border-black text-[#1E3A8A] scale-105'
                      : 'bg-gray-100 border-gray-300 text-gray-600'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {/* Tags/Gêneros */}
          <div className="bg-white rounded-2xl p-4 border-4 border-black shadow-lg" style={{ boxShadow: '6px 6px 0px #DB2777' }}>
            <label className="block text-sm font-bold text-gray-800 mb-2">
              🏷️ Gêneros
            </label>
            <div className="flex flex-wrap gap-2">
              {genres.map((genre) => (
                <button
                  key={genre}
                  onClick={() => {
                    if (tags.includes(genre)) {
                      setTags(tags.filter(t => t !== genre));
                    } else {
                      setTags([...tags, genre]);
                    }
                  }}
                  className={`px-4 py-2 rounded-full text-sm font-bold border-2 transition-all ${
                    tags.includes(genre)
                      ? 'bg-[#DB2777] text-white border-black'
                      : 'bg-gray-100 text-gray-600 border-gray-300'
                  }`}
                >
                  {genre}
                </button>
              ))}
            </div>
          </div>

          {/* Título do Capítulo 1 */}
          <div className="bg-white rounded-2xl p-4 border-4 border-black shadow-lg" style={{ boxShadow: '6px 6px 0px #FBBF24' }}>
            <label className="block text-sm font-bold text-gray-800 mb-2">
              📖 Título do Capítulo 1
            </label>
            <input
              type="text"
              value={chapterTitle}
              onChange={(e) => setChapterTitle(e.target.value)}
              placeholder="Ex: Capítulo 1: O Início"
              className="w-full px-4 py-3 border-2 border-gray-300 rounded-xl font-semibold outline-none focus:border-[#FBBF24] transition-all"
            />
            <p className="text-xs text-gray-500 mt-2 font-semibold">
              Deixe em branco para usar "Capítulo 1" como padrão
            </p>
          </div>

          {/* Páginas do Capítulo 1 */}
          <div className="bg-white rounded-2xl p-4 border-4 border-black shadow-lg" style={{ boxShadow: '6px 6px 0px #1E3A8A' }}>
            <label className="block text-sm font-bold text-gray-800 mb-2">
              📄 Páginas do Capítulo 1 *
            </label>
            <p className="text-xs text-gray-600 mb-3 font-semibold">
              Faça upload de todas as páginas do primeiro capítulo (imagens ou PDF)
            </p>
            
            {imagesPreview.length > 0 && (
              <div className="grid grid-cols-3 gap-2 mb-3">
                {imagesPreview.map((img, index) => (
                  <div key={index} className="relative rounded-lg overflow-hidden border-2 border-black">
                    <img src={img} alt={`Página ${index + 1}`} className="w-full h-24 object-cover" />
                    <button
                      onClick={() => setImagesPreview(prev => prev.filter((_, i) => i !== index))}
                      className="absolute top-1 right-1 bg-red-500 text-white p-1 rounded-full"
                    >
                      <X size={14} />
                    </button>
                    <div className="absolute bottom-0 left-0 right-0 bg-black/70 text-white text-xs text-center py-1 font-bold">
                      Pág. {index + 1}
                    </div>
                  </div>
                ))}
              </div>
            )}

            <label className="flex items-center justify-center gap-2 border-3 border-dashed border-[#1E3A8A] rounded-xl py-4 cursor-pointer hover:bg-[#1E3A8A]/10 transition-all">
              <Upload size={20} className="text-[#1E3A8A]" />
              <span className="font-bold text-[#1E3A8A]">
                {imagesPreview.length > 0 ? 'Adicionar mais páginas' : 'Upload das páginas'}
              </span>
              <input type="file" accept="image/*,.pdf" multiple onChange={handleImagesUpload} className="hidden" />
            </label>
            {imagesPreview.length > 0 && (
              <p className="text-sm text-center mt-2 font-bold text-[#1E3A8A]">
                {imagesPreview.length} página{imagesPreview.length !== 1 ? 's' : ''} adicionada{imagesPreview.length !== 1 ? 's' : ''}
              </p>
            )}
          </div>

          {/* Visibilidade */}
          <div className="bg-white rounded-2xl p-4 border-4 border-black shadow-lg" style={{ boxShadow: '6px 6px 0px #FBBF24' }}>
            <label className="block text-sm font-bold text-gray-800 mb-2">
              👁️ Visibilidade
            </label>
            <div className="flex gap-3">
              <button
                onClick={() => setVisibility('Público')}
                className={`flex-1 py-3 rounded-xl font-bold border-3 transition-all ${
                  visibility === 'Público'
                    ? 'bg-[#FBBF24] border-black text-[#1E3A8A]'
                    : 'bg-gray-100 border-gray-300 text-gray-600'
                }`}
              >
                🌍 Público
              </button>
              <button
                onClick={() => setVisibility('Rascunho')}
                className={`flex-1 py-3 rounded-xl font-bold border-3 transition-all ${
                  visibility === 'Rascunho'
                    ? 'bg-[#FBBF24] border-black text-[#1E3A8A]'
                    : 'bg-gray-100 border-gray-300 text-gray-600'
                }`}
              >
                ✏️ Rascunho
              </button>
            </div>
          </div>
        </div>

        <BottomNav currentScreen="publish" onNavigate={onNavigate} />
      </div>
    );
  }

  // Tela de novo capítulo
  if (mode === 'newChapter') {
    return (
      <div className="min-h-screen bg-[#FFF8E7] pb-20">
        {/* Header */}
        <div className="bg-white border-b-4 border-[#DB2777] p-4 sticky top-0 z-40 shadow-xl">
          <div className="max-w-lg mx-auto flex items-center gap-3">
            <button onClick={() => setMode('select')} className="text-[#1E3A8A]">
              <ArrowLeft size={24} />
            </button>
            <h1 className="flex-1 text-xl font-black text-[#1E3A8A]">
              ➕ Novo Capítulo
            </h1>
            {selectedWork && (
              <button
                onClick={handlePublishChapter}
                className="bg-[#DB2777] text-white px-4 py-2 rounded-xl font-bold border-3 border-black hover:scale-105 transition-all"
              >
                Publicar
              </button>
            )}
          </div>
        </div>

        <div className="max-w-lg mx-auto p-4 space-y-4">
          {!selectedWork ? (
            <>
              <h2 className="text-2xl font-black text-[#1E3A8A] text-center mb-4">
                Selecione a obra 📚
              </h2>
              
              {userWorks.map((work) => (
                <button
                  key={work.id}
                  onClick={() => {
                    setSelectedWork(work);
                    setChapterNumber((work.chapters?.length || 0) + 1);
                  }}
                  className="w-full bg-white rounded-2xl p-4 border-4 border-black hover:scale-105 transition-all text-left shadow-lg"
                  style={{ boxShadow: '6px 6px 0px #FBBF24' }}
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
                        {work.category}
                      </p>
                      <div className="flex items-center gap-2 text-xs text-gray-500 font-bold">
                        <span>📖 {work.chapters?.length || 0} capítulos</span>
                        <span>•</span>
                        <span>📄 {work.pages} páginas</span>
                      </div>
                    </div>
                  </div>
                </button>
              ))}
            </>
          ) : (
            <>
              {/* Obra Selecionada */}
              <div className="bg-white rounded-2xl p-4 border-4 border-black shadow-lg" style={{ boxShadow: '6px 6px 0px #FBBF24' }}>
                <div className="flex items-center gap-3 mb-3">
                  <img
                    src={selectedWork.cover}
                    alt={selectedWork.title}
                    className="w-16 h-20 object-cover rounded-lg border-2 border-black"
                  />
                  <div className="flex-1">
                    <h3 className="font-black text-[#1E3A8A]">
                      {selectedWork.title}
                    </h3>
                    <p className="text-sm text-gray-600 font-semibold">
                      {selectedWork.chapters?.length || 0} capítulos publicados
                    </p>
                  </div>
                  <button
                    onClick={() => setSelectedWork(null)}
                    className="text-gray-500 hover:text-red-500 font-bold"
                  >
                    Trocar
                  </button>
                </div>
              </div>

              {/* Número do Capítulo */}
              <div className="bg-white rounded-2xl p-4 border-4 border-black shadow-lg" style={{ boxShadow: '6px 6px 0px #DB2777' }}>
                <label className="block text-sm font-bold text-gray-800 mb-2">
                  🔢 Número do Capítulo
                </label>
                <input
                  type="number"
                  value={chapterNumber}
                  onChange={(e) => setChapterNumber(parseInt(e.target.value) || 1)}
                  min="1"
                  className="w-full px-4 py-3 border-2 border-gray-300 rounded-xl font-semibold outline-none focus:border-[#DB2777] transition-all"
                />
              </div>

              {/* Título do Capítulo */}
              <div className="bg-white rounded-2xl p-4 border-4 border-black shadow-lg" style={{ boxShadow: '6px 6px 0px #1E3A8A' }}>
                <label className="block text-sm font-bold text-gray-800 mb-2">
                  📖 Título do Capítulo *
                </label>
                <input
                  type="text"
                  value={chapterTitle}
                  onChange={(e) => setChapterTitle(e.target.value)}
                  placeholder={`Ex: Capítulo ${chapterNumber}: O Início`}
                  className="w-full px-4 py-3 border-2 border-gray-300 rounded-xl font-semibold outline-none focus:border-[#1E3A8A] transition-all"
                />
              </div>

              {/* Páginas */}
              <div className="bg-white rounded-2xl p-4 border-4 border-black shadow-lg" style={{ boxShadow: '6px 6px 0px #FBBF24' }}>
                <label className="block text-sm font-bold text-gray-800 mb-2">
                  📄 Páginas do Capítulo *
                </label>
                
                {imagesPreview.length > 0 && (
                  <div className="grid grid-cols-3 gap-2 mb-3">
                    {imagesPreview.map((img, index) => (
                      <div key={index} className="relative rounded-lg overflow-hidden border-2 border-black">
                        <img src={img} alt={`Página ${index + 1}`} className="w-full h-24 object-cover" />
                        <button
                          onClick={() => setImagesPreview(prev => prev.filter((_, i) => i !== index))}
                          className="absolute top-1 right-1 bg-red-500 text-white p-1 rounded-full"
                        >
                          <X size={14} />
                        </button>
                        <div className="absolute bottom-0 left-0 right-0 bg-black/70 text-white text-xs text-center py-1 font-bold">
                          Pág. {index + 1}
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                <label className="flex items-center justify-center gap-2 border-3 border-dashed border-[#1E3A8A] rounded-xl py-4 cursor-pointer hover:bg-[#1E3A8A]/10 transition-all">
                  <Upload size={20} className="text-[#1E3A8A]" />
                  <span className="font-bold text-[#1E3A8A]">
                    {imagesPreview.length > 0 ? 'Adicionar mais páginas' : 'Upload das páginas'}
                  </span>
                  <input type="file" accept="image/*,.pdf" multiple onChange={handleImagesUpload} className="hidden" />
                </label>
                {imagesPreview.length > 0 && (
                  <p className="text-sm text-center mt-2 font-bold text-[#1E3A8A]">
                    {imagesPreview.length} página{imagesPreview.length !== 1 ? 's' : ''} adicionada{imagesPreview.length !== 1 ? 's' : ''}
                  </p>
                )}
              </div>
            </>
          )}
        </div>

        <BottomNav currentScreen="publish" onNavigate={onNavigate} />
      </div>
    );
  }

  // Tela de Evento
  if (mode === 'event') {
    return (
      <div className="min-h-screen bg-[#FFF8E7] pb-20">
        {/* Header */}
        <div className="bg-white border-b-4 border-[#DB2777] p-4 sticky top-0 z-40 shadow-xl">
          <div className="max-w-lg mx-auto flex items-center gap-3">
            <button onClick={() => setMode('select')} className="text-[#1E3A8A]">
              <ArrowLeft size={24} />
            </button>
            <h1 className="flex-1 text-xl font-black text-[#1E3A8A]">
              🎉 Novo Evento
            </h1>
            <button
              onClick={handlePublishEvent}
              className="bg-[#DB2777] text-white px-4 py-2 rounded-xl font-bold border-3 border-black hover:scale-105 transition-all"
            >
              Publicar
            </button>
          </div>
        </div>

        <div className="max-w-lg mx-auto p-4 space-y-4">
          {/* Imagem do Evento */}
          <div className="bg-white rounded-2xl p-4 border-4 border-black shadow-lg" style={{ boxShadow: '6px 6px 0px #DB2777' }}>
            <label className="block text-sm font-bold text-gray-800 mb-2">
              🖼️ Imagem do Evento
            </label>
            <div className="relative">
              {eventImage ? (
                <div className="relative rounded-xl overflow-hidden border-3 border-black">
                  <img src={eventImage} alt="Event" className="w-full h-48 object-cover" />
                  <button
                    onClick={() => setEventImage('')}
                    className="absolute top-2 right-2 bg-red-500 text-white p-2 rounded-full hover:scale-110 transition-all border-2 border-black"
                  >
                    <X size={20} />
                  </button>
                </div>
              ) : (
                <label className="flex flex-col items-center justify-center h-48 border-3 border-dashed border-[#DB2777] rounded-xl cursor-pointer hover:bg-[#DB2777]/10 transition-all">
                  <Upload size={48} className="text-[#DB2777] mb-2" />
                  <span className="text-sm font-bold text-gray-600">Upload da imagem</span>
                  <input type="file" accept="image/*" onChange={handleEventImageUpload} className="hidden" />
                </label>
              )}
            </div>
          </div>

          {/* Título */}
          <div className="bg-white rounded-2xl p-4 border-4 border-black shadow-lg" style={{ boxShadow: '6px 6px 0px #FBBF24' }}>
            <label className="block text-sm font-bold text-gray-800 mb-2">
              📝 Título do Evento *
            </label>
            <input
              type="text"
              value={eventTitle}
              onChange={(e) => setEventTitle(e.target.value)}
              placeholder="Ex: Workshop de Mangá"
              className="w-full px-4 py-3 border-2 border-gray-300 rounded-xl font-semibold outline-none focus:border-[#FBBF24] transition-all"
            />
          </div>

          {/* Data */}
          <div className="bg-white rounded-2xl p-4 border-4 border-black shadow-lg" style={{ boxShadow: '6px 6px 0px #1E3A8A' }}>
            <label className="block text-sm font-bold text-gray-800 mb-2">
              📅 Data do Evento *
            </label>
            <input
              type="date"
              value={eventDate}
              onChange={(e) => setEventDate(e.target.value)}
              className="w-full px-4 py-3 border-2 border-gray-300 rounded-xl font-semibold outline-none focus:border-[#1E3A8A] transition-all"
            />
          </div>

          {/* Local */}
          <div className="bg-white rounded-2xl p-4 border-4 border-black shadow-lg" style={{ boxShadow: '6px 6px 0px #DB2777' }}>
            <label className="block text-sm font-bold text-gray-800 mb-2">
              📍 Local do Evento *
            </label>
            <input
              type="text"
              value={eventLocation}
              onChange={(e) => setEventLocation(e.target.value)}
              placeholder="Ex: Centro Cultural da Barroquinha"
              className="w-full px-4 py-3 border-2 border-gray-300 rounded-xl font-semibold outline-none focus:border-[#DB2777] transition-all"
            />
            {/* Sugestões de bairros */}
            {eventLocation && Object.keys(SALVADOR_NEIGHBORHOODS).some(b => b.toLowerCase().includes(eventLocation.toLowerCase())) && (
              <div className="mt-2 p-2 bg-[#FFF8E7] border-2 border-[#DB2777] rounded-lg">
                <p className="text-xs font-semibold text-gray-600 mb-2">Sugestões:</p>
                <div className="flex flex-wrap gap-1">
                  {Object.keys(SALVADOR_NEIGHBORHOODS)
                    .filter(b => b.toLowerCase().includes(eventLocation.toLowerCase()))
                    .slice(0, 5)
                    .map(neighborhood => (
                      <button
                        key={neighborhood}
                        onClick={() => setEventLocation(neighborhood)}
                        className="text-xs px-2 py-1 bg-[#DB2777] text-white rounded-full border-1 border-black hover:scale-105 transition-all"
                      >
                        {neighborhood}
                      </button>
                    ))}
                </div>
              </div>
            )}
            {eventLatitude && eventLongitude && (
              <p className="mt-2 text-xs text-green-600 font-semibold">
                ✓ Localização: {eventLatitude.toFixed(4)}, {eventLongitude.toFixed(4)}
              </p>
            )}
          </div>
        </div>

        <BottomNav currentScreen="publish" onNavigate={onNavigate} />
      </div>
    );
  }

  // Tela de Oportunidade
  if (mode === 'opportunity') {
    return (
      <div className="min-h-screen bg-[#FFF8E7] pb-20">
        {/* Header */}
        <div className="bg-white border-b-4 border-[#FBBF24] p-4 sticky top-0 z-40 shadow-xl">
          <div className="max-w-lg mx-auto flex items-center gap-3">
            <button onClick={() => setMode('select')} className="text-[#1E3A8A]">
              <ArrowLeft size={24} />
            </button>
            <h1 className="flex-1 text-xl font-black text-[#1E3A8A]">
              💼 Nova Oportunidade
            </h1>
            <button
              onClick={handlePublishOpportunity}
              className="bg-[#FBBF24] text-[#1E3A8A] px-4 py-2 rounded-xl font-bold border-3 border-black hover:scale-105 transition-all"
            >
              Publicar
            </button>
          </div>
        </div>

        <div className="max-w-lg mx-auto p-4 space-y-4">
          {/* Tipo de Oportunidade */}
          <div className="bg-white rounded-2xl p-4 border-4 border-black shadow-lg" style={{ boxShadow: '6px 6px 0px #FBBF24' }}>
            <label className="block text-sm font-bold text-gray-800 mb-2">
              🎯 Tipo de Oportunidade *
            </label>
            <div className="grid grid-cols-3 gap-2">
              {(['Vaga', 'Edital', 'Concurso'] as OpportunityType[]).map((type) => (
                <button
                  key={type}
                  onClick={() => setOpportunityType(type)}
                  className={`py-3 rounded-xl font-bold border-3 transition-all ${
                    opportunityType === type
                      ? 'bg-[#FBBF24] border-black text-[#1E3A8A] scale-105'
                      : 'bg-gray-100 border-gray-300 text-gray-600'
                  }`}
                >
                  {type}
                </button>
              ))}
            </div>
          </div>

          {/* Título */}
          <div className="bg-white rounded-2xl p-4 border-4 border-black shadow-lg" style={{ boxShadow: '6px 6px 0px #DB2777' }}>
            <label className="block text-sm font-bold text-gray-800 mb-2">
              📝 Título *
            </label>
            <input
              type="text"
              value={opportunityTitle}
              onChange={(e) => setOpportunityTitle(e.target.value)}
              placeholder="Ex: Ilustrador para Projeto Cultural"
              className="w-full px-4 py-3 border-2 border-gray-300 rounded-xl font-semibold outline-none focus:border-[#DB2777] transition-all"
            />
          </div>

          {/* Empresa/Organização */}
          <div className="bg-white rounded-2xl p-4 border-4 border-black shadow-lg" style={{ boxShadow: '6px 6px 0px #1E3A8A' }}>
            <label className="block text-sm font-bold text-gray-800 mb-2">
              🏢 Empresa/Organização *
            </label>
            <input
              type="text"
              value={opportunityCompany}
              onChange={(e) => setOpportunityCompany(e.target.value)}
              placeholder="Ex: Fundação Cultural BA"
              className="w-full px-4 py-3 border-2 border-gray-300 rounded-xl font-semibold outline-none focus:border-[#1E3A8A] transition-all"
            />
          </div>

          {/* Descrição */}
          <div className="bg-white rounded-2xl p-4 border-4 border-black shadow-lg" style={{ boxShadow: '6px 6px 0px #FBBF24' }}>
            <label className="block text-sm font-bold text-gray-800 mb-2">
              ✍️ Descrição
            </label>
            <textarea
              value={opportunityDescription}
              onChange={(e) => setOpportunityDescription(e.target.value)}
              placeholder="Descreva a oportunidade..."
              className="w-full px-4 py-3 border-2 border-gray-300 rounded-xl font-semibold outline-none focus:border-[#FBBF24] transition-all min-h-[100px] resize-none"
            />
          </div>

          {/* Campos condicionais para Vaga */}
          {opportunityType === 'Vaga' && (
            <>
              <div className="bg-white rounded-2xl p-4 border-4 border-black shadow-lg" style={{ boxShadow: '6px 6px 0px #DB2777' }}>
                <label className="block text-sm font-bold text-gray-800 mb-2">
                  💰 Salário
                </label>
                <input
                  type="text"
                  value={opportunitySalary}
                  onChange={(e) => setOpportunitySalary(e.target.value)}
                  placeholder="Ex: R$ 3.500,00"
                  className="w-full px-4 py-3 border-2 border-gray-300 rounded-xl font-semibold outline-none focus:border-[#DB2777] transition-all"
                />
              </div>

              <div className="bg-white rounded-2xl p-4 border-4 border-black shadow-lg" style={{ boxShadow: '6px 6px 0px #1E3A8A' }}>
                <label className="block text-sm font-bold text-gray-800 mb-2">
                  ⏰ Carga Horária
                </label>
                <input
                  type="text"
                  value={opportunityHours}
                  onChange={(e) => setOpportunityHours(e.target.value)}
                  placeholder="Ex: 40h semanais"
                  className="w-full px-4 py-3 border-2 border-gray-300 rounded-xl font-semibold outline-none focus:border-[#1E3A8A] transition-all"
                />
              </div>
            </>
          )}

          {/* Campos condicionais para Edital/Concurso */}
          {(opportunityType === 'Edital' || opportunityType === 'Concurso') && (
            <div className="bg-white rounded-2xl p-4 border-4 border-black shadow-lg" style={{ boxShadow: '6px 6px 0px #DB2777' }}>
              <label className="block text-sm font-bold text-gray-800 mb-2">
                🏛️ Instituição
              </label>
              <input
                type="text"
                value={opportunityInstitution}
                onChange={(e) => setOpportunityInstitution(e.target.value)}
                placeholder="Ex: Secretaria de Cultura de Salvador"
                className="w-full px-4 py-3 border-2 border-gray-300 rounded-xl font-semibold outline-none focus:border-[#DB2777] transition-all"
              />
            </div>
          )}

          {/* Localização */}
          <div className="bg-white rounded-2xl p-4 border-4 border-black shadow-lg" style={{ boxShadow: '6px 6px 0px #DB2777' }}>
            <label className="block text-sm font-bold text-gray-800 mb-2">
              📍 Localização da Oportunidade *
            </label>
            <input
              type="text"
              value={opportunityLocation}
              onChange={(e) => setOpportunityLocation(e.target.value)}
              placeholder="Ex: Centro, Salvador ou Presencial/Online"
              className="w-full px-4 py-3 border-2 border-gray-300 rounded-xl font-semibold outline-none focus:border-[#DB2777] transition-all"
            />
            {/* Sugestões de bairros */}
            {opportunityLocation && Object.keys(SALVADOR_NEIGHBORHOODS).some(b => b.toLowerCase().includes(opportunityLocation.toLowerCase())) && (
              <div className="mt-2 p-2 bg-[#FFF8E7] border-2 border-[#DB2777] rounded-lg">
                <p className="text-xs font-semibold text-gray-600 mb-2">Sugestões:</p>
                <div className="flex flex-wrap gap-1">
                  {Object.keys(SALVADOR_NEIGHBORHOODS)
                    .filter(b => b.toLowerCase().includes(opportunityLocation.toLowerCase()))
                    .slice(0, 5)
                    .map(neighborhood => (
                      <button
                        key={neighborhood}
                        onClick={() => setOpportunityLocation(neighborhood)}
                        className="text-xs px-2 py-1 bg-[#DB2777] text-white rounded-full border-1 border-black hover:scale-105 transition-all"
                      >
                        {neighborhood}
                      </button>
                    ))}
                </div>
              </div>
            )}
            {opportunityLatitude && opportunityLongitude && (
              <p className="mt-2 text-xs text-green-600 font-semibold">
                ✓ Localização: {opportunityLatitude.toFixed(4)}, {opportunityLongitude.toFixed(4)}
              </p>
            )}
          </div>

          {/* Prazo */}
          <div className="bg-white rounded-2xl p-4 border-4 border-black shadow-lg" style={{ boxShadow: '6px 6px 0px #FBBF24' }}>
            <label className="block text-sm font-bold text-gray-800 mb-2">
              📅 Prazo *
            </label>
            <input
              type="date"
              value={opportunityDeadline}
              onChange={(e) => setOpportunityDeadline(e.target.value)}
              className="w-full px-4 py-3 border-2 border-gray-300 rounded-xl font-semibold outline-none focus:border-[#FBBF24] transition-all"
            />
          </div>
        </div>

        <BottomNav currentScreen="publish" onNavigate={onNavigate} />
      </div>
    );
  }

  return <div>Em desenvolvimento</div>;
}