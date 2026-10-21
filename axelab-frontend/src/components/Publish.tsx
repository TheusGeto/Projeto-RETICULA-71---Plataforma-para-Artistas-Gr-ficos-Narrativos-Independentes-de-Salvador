import { useState } from 'react';
import { User, Screen, Work } from '../App';
import { BottomNav } from './BottomNav';
import { ArrowLeft, Upload, Image as ImageIcon, Check, X, FileText, BookOpen } from 'lucide-react';

interface PublishProps {
  user: User;
  onNavigate: (screen: Screen) => void;
  onBack: () => void;
  onPublish: (workData: Partial<Work>) => void;
}

type PostType = 'serial' | 'post';
type CategoryType = 'Quadrinho' | 'Mangá' | 'Ilustração' | 'Personagem';

export function Publish({ user, onNavigate, onBack, onPublish }: PublishProps) {
  const [postType, setPostType] = useState<PostType>('post');
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<CategoryType>('Mangá');
  const [description, setDescription] = useState('');
  const [tags, setTags] = useState<string[]>([]);
  const [tagInput, setTagInput] = useState('');
  const [genre, setGenre] = useState<string[]>([]);
  const [visibility, setVisibility] = useState<'Público' | 'Rascunho'>('Público');
  
  // Upload de arquivos
  const [coverPreview, setCoverPreview] = useState<string>('');
  const [coverFile, setCoverFile] = useState<File | null>(null);
  const [imagesPreview, setImagesPreview] = useState<string[]>([]);
  const [imageFiles, setImageFiles] = useState<File[]>([]);
  
  // Para obras serializadas
  const [chapters, setChapters] = useState(1);
  
  const [showSuccess, setShowSuccess] = useState(false);

  const categories: CategoryType[] = ['Quadrinho', 'Mangá', 'Ilustração', 'Personagem'];
  const genres = ['Ação', 'Aventura', 'Fantasia', 'Romance', 'Mistério', 'Sci-Fi', 'Horror', 'Comédia', 'Drama', 'Slice of Life'];

  const toggleGenre = (g: string) => {
    if (genre.includes(g)) {
      setGenre(genre.filter(item => item !== g));
    } else {
      setGenre([...genre, g]);
    }
  };

  const handleAddTag = () => {
    if (tagInput.trim() && !tags.includes(tagInput.trim())) {
      setTags([...tags, tagInput.trim()]);
      setTagInput('');
    }
  };

  const handleRemoveTag = (tag: string) => {
    setTags(tags.filter(t => t !== tag));
  };

  const handleCoverUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.type.startsWith('image/')) {
        setCoverFile(file);
        const reader = new FileReader();
        reader.onloadend = () => {
          setCoverPreview(reader.result as string);
        };
        reader.readAsDataURL(file);
      } else {
        alert('Por favor, selecione apenas arquivos de imagem para a capa!');
      }
    }
  };

  const handleImagesUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    
    const validFiles = files.filter(file => {
      if (file.type.startsWith('image/') || file.type === 'application/pdf') {
        return true;
      }
      alert(`${file.name} não é um formato válido. Use imagens (PNG, JPG) ou PDF.`);
      return false;
    });

    if (validFiles.length > 0) {
      setImageFiles([...imageFiles, ...validFiles]);
      
      validFiles.forEach(file => {
        const reader = new FileReader();
        reader.onloadend = () => {
          setImagesPreview(prev => [...prev, reader.result as string]);
        };
        reader.readAsDataURL(file);
      });
    }
  };

  const handleRemoveImage = (index: number) => {
    setImagesPreview(imagesPreview.filter((_, i) => i !== index));
    setImageFiles(imageFiles.filter((_, i) => i !== index));
  };

  const handlePublish = () => {
    if (!title.trim()) {
      alert('Preencha o título da obra!');
      return;
    }

    if (postType === 'serial' && !coverPreview) {
      alert('Obras serializadas precisam de uma capa!');
      return;
    }

    if (postType === 'post' && imagesPreview.length === 0 && !coverPreview) {
      alert('Adicione pelo menos uma imagem!');
      return;
    }

    const workData: Partial<Work> = {
      title,
      cover: coverPreview || imagesPreview[0] || 'https://images.unsplash.com/photo-1588497859490-85d1c17db96d?w=400',
      category,
      tags: [...genre, ...tags],
      description,
      pages: postType === 'serial' ? chapters : imagesPreview.length,
      images: imagesPreview,
      type: postType,
      chapters: postType === 'serial'
        ? Array.from({ length: chapters }, (_, index) => ({
            id: String(index + 1),
            chapterNumber: index + 1,
            title: `Capítulo ${index + 1}`,
            pages: [],
            publishedAt: new Date().toISOString()
          }))
        : undefined
    }; 

    onPublish(workData);
    
    setShowSuccess(true);
    setTimeout(() => {
      setShowSuccess(false);
      onBack();
    }, 2000);
  };

  return (
    <div className="min-h-screen bg-[#FFF8E7] pb-20">
      {/* Header */}
      <div className="bg-white border-b-4 border-[#1E3A8A] p-2 sticky top-0 z-40 shadow-xl relative overflow-hidden">
        <div className="absolute inset-0 opacity-5">
          <svg className="w-full h-full" xmlns="http://www.w3.org/2000/svg">
            <pattern id="tools" x="0" y="0" width="50" height="50" patternUnits="userSpaceOnUse">
              <circle cx="10" cy="10" r="3" fill="#1E3A8A"/>
              <path d="M30,15 L40,5" stroke="#DB2777" strokeWidth="2"/>
              <rect x="20" y="30" width="10" height="10" fill="#FBBF24"/>
            </pattern>
            <rect width="100%" height="100%" fill="url(#tools)"/>
          </svg>
        </div>
        
        <div className="max-w-lg mx-auto flex items-center gap-3 relative z-10">
          <button 
            onClick={onBack} 
            className="text-[#1E3A8A] hover:text-[#DB2777] transition-colors p-2 rounded-full hover:bg-[#FBBF24]/20 border-2 border-transparent hover:border-[#1E3A8A]"
          >
            <ArrowLeft size={24} />
          </button>
          <div className="flex-1">
            <h1 className="text-lg text-[#1E3A8A] font-black">🎨 Publicar Conteúdo</h1>
          </div>
        </div>
      </div>

      <div className="max-w-lg mx-auto p-4">
        {/* Success Message */}
        {showSuccess && (
          <div className="fixed inset-0 flex items-center justify-center z-50 bg-black/60 backdrop-blur-sm">
            <div className="bg-white rounded-2xl p-8 text-center shadow-2xl max-w-sm mx-4 border-4 border-black relative" style={{
              boxShadow: '8px 8px 0px #FBBF24'
            }}>
              <div className="absolute -top-4 -left-4 text-4xl">🎉</div>
              <div className="absolute -top-4 -right-4 text-4xl">✨</div>
              
              <div className="w-20 h-20 bg-[#FBBF24] rounded-full border-4 border-black flex items-center justify-center mx-auto mb-4 shadow-lg">
                <Check size={40} className="text-[#1E3A8A]" strokeWidth={4} />
              </div>
              <h2 className="text-2xl text-gray-900 mb-2 font-black">
                {postType === 'serial' ? 'Obra Publicada!' : 'Post Publicado!'}
              </h2>
              <p className="text-gray-700 font-semibold">
                🚀 Seu conteúdo já está disponível para a comunidade
              </p>
            </div>
          </div>
        )}

        {/* Tipo de Publicação */}
        <div className="bg-white rounded-2xl p-5 shadow-md mb-4 border-4 border-black" style={{
          boxShadow: '4px 4px 0px #FBBF24'
        }}>
          <h3 className="text-[#1E3A8A] mb-3 font-black text-lg">📌 Tipo de Publicação</h3>
          
          <div className="grid grid-cols-2 gap-3">
            <button
              onClick={() => setPostType('serial')}
              className={`p-4 rounded-xl border-3 border-black font-bold transition-all ${
                postType === 'serial'
                  ? 'bg-[#FBBF24] text-[#1E3A8A] scale-105 shadow-md'
                  : 'bg-gray-50 text-gray-700 hover:bg-gray-100'
              }`}
              style={postType === 'serial' ? { boxShadow: '3px 3px 0px #1E3A8A' } : {}}
            >
              <BookOpen size={24} className="mx-auto mb-2" />
              <p className="text-sm">Obra Serializada</p>
              <p className="text-xs font-normal mt-1 opacity-70">Quadrinhos/Mangás em capítulos</p>
            </button>

            <button
              onClick={() => setPostType('post')}
              className={`p-4 rounded-xl border-3 border-black font-bold transition-all ${
                postType === 'post'
                  ? 'bg-[#DB2777] text-white scale-105 shadow-md'
                  : 'bg-gray-50 text-gray-700 hover:bg-gray-100'
              }`}
              style={postType === 'post' ? { boxShadow: '3px 3px 0px #1E3A8A' } : {}}
            >
              <ImageIcon size={24} className="mx-auto mb-2" />
              <p className="text-sm">Post Comum</p>
              <p className="text-xs font-normal mt-1 opacity-70">Ilustrações, personagens, WIPs</p>
            </button>
          </div>
        </div>

        {/* Upload de Capa (para obras serializadas) */}
        {postType === 'serial' && (
          <div className="bg-white rounded-2xl p-5 shadow-md mb-4 border-4 border-black" style={{
            boxShadow: '4px 4px 0px #DB2777'
          }}>
            <label className="block text-[#1E3A8A] mb-3 font-black text-lg flex items-center gap-2">
              <ImageIcon size={20} />
              Capa da Obra <span className="text-red-500">*</span>
            </label>

            {coverPreview ? (
              <div className="relative">
                <img
                  src={coverPreview}
                  alt="Capa"
                  className="w-full h-64 object-cover rounded-xl border-3 border-black shadow-md"
                />
                <button
                  onClick={() => {
                    setCoverPreview('');
                    setCoverFile(null);
                  }}
                  className="absolute top-2 right-2 bg-red-500 text-white p-2 rounded-full hover:bg-red-600 transition-colors border-2 border-black"
                >
                  <X size={18} />
                </button>
              </div>
            ) : (
              <label className="block cursor-pointer">
                <div className="border-3 border-dashed border-[#1E3A8A] rounded-xl p-8 text-center hover:bg-[#FBBF24]/10 transition-all bg-gray-50">
                  <Upload size={40} className="mx-auto mb-3 text-[#1E3A8A]" />
                  <p className="text-[#1E3A8A] font-bold mb-1">Clique para adicionar capa</p>
                  <p className="text-sm text-gray-600 font-semibold">PNG, JPG até 5MB</p>
                </div>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleCoverUpload}
                  className="hidden"
                />
              </label>
            )}
          </div>
        )}

        {/* Upload de Páginas/Imagens */}
        <div className="bg-white rounded-2xl p-5 shadow-md mb-4 border-4 border-black" style={{
          boxShadow: '4px 4px 0px #1E3A8A'
        }}>
          <label className="block text-[#1E3A8A] mb-3 font-black text-lg flex items-center gap-2">
            <FileText size={20} />
            {postType === 'serial' ? 'Páginas do Capítulo' : 'Imagens'} <span className="text-red-500">*</span>
          </label>

          {/* Preview das imagens */}
          {imagesPreview.length > 0 && (
            <div className="grid grid-cols-3 gap-2 mb-4">
              {imagesPreview.map((preview, index) => (
                <div key={index} className="relative group">
                  <img
                    src={preview}
                    alt={`Imagem ${index + 1}`}
                    className="w-full h-24 object-cover rounded-lg border-2 border-black"
                  />
                  <button
                    onClick={() => handleRemoveImage(index)}
                    className="absolute -top-2 -right-2 bg-red-500 text-white p-1 rounded-full hover:bg-red-600 transition-colors border-2 border-black opacity-0 group-hover:opacity-100"
                  >
                    <X size={14} />
                  </button>
                  <div className="absolute bottom-1 left-1 bg-black/70 text-white text-xs px-2 py-0.5 rounded font-bold">
                    {index + 1}
                  </div>
                </div>
              ))}
            </div>
          )}

          <label className="block cursor-pointer">
            <div className="border-3 border-dashed border-[#DB2777] rounded-xl p-6 text-center hover:bg-[#DB2777]/10 transition-all bg-gray-50">
              <Upload size={32} className="mx-auto mb-2 text-[#DB2777]" />
              <p className="text-[#DB2777] font-bold mb-1">
                {imagesPreview.length > 0 ? 'Adicionar mais' : 'Clique para adicionar'}
              </p>
              <p className="text-xs text-gray-600 font-semibold">
                PNG, JPG ou PDF • Múltiplos arquivos
              </p>
              {imagesPreview.length > 0 && (
                <p className="text-xs text-[#1E3A8A] font-bold mt-2">
                  {imagesPreview.length} {imagesPreview.length === 1 ? 'arquivo' : 'arquivos'} adicionado(s)
                </p>
              )}
            </div>
            <input
              type="file"
              accept="image/*,application/pdf"
              multiple
              onChange={handleImagesUpload}
              className="hidden"
            />
          </label>
        </div>

        {/* Informações da Obra */}
        <div className="bg-white rounded-2xl p-5 shadow-md mb-4 border-4 border-black" style={{
          boxShadow: '4px 4px 0px #FBBF24'
        }}>
          <h3 className="text-[#1E3A8A] mb-4 font-black text-lg">📝 Informações</h3>

          {/* Título */}
          <div className="mb-4">
            <label className="block text-gray-700 mb-2 font-bold text-sm">
              Título <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={postType === 'serial' ? 'Ex: Orixás do Pelourinho' : 'Ex: Estudo de Personagem'}
              className="w-full px-4 py-3 border-3 border-black rounded-xl focus:border-[#FBBF24] focus:outline-none focus:ring-4 focus:ring-[#FBBF24]/20 font-semibold"
            />
          </div>

          {/* Categoria */}
          <div className="mb-4">
            <label className="block text-gray-700 mb-2 font-bold text-sm">Categoria</label>
            <div className="grid grid-cols-2 gap-2">
              {categories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setCategory(cat)}
                  className={`px-4 py-2 rounded-lg font-bold transition-all text-sm border-2 ${
                    category === cat
                      ? 'bg-[#FBBF24] text-[#1E3A8A] border-black scale-105'
                      : 'bg-gray-50 text-gray-700 border-gray-300 hover:bg-gray-100'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {/* Capítulos (para serial) */}
          {postType === 'serial' && (
            <div className="mb-4">
              <label className="block text-gray-700 mb-2 font-bold text-sm">
                Número de Capítulos
              </label>
              <input
                type="number"
                min="1"
                value={chapters}
                onChange={(e) => setChapters(parseInt(e.target.value) || 1)}
                className="w-full px-4 py-3 border-3 border-black rounded-xl focus:border-[#FBBF24] focus:outline-none focus:ring-4 focus:ring-[#FBBF24]/20 font-semibold"
              />
            </div>
          )}

          {/* Descrição */}
          <div className="mb-4">
            <label className="block text-gray-700 mb-2 font-bold text-sm">Descrição</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder={postType === 'serial' 
                ? 'Conte um pouco sobre sua história...' 
                : 'Compartilhe detalhes sobre sua arte...'}
              rows={4}
              className="w-full px-4 py-3 border-3 border-black rounded-xl focus:border-[#FBBF24] focus:outline-none focus:ring-4 focus:ring-[#FBBF24]/20 font-semibold resize-none"
            />
          </div>

          {/* Gêneros */}
          <div className="mb-4">
            <label className="block text-gray-700 mb-2 font-bold text-sm">Gêneros</label>
            <div className="flex flex-wrap gap-2">
              {genres.map((g) => (
                <button
                  key={g}
                  onClick={() => toggleGenre(g)}
                  className={`px-3 py-1.5 rounded-full font-bold transition-all text-xs border-2 ${
                    genre.includes(g)
                      ? 'bg-[#DB2777] text-white border-black'
                      : 'bg-gray-50 text-gray-700 border-gray-300 hover:bg-gray-100'
                  }`}
                >
                  {g}
                </button>
              ))}
            </div>
          </div>

          {/* Tags */}
          <div className="mb-4">
            <label className="block text-gray-700 mb-2 font-bold text-sm">
              Tags Personalizadas
            </label>
            <div className="flex gap-2 mb-2">
              <input
                type="text"
                value={tagInput}
                onChange={(e) => setTagInput(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddTag())}
                placeholder="Ex: Salvador, Pelourinho..."
                className="flex-1 px-4 py-2 border-2 border-gray-300 rounded-lg focus:border-[#FBBF24] focus:outline-none font-semibold text-sm"
              />
              <button
                onClick={handleAddTag}
                className="px-4 py-2 bg-[#1E3A8A] text-white rounded-lg hover:bg-[#1E3A8A]/90 font-bold border-2 border-black"
              >
                +
              </button>
            </div>
            {tags.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {tags.map((tag) => (
                  <span
                    key={tag}
                    className="px-3 py-1 bg-[#FBBF24]/20 text-[#1E3A8A] rounded-full text-xs font-bold flex items-center gap-2 border-2 border-[#FBBF24]"
                  >
                    #{tag}
                    <button
                      onClick={() => handleRemoveTag(tag)}
                      className="hover:text-red-500"
                    >
                      <X size={12} />
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Visibilidade */}
          <div>
            <label className="block text-gray-700 mb-2 font-bold text-sm">Visibilidade</label>
            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={() => setVisibility('Público')}
                className={`px-4 py-2 rounded-lg font-bold transition-all text-sm border-2 ${
                  visibility === 'Público'
                    ? 'bg-[#1E3A8A] text-white border-black scale-105'
                    : 'bg-gray-50 text-gray-700 border-gray-300 hover:bg-gray-100'
                }`}
              >
                🌍 Público
              </button>
              <button
                onClick={() => setVisibility('Rascunho')}
                className={`px-4 py-2 rounded-lg font-bold transition-all text-sm border-2 ${
                  visibility === 'Rascunho'
                    ? 'bg-gray-700 text-white border-black scale-105'
                    : 'bg-gray-50 text-gray-700 border-gray-300 hover:bg-gray-100'
                }`}
              >
                📝 Rascunho
              </button>
            </div>
          </div>
        </div>

        {/* Botão Publicar */}
        <button
          onClick={handlePublish}
          className="w-full bg-[#FBBF24] text-[#1E3A8A] py-4 rounded-xl hover:scale-105 transition-all font-black text-lg border-4 border-black shadow-lg mb-4"
          style={{ boxShadow: '6px 6px 0px #1E3A8A' }}
        >
          {visibility === 'Público' ? '🚀 Publicar Agora!' : '💾 Salvar como Rascunho'}
        </button>
      </div>

      <BottomNav currentScreen="publish" onNavigate={onNavigate} />
    </div>
  );
}
