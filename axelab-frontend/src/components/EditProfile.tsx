import { useState, useRef } from 'react';
import { User } from '../App';
import { ArrowLeft, Camera, X, Check, Instagram, Linkedin, Youtube, Globe } from 'lucide-react';
import { ImageWithFallback } from './figma/ImageWithFallback';

interface EditProfileProps {
  user: User;
  onSave: (updatedUser: Partial<User> & { socialLinks?: SocialLinks }) => void;
  onBack: () => void;
}

interface SocialLinks {
  instagram?: { url: string; show: boolean };
  linkedin?: { url: string; show: boolean };
  tiktok?: { url: string; show: boolean };
  pinterest?: { url: string; show: boolean };
}

const SPECIALTIES = [
  'Mangá', 'Quadrinhos', 'Ilustração', 'Storyboard', 
  'Character Design', 'Background Art', 'Colorização', 'Lettering'
];

const STATES = [
  'AC', 'AL', 'AP', 'AM', 'BA', 'CE', 'DF', 'ES', 'GO', 
  'MA', 'MT', 'MS', 'MG', 'PA', 'PB', 'PR', 'PE', 'PI', 
  'RJ', 'RN', 'RS', 'RO', 'RR', 'SC', 'SP', 'SE', 'TO'
];

export function EditProfile({ user, onSave, onBack }: EditProfileProps) {
  const [avatarPreview, setAvatarPreview] = useState(user.avatar);
  const [bannerPreview, setBannerPreview] = useState(user.banner || '');
  const [name, setName] = useState(user.name);
  const [realName, setRealName] = useState(user.realName || '');
  const [username, setUsername] = useState(user.username.replace('@', ''));
  const [bio, setBio] = useState(user.bio || '');
  const [about, setAbout] = useState(user.about || '');
  const [selectedSpecialties, setSelectedSpecialties] = useState<string[]>(user.specialties || []);
  const [gender, setGender] = useState(user.gender || '');
  const [state, setState] = useState(user.location || 'BA');
  const [socialLinks, setSocialLinks] = useState<SocialLinks>(
    user.socialLinks || {
      instagram: { url: '', show: false },
      linkedin: { url: '', show: false },
      tiktok: { url: '', show: false },
      pinterest: { url: '', show: false }
    }
  );

  const [showCropModal, setShowCropModal] = useState(false);
  const [cropType, setCropType] = useState<'avatar' | 'banner'>('avatar');
  const [tempImage, setTempImage] = useState('');
  
  const avatarInputRef = useRef<HTMLInputElement>(null);
  const bannerInputRef = useRef<HTMLInputElement>(null);

  const getCurrentDate = () => {
    const months = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'];
    const now = new Date();
    return `${months[now.getMonth()]} ${now.getFullYear()}`;
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>, type: 'avatar' | 'banner') => {
    const file = e.target.files?.[0];
    if (file) {
      if (!file.type.startsWith('image/')) {
        alert('Por favor, selecione apenas arquivos de imagem!');
        return;
      }

      // Validate file size - Max 2MB for avatar, 5MB for banner
      const maxSize = type === 'avatar' ? 2 * 1024 * 1024 : 5 * 1024 * 1024;
      if (file.size > maxSize) {
        alert(`Imagem muito grande! Máximo ${type === 'avatar' ? '2' : '5'}MB.`);
        return;
      }

      // Validate image dimensions (optional but recommended)
      const reader = new FileReader();
      reader.onloadend = () => {
        const result = reader.result as string;
        
        // Check data URL size
        if (result.length > 6 * 1024 * 1024) { // 6MB base64 limit
          alert('Imagem muito grande para enviar! Tente uma versão menor.');
          return;
        }
        
        // Validate image dimensions
        const img = new Image();
        img.onload = () => {
          const maxWidth = type === 'avatar' ? 2000 : 3000;
          const maxHeight = type === 'avatar' ? 2000 : 1500;
          
          if (img.width > maxWidth || img.height > maxHeight) {
            alert(`Imagem muito grande! Máximo ${maxWidth}x${maxHeight}px.`);
            return;
          }
          
          setTempImage(result);
          setCropType(type);
          setShowCropModal(true);
        };
        img.onerror = () => {
          alert('Erro ao validar imagem.');
        };
        img.src = result;
      };
      reader.readAsDataURL(file);
    }
  };

  const cropImage = async (imageSrc: string, width: number, height: number, type: 'avatar' | 'banner') => {
    return new Promise<string>((resolve, reject) => {
      const image = new Image();
      image.crossOrigin = 'anonymous';
      image.onload = () => {
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');

        if (!ctx) {
          reject(new Error('Não foi possível criar o contexto do canvas.'));
          return;
        }

        const sourceWidth = image.width;
        const sourceHeight = image.height;
        let srcX = 0;
        let srcY = 0;
        let srcW = sourceWidth;
        let srcH = sourceHeight;

        if (type === 'avatar') {
          const size = Math.min(sourceWidth, sourceHeight);
          srcX = (sourceWidth - size) / 2;
          srcY = (sourceHeight - size) / 2;
          srcW = size;
          srcH = size;
        } else {
          const targetRatio = width / height;
          const currentRatio = sourceWidth / sourceHeight;

          if (currentRatio > targetRatio) {
            srcW = sourceHeight * targetRatio;
            srcX = (sourceWidth - srcW) / 2;
          } else {
            srcH = sourceWidth / targetRatio;
            srcY = (sourceHeight - srcH) / 2;
          }
        }

        ctx.drawImage(image, srcX, srcY, srcW, srcH, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', 0.85));
      };
      image.onerror = () => reject(new Error('Erro ao carregar a imagem para crop.'));
      image.src = imageSrc;
    });
  };

  const handleCropConfirm = async () => {
    try {
      const finalImage = await cropImage(
        tempImage,
        cropType === 'avatar' ? 500 : 1400,
        cropType === 'avatar' ? 500 : 500,
        cropType
      );

      if (cropType === 'avatar') {
        setAvatarPreview(finalImage);
      } else {
        setBannerPreview(finalImage);
      }
    } catch (error) {
      alert('Erro ao processar a imagem. Tente outra vez.');
      console.error(error);
    } finally {
      setShowCropModal(false);
      setTempImage('');
    }
  };

  const toggleSpecialty = (specialty: string) => {
    if (selectedSpecialties.includes(specialty)) {
      setSelectedSpecialties(selectedSpecialties.filter(s => s !== specialty));
    } else {
      setSelectedSpecialties([...selectedSpecialties, specialty]);
    }
  };

  const handleSocialToggle = (platform: keyof SocialLinks) => {
    setSocialLinks({
      ...socialLinks,
      [platform]: {
        ...socialLinks[platform],
        show: !socialLinks[platform]?.show
      }
    });
  };

  const handleSocialUrlChange = (platform: keyof SocialLinks, url: string) => {
    setSocialLinks({
      ...socialLinks,
      [platform]: { ...socialLinks[platform], url, show: socialLinks[platform]?.show || false }
    });
  };

  const handleSave = () => {
    const updatedUser = {
      name,
      realName,
      username: username.replace(/^@/, ''),
      avatar: avatarPreview,
      banner: bannerPreview,
      bio,
      location: state,
      gender,
      about,
      specialties: selectedSpecialties
    };

    onSave({ ...updatedUser, socialLinks });
  };

  return (
    <div className="min-h-screen bg-[#FFF8E7] pb-20">
      {/* Header com tema criativo */}
      <div className="bg-gradient-to-r from-[#DB2777] to-[#FBBF24] border-b-4 border-black p-2 sticky top-0 z-40 shadow-xl relative overflow-hidden">
        {/* Padrão de pincel */}
        <div className="absolute inset-0 opacity-10">
          <svg className="w-full h-full" xmlns="http://www.w3.org/2000/svg">
            <pattern id="brush" x="0" y="0" width="60" height="60" patternUnits="userSpaceOnUse">
              <circle cx="15" cy="15" r="8" fill="white"/>
              <path d="M30,10 Q35,15 30,20" stroke="white" strokeWidth="3" fill="none"/>
              <rect x="40" y="40" width="10" height="10" fill="white" transform="rotate(45 45 45)"/>
            </pattern>
            <rect width="100%" height="100%" fill="url(#brush)"/>
          </svg>
        </div>
        
        <div className="max-w-lg mx-auto flex items-center gap-3 relative z-10">
          <button 
            onClick={onBack} 
            className="text-white hover:scale-110 transition-transform p-2 rounded-full bg-black/20 backdrop-blur-sm border-2 border-white"
          >
            <ArrowLeft size={24} />
          </button>
          <div className="flex-1">
            <h1 className="text-lg text-white font-black drop-shadow-lg">🎨 Editar Perfil</h1>
          </div>
          <button
            onClick={handleSave}
            className="bg-white text-[#1E3A8A] px-4 py-2 rounded-xl font-black border-3 border-black hover:scale-105 transition-transform shadow-lg"
          >
            <Check size={18} className="inline mr-1" />
            Salvar
          </button>
        </div>
      </div>

      {/* Modal de Crop */}
      {showCropModal && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full border-4 border-black" style={{
            boxShadow: '8px 8px 0px #FBBF24'
          }}>
            <div className="p-6">
              <h3 className="text-xl font-black text-[#1E3A8A] mb-4">
                ✂️ Ajustar {cropType === 'avatar' ? 'Foto' : 'Banner'}
              </h3>
              
              <div className="relative bg-gray-100 rounded-xl overflow-hidden mb-4 border-3 border-black">
                <img
                  src={tempImage}
                  alt="Preview"
                  className={`w-full ${cropType === 'avatar' ? 'h-64' : 'h-40'} object-cover`}
                />
                {/* Simulação de área de crop */}
                <div className="absolute inset-0 border-4 border-dashed border-white pointer-events-none"></div>
              </div>

              <p className="text-sm text-gray-600 mb-4 font-semibold">
                💡 Dica: Em produção, você poderia arrastar e ajustar a imagem aqui!
              </p>

              <div className="flex gap-3">
                <button
                  onClick={() => {
                    setShowCropModal(false);
                    setTempImage('');
                  }}
                  className="flex-1 bg-gray-200 text-gray-700 py-3 rounded-xl font-bold border-2 border-gray-400 hover:bg-gray-300 transition-colors"
                >
                  Cancelar
                </button>
                <button
                  onClick={handleCropConfirm}
                  className="flex-1 bg-[#FBBF24] text-[#1E3A8A] py-3 rounded-xl font-black border-3 border-black hover:scale-105 transition-transform"
                  style={{ boxShadow: '3px 3px 0px #1E3A8A' }}
                >
                  Confirmar ✓
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="max-w-lg mx-auto p-4 space-y-4">
        {/* Banner e Avatar */}
        <div className="bg-white rounded-2xl overflow-hidden shadow-xl border-4 border-black" style={{
          boxShadow: '6px 6px 0px #DB2777'
        }}>
          {/* Banner */}
          <div className="relative h-32 bg-gradient-to-br from-[#1E3A8A] to-[#DB2777]">
            {bannerPreview && (
              <img src={bannerPreview} alt="Banner" className="w-full h-full object-cover" />
            )}
            <button
              onClick={() => bannerInputRef.current?.click()}
              className="absolute bottom-2 right-2 bg-white text-[#1E3A8A] p-2 rounded-full border-3 border-black hover:scale-110 transition-transform shadow-lg"
            >
              <Camera size={18} />
            </button>
            <input
              ref={bannerInputRef}
              type="file"
              accept="image/*"
              onChange={(e) => handleImageUpload(e, 'banner')}
              className="hidden"
            />
          </div>

          {/* Avatar */}
          <div className="relative px-6 pb-6">
            <div className="relative -mt-16 inline-block">
              <div className="w-32 h-32 rounded-full overflow-hidden border-6 border-white shadow-2xl">
                <img src={avatarPreview} alt="Avatar" className="w-full h-full object-cover" />
              </div>
              <button
                onClick={() => avatarInputRef.current?.click()}
                className="absolute bottom-0 right-0 bg-[#FBBF24] text-[#1E3A8A] p-3 rounded-full border-3 border-black hover:scale-110 transition-transform shadow-lg"
              >
                <Camera size={20} />
              </button>
              <input
                ref={avatarInputRef}
                type="file"
                accept="image/*"
                onChange={(e) => handleImageUpload(e, 'avatar')}
                className="hidden"
              />
            </div>
          </div>
        </div>

        {/* Informações Básicas */}
        <div className="bg-white rounded-2xl p-5 shadow-md border-4 border-black" style={{
          boxShadow: '4px 4px 0px #FBBF24'
        }}>
          <h3 className="text-[#1E3A8A] font-black text-lg mb-4 flex items-center gap-2">
            📝 Informações Básicas
          </h3>

          {/* Nome Artístico */}
          <div className="mb-4">
            <label className="block text-gray-700 font-bold text-sm mb-2">
              Nome Artístico <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-4 py-3 border-3 border-black rounded-xl focus:border-[#FBBF24] focus:outline-none focus:ring-4 focus:ring-[#FBBF24]/20 font-semibold"
            />
          </div>

          {/* Nome Real */}
          <div className="mb-4">
            <label className="block text-gray-700 font-bold text-sm mb-2">
              Nome Real <span className="text-gray-400 text-xs">(Opcional)</span>
            </label>
            <input
              type="text"
              value={realName}
              onChange={(e) => setRealName(e.target.value)}
              placeholder="Deixe em branco para permanecer anônimo"
              className="w-full px-4 py-3 border-3 border-black rounded-xl focus:border-[#FBBF24] focus:outline-none focus:ring-4 focus:ring-[#FBBF24]/20 font-semibold"
            />
          </div>

          {/* Username */}
          <div className="mb-4">
            <label className="block text-gray-700 font-bold text-sm mb-2">
              Nome de Usuário <span className="text-red-500">*</span>
            </label>
            <div className="flex items-center border-3 border-black rounded-xl focus-within:border-[#FBBF24] focus-within:ring-4 focus-within:ring-[#FBBF24]/20">
              <span className="px-3 text-gray-700 font-bold">@</span>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value.replace('@', ''))}
                className="flex-1 px-2 py-3 focus:outline-none font-semibold"
              />
            </div>
          </div>

          {/* Gênero */}
          <div className="mb-4">
            <label className="block text-gray-700 font-bold text-sm mb-2">
              Gênero
            </label>
            <select
              value={gender}
              onChange={(e) => setGender(e.target.value)}
              className="w-full px-4 py-3 border-3 border-black rounded-xl focus:border-[#FBBF24] focus:outline-none focus:ring-4 focus:ring-[#FBBF24]/20 font-semibold"
            >
              <option value="">Prefiro não informar</option>
              <option value="masculino">Masculino</option>
              <option value="feminino">Feminino</option>
              <option value="nao-binario">Não-binário</option>
              <option value="outro">Outro</option>
            </select>
          </div>

          {/* Estado */}
          <div>
            <label className="block text-gray-700 font-bold text-sm mb-2">
              Estado
            </label>
            <select
              value={state}
              onChange={(e) => setState(e.target.value)}
              className="w-full px-4 py-3 border-3 border-black rounded-xl focus:border-[#FBBF24] focus:outline-none focus:ring-4 focus:ring-[#FBBF24]/20 font-semibold"
            >
              {STATES.map(st => (
                <option key={st} value={st}>{st}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Bio */}
        <div className="bg-white rounded-2xl p-5 shadow-md border-4 border-black" style={{
          boxShadow: '4px 4px 0px #1E3A8A'
        }}>
          <h3 className="text-[#1E3A8A] font-black text-lg mb-4 flex items-center gap-2">
            💬 Bio
          </h3>
          <textarea
            value={bio}
            onChange={(e) => setBio(e.target.value.slice(0, 200))}
            placeholder="Conte um pouco sobre você..."
            rows={4}
            className="w-full px-4 py-3 border-3 border-black rounded-xl focus:border-[#FBBF24] focus:outline-none focus:ring-4 focus:ring-[#FBBF24]/20 font-semibold resize-none"
          />
          <div className="text-right mt-2">
            <span className={`text-sm font-bold ${bio.length >= 200 ? 'text-red-500' : 'text-gray-600'}`}>
              {bio.length}/200
            </span>
          </div>
        </div>

        {/* Sobre o Artista */}
        <div className="bg-white rounded-2xl p-5 shadow-md border-4 border-black" style={{
          boxShadow: '4px 4px 0px #DB2777'
        }}>
          <h3 className="text-[#1E3A8A] font-black text-lg mb-4 flex items-center gap-2">
            🎨 Sobre o Artista
          </h3>
          <textarea
            value={about}
            onChange={(e) => setAbout(e.target.value)}
            placeholder="Conte mais sobre sua jornada artística..."
            rows={5}
            className="w-full px-4 py-3 border-3 border-black rounded-xl focus:border-[#FBBF24] focus:outline-none focus:ring-4 focus:ring-[#FBBF24]/20 font-semibold resize-none mb-4"
          />

          {/* Especialidades */}
          <label className="block text-gray-700 font-bold text-sm mb-2">
            Especialidades
          </label>
          <div className="flex flex-wrap gap-2">
            {SPECIALTIES.map(specialty => (
              <button
                key={specialty}
                onClick={() => toggleSpecialty(specialty)}
                className={`px-3 py-2 rounded-xl font-bold text-sm border-3 transition-all ${
                  selectedSpecialties.includes(specialty)
                    ? 'bg-[#FBBF24] text-[#1E3A8A] border-black scale-105'
                    : 'bg-gray-100 text-gray-700 border-gray-300 hover:bg-gray-200'
                }`}
              >
                {specialty}
              </button>
            ))}
          </div>

          {/* Desde */}
          <div className="mt-4 p-3 bg-[#FBBF24]/10 rounded-xl border-2 border-[#FBBF24]">
            <p className="text-sm text-gray-700 font-semibold">
              📅 Membro desde: <span className="font-black text-[#1E3A8A]">{getCurrentDate()}</span>
            </p>
          </div>
        </div>

        {/* Redes Sociais */}
        <div className="bg-white rounded-2xl p-5 shadow-md border-4 border-black" style={{
          boxShadow: '4px 4px 0px #FBBF24'
        }}>
          <h3 className="text-[#1E3A8A] font-black text-lg mb-4 flex items-center gap-2">
            🔗 Redes Sociais
          </h3>
          <p className="text-sm text-gray-600 mb-4 font-semibold">
            Conecte suas redes sociais e escolha quais exibir no seu perfil
          </p>

          {/* Instagram */}
          <div className="mb-4 p-4 bg-gradient-to-br from-purple-50 to-pink-50 rounded-xl border-2 border-purple-200">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <Instagram size={20} className="text-pink-600" />
                <span className="font-bold text-gray-800">Instagram</span>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={socialLinks.instagram?.show}
                  onChange={() => handleSocialToggle('instagram')}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-gray-300 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-pink-600"></div>
              </label>
            </div>
            <input
              type="text"
              placeholder="seu_usuario"
              value={socialLinks.instagram?.url}
              onChange={(e) => handleSocialUrlChange('instagram', e.target.value)}
              className="w-full px-3 py-2 border-2 border-purple-200 rounded-lg focus:border-pink-400 focus:outline-none font-semibold text-sm"
            />
          </div>

          {/* LinkedIn */}
          <div className="mb-4 p-4 bg-blue-50 rounded-xl border-2 border-blue-200">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <Linkedin size={20} className="text-blue-600" />
                <span className="font-bold text-gray-800">LinkedIn</span>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={socialLinks.linkedin?.show}
                  onChange={() => handleSocialToggle('linkedin')}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-gray-300 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
              </label>
            </div>
            <input
              type="text"
              placeholder="seu-perfil"
              value={socialLinks.linkedin?.url}
              onChange={(e) => handleSocialUrlChange('linkedin', e.target.value)}
              className="w-full px-3 py-2 border-2 border-blue-200 rounded-lg focus:border-blue-400 focus:outline-none font-semibold text-sm"
            />
          </div>

          {/* TikTok */}
          <div className="mb-4 p-4 bg-gray-50 rounded-xl border-2 border-gray-200">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <Globe size={20} className="text-black" />
                <span className="font-bold text-gray-800">TikTok</span>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={socialLinks.tiktok?.show}
                  onChange={() => handleSocialToggle('tiktok')}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-gray-300 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-black"></div>
              </label>
            </div>
            <input
              type="text"
              placeholder="@seu_usuario"
              value={socialLinks.tiktok?.url}
              onChange={(e) => handleSocialUrlChange('tiktok', e.target.value)}
              className="w-full px-3 py-2 border-2 border-gray-200 rounded-lg focus:border-gray-400 focus:outline-none font-semibold text-sm"
            />
          </div>

          {/* Pinterest */}
          <div className="p-4 bg-red-50 rounded-xl border-2 border-red-200">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <div className="w-5 h-5 bg-red-600 rounded-full flex items-center justify-center text-white text-xs font-bold">
                  P
                </div>
                <span className="font-bold text-gray-800">Pinterest</span>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={socialLinks.pinterest?.show}
                  onChange={() => handleSocialToggle('pinterest')}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-gray-300 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-red-600"></div>
              </label>
            </div>
            <input
              type="text"
              placeholder="seu_usuario"
              value={socialLinks.pinterest?.url}
              onChange={(e) => handleSocialUrlChange('pinterest', e.target.value)}
              className="w-full px-3 py-2 border-2 border-red-200 rounded-lg focus:border-red-400 focus:outline-none font-semibold text-sm"
            />
          </div>
        </div>

        {/* Botão Salvar */}
        <button
          onClick={handleSave}
          className="w-full bg-[#FBBF24] text-[#1E3A8A] py-4 rounded-xl hover:scale-105 transition-all font-black text-lg border-4 border-black shadow-lg"
          style={{ boxShadow: '6px 6px 0px #1E3A8A' }}
        >
          💾 Salvar Alterações
        </button>
      </div>
    </div>
  );
}