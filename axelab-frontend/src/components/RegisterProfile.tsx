import { FormEvent, useState } from 'react';
import { UserType } from '../App';
import { User, MapPin, Sparkles } from 'lucide-react';
import symbolLogo from "../assets/simboloaxelab.png"
import { RegisterData } from './Register';

interface RegisterProfileProps {
  email: string;
  provider: 'google' | 'instagram' | 'twitter';
  providerId: string;
  providerAvatar?: string;
  providerName?: string;
  onRegister: (userData: RegisterData) => Promise<void>;
  onBack: () => void;
  onRegisterSuccess: () => void;
}

export function RegisterProfile({ 
  email, 
  provider, 
  providerId, 
  providerAvatar,
  providerName,
  onRegister, 
  onBack,
  onRegisterSuccess
}: RegisterProfileProps) {
  const [formData, setFormData] = useState<Partial<RegisterData>>({
    realName: '',
    artistName: providerName || '',
    username: '',
    email: email,
    userType: 'artist',
    location: 'Salvador, BA',
    bio: '',
    avatar: providerAvatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=400',
    banner: '',
    provider: provider,
    providerId: providerId
  });
  
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [successMessage, setSuccessMessage] = useState('');
  const [serverError, setServerError] = useState('');

  const validateForm = () => {
    const newErrors: Record<string, string> = {};
    
    if (!formData.artistName?.trim()) {
      newErrors.artistName = 'Nome artístico é obrigatório';
    }
    
    if (!formData.username?.trim()) {
      newErrors.username = 'Nome de usuário é obrigatório';
    } else if (formData.username.length < 3) {
      newErrors.username = 'Mínimo de 3 caracteres';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSuccessMessage('');
    setServerError('');

    if (!validateForm()) return;

    // Adiciona @ se não tiver
    const currentUsername = formData.username ?? '';
    const finalUsername = currentUsername.startsWith('@')
      ? currentUsername
      : `@${currentUsername}`;

    const finalData: RegisterData = {
      id: Date.now().toString(),
      realName: formData.realName,
      artistName: formData.artistName!,
      username: finalUsername,
      email: formData.email!,
      userType: formData.userType!,
      location: formData.location!,
      bio: formData.bio,
      avatar: formData.avatar!,
      banner: formData.banner,
      provider: formData.provider,
      providerId: formData.providerId
    }; 

    try {
      await onRegister(finalData);
      setSuccessMessage('✅ Conta criada com sucesso! Redirecionando...');
      setTimeout(() => {
        setSuccessMessage('');
        onRegisterSuccess();
      }, 1400);
    } catch (err) {
      setServerError(err instanceof Error ? err.message : 'Erro ao criar conta com o provedor');
    }
  };

  const getProviderIcon = () => {
    switch(provider) {
      case 'google': return '🔵';
      case 'instagram': return '📷';
      case 'twitter': return '🐦';
      default: return '🔗';
    }
  };

  const getProviderColor = () => {
    switch(provider) {
      case 'google': return '#4285F4';
      case 'instagram': return '#E1306C';
      case 'twitter': return '#1DA1F2';
      default: return '#1E3A8A';
    }
  };

  return (
    <div className="min-h-screen bg-[#FFF8E7] flex items-center justify-center p-4 relative overflow-hidden">
      {/* Padrão de fundo mangá */}
      <div className="absolute inset-0 opacity-5" style={{
        backgroundImage: 'radial-gradient(circle, #1E3A8A 1px, transparent 1px)',
        backgroundSize: '20px 20px'
      }}></div>

      <div className="w-full max-w-md relative z-10">
        {/* Logo */}
        <div className="text-center mb-6">
          <img 
            src={symbolLogo} 
            alt="AxéLab" 
            className="h-16 mx-auto mb-4"
          />
          <h1 className="text-3xl font-black text-[#1E3A8A] mb-2">
            Complete seu Perfil! 🎨
          </h1>
          <p className="text-gray-600 font-semibold flex items-center justify-center gap-2">
            {getProviderIcon()} Conectado via {provider.charAt(0).toUpperCase() + provider.slice(1)}
          </p>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="bg-white rounded-2xl p-6 shadow-2xl border-4 border-black" style={{
            boxShadow: `8px 8px 0px ${getProviderColor()}`
          }}>
            <h2 className="text-xl font-black text-[#1E3A8A] mb-4">📝 Seus Dados</h2>

            {/* Email conectado (readonly) */}
            <div className="mb-4 p-3 bg-gray-50 rounded-xl border-2 border-gray-200">
              <p className="text-xs text-gray-600 font-semibold mb-1">Email conectado:</p>
              <p className="text-sm font-black text-gray-900">{email}</p>
            </div>

            {/* Nome Real (Opcional) */}
            <div className="mb-4">
              <label className="block text-sm font-bold text-gray-700 mb-2">
                🙋 Nome Real <span className="text-gray-400 font-normal">(Opcional - pode ser anônimo)</span>
              </label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} />
                <input
                  type="text"
                  value={formData.realName}
                  onChange={(e) => setFormData({ ...formData, realName: e.target.value })}
                  placeholder="Ex: João Silva"
                  className="w-full pl-10 pr-4 py-3 border-3 border-black rounded-xl focus:border-[#FBBF24] focus:outline-none focus:ring-4 focus:ring-[#FBBF24]/20 font-semibold"
                />
              </div>
            </div>

            {/* Nome Artístico (Obrigatório) */}
            <div className="mb-4">
              <label className="block text-sm font-bold text-gray-700 mb-2">
                ✨ Nome Artístico <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <Sparkles className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} />
                <input
                  type="text"
                  value={formData.artistName}
                  onChange={(e) => setFormData({ ...formData, artistName: e.target.value })}
                  placeholder="Ex: Artista Baiano"
                  className="w-full pl-10 pr-4 py-3 border-3 border-black rounded-xl focus:border-[#FBBF24] focus:outline-none focus:ring-4 focus:ring-[#FBBF24]/20 font-semibold"
                />
              </div>
              {errors.artistName && <p className="text-red-500 text-xs mt-1 font-semibold">{errors.artistName}</p>}
            </div>

            {/* Username */}
            <div className="mb-4">
              <label className="block text-sm font-bold text-gray-700 mb-2">
                @ Nome de Usuário <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-700 font-bold">@</span>
                <input
                  type="text"
                  value={formData.username?.replace('@', '')}
                  onChange={(e) => setFormData({ ...formData, username: e.target.value.replace('@', '') })}
                  placeholder="Ex: artistabaiano"
                  className="w-full pl-8 pr-4 py-3 border-3 border-black rounded-xl focus:border-[#FBBF24] focus:outline-none focus:ring-4 focus:ring-[#FBBF24]/20 font-semibold"
                />
              </div>
              {errors.username && <p className="text-red-500 text-xs mt-1 font-semibold">{errors.username}</p>}
            </div>

            {/* User Type */}
            <div className="mb-4">
              <label className="block text-sm font-bold text-gray-700 mb-2">
                Você é:
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setFormData({ ...formData, userType: 'artist' })}
                  className={`p-4 rounded-xl border-3 border-black font-bold transition-all ${
                    formData.userType === 'artist'
                      ? 'bg-[#FBBF24] text-[#1E3A8A] scale-105 shadow-md'
                      : 'bg-white text-gray-700'
                  }`}
                >
                  🎨 Artista
                </button>
                <button
                  type="button"
                  onClick={() => setFormData({ ...formData, userType: 'fan' })}
                  className={`p-4 rounded-xl border-3 border-black font-bold transition-all ${
                    formData.userType === 'fan'
                      ? 'bg-[#DB2777] text-white scale-105 shadow-md'
                      : 'bg-white text-gray-700'
                  }`}
                >
                  ⭐ Fã
                </button>
              </div>
            </div>

            {/* Location */}
            <div className="mb-4">
              <label className="block text-sm font-bold text-gray-700 mb-2">
                📍 Localização
              </label>
              <div className="relative">
                <MapPin className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} />
                <input
                  type="text"
                  value={formData.location}
                  onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                  placeholder="Salvador, BA"
                  className="w-full pl-10 pr-4 py-3 border-3 border-black rounded-xl focus:border-[#FBBF24] focus:outline-none focus:ring-4 focus:ring-[#FBBF24]/20 font-semibold"
                />
              </div>
            </div>

            {/* Bio */}
            <div className="mb-6">
              <label className="block text-sm font-bold text-gray-700 mb-2">
                💬 Bio (Opcional)
              </label>
              <textarea
                value={formData.bio}
                onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
                placeholder="Conte um pouco sobre você..."
                rows={3}
                className="w-full px-4 py-3 border-3 border-black rounded-xl focus:border-[#FBBF24] focus:outline-none focus:ring-4 focus:ring-[#FBBF24]/20 font-semibold resize-none"
              />
            </div>

            {successMessage && (
              <div className="bg-green-100 border-3 border-green-500 rounded-xl p-4 mb-4 text-green-700 font-bold text-sm">
                {successMessage}
              </div>
            )}
            {serverError && (
              <div className="bg-red-100 border-3 border-red-500 rounded-xl p-4 mb-4 text-red-700 font-bold text-sm">
                ⚠️ {serverError}
              </div>
            )}
            <div className="flex gap-3">
              <button
                type="button"
                onClick={onBack}
                className="flex-1 bg-white text-gray-700 py-3 rounded-xl hover:scale-105 transition-all text-sm font-black border-3 border-black shadow-md"
              >
                ← Voltar
              </button>
              <button
                type="submit"
                className="flex-1 bg-[#FBBF24] text-[#1E3A8A] py-3 rounded-xl hover:scale-105 transition-all text-sm font-black border-3 border-black shadow-md"
                style={{ boxShadow: '4px 4px 0px #1E3A8A' }}
              >
                Criar Conta! 🎉
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
