import React, { useState } from 'react';
import { Eye, EyeOff, User, Mail, Lock, MapPin, Sparkles } from 'lucide-react';
import { UserType } from '../App';
import symbolLogo from '../assets/simboloaxelab.png';

interface RegisterProps {
  onRegister: (userData: RegisterData) => Promise<void>;
  onBackToLogin: () => void;
}

export interface RegisterData {
  id: string;
  realName?: string;
  artistName: string;
  username: string;
  email: string;
  password?: string;
  userType: UserType;
  location: string;
  bio?: string;
  avatar: string;
  banner?: string;
  provider?: 'email' | 'google' | 'instagram' | 'twitter';
  providerId?: string;
}

export function Register({ onRegister, onBackToLogin }: RegisterProps) {
  const [step, setStep] = useState<1 | 2>(1);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const [serverError, setServerError] = useState('');
  
  const [formData, setFormData] = useState<RegisterData>({
    id: '',
    realName: '',
    artistName: '',
    username: '',
    email: '',
    password: '',
    userType: 'artist',
    location: 'Salvador, BA',
    bio: '',
    avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=400&h=400&fit=crop',
    banner: ''
  });
  
  const [confirmPassword, setConfirmPassword] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});

  const validateStep1 = () => {
    const newErrors: Record<string, string> = {};
    
    if (!formData.artistName.trim()) {
      newErrors.artistName = 'Nome artístico é obrigatório';
    }
    
    if (!formData.username.trim()) {
      newErrors.username = 'Nome de usuário é obrigatório';
    } else if (formData.username.length < 3) {
      newErrors.username = 'Mínimo de 3 caracteres';
    }
    
    if (!formData.email.trim()) {
      newErrors.email = 'Email é obrigatório';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'Email inválido';
    }
    
    if (!formData.password) {
      newErrors.password = 'Senha é obrigatória';
    } else if (formData.password.length < 6) {
      newErrors.password = 'Mínimo de 6 caracteres';
    }
    
    if (formData.password !== confirmPassword) {
      newErrors.confirmPassword = 'Senhas não coincidem';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleNextStep = () => {
    if (validateStep1()) {
      setStep(2);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSuccessMessage('');
    setServerError('');
    
    const cleanUsername = formData.username.startsWith('@')
      ? formData.username.substring(1)
      : formData.username;
    
    const finalData: RegisterData = {
      ...formData,
      id: Date.now().toString(),
      username: cleanUsername,
    };
    
    setLoading(true);
    
    try {
      await onRegister(finalData);
      setSuccessMessage('✅ Conta criada com sucesso! Redirecionando para o login...');
      setTimeout(() => {
        onBackToLogin();
      }, 1400);
    } catch (err) {
      setServerError(err instanceof Error ? err.message : 'Erro ao conectar com o servidor');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FFF8E7] flex items-center justify-center p-4 relative overflow-hidden">
      <div className="absolute inset-0 opacity-5" style={{
        backgroundImage: 'radial-gradient(circle, #1E3A8A 1px, transparent 1px)',
        backgroundSize: '20px 20px'
      }}></div>

      <div className="w-full max-w-md relative z-10">
        <div className="text-center mb-6">
          <img 
            src={symbolLogo}
            alt="AxéLab" 
            className="h-16 mx-auto mb-4"
          />
          <h1 className="text-3xl font-black text-[#1E3A8A] mb-2">
            Junte-se ao AxéLab! 🎨
          </h1>
          <p className="text-gray-600 font-semibold">
            {step === 1 ? 'Crie sua conta' : 'Complete seu perfil'}
          </p>
        </div>

        <div className="flex gap-2 mb-6">
          <div className={`h-2 flex-1 rounded-full ${step >= 1 ? 'bg-[#FBBF24]' : 'bg-gray-200'}`}></div>
          <div className={`h-2 flex-1 rounded-full ${step >= 2 ? 'bg-[#FBBF24]' : 'bg-gray-200'}`}></div>
        </div>

        <form onSubmit={handleSubmit}>
          {successMessage && (
            <div className="bg-green-100 border-3 border-green-500 rounded-xl p-4 mb-6 text-green-700 font-bold text-sm">
              {successMessage}
            </div>
          )}

          {serverError && (
            <div className="bg-red-100 border-3 border-red-500 rounded-xl p-4 mb-6 text-red-700 font-bold text-sm">
              ⚠️ {serverError}
            </div>
          )}

          {step === 1 ? (
            <div className="bg-white rounded-2xl p-6 shadow-2xl border-4 border-black" style={{ boxShadow: '8px 8px 0px #FBBF24' }}>
              <h2 className="text-xl font-black text-[#1E3A8A] mb-4">📝 Dados Básicos</h2>

              <div className="mb-4">
                <label className="block text-sm font-bold text-gray-700 mb-2">
                  🙋 Nome Real <span className="text-gray-400 font-normal">(Opcional)</span>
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

              <div className="mb-4">
                <label className="block text-sm font-bold text-gray-700 mb-2">
                  @ Nome de Usuário <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-700 font-bold">@</span>
                  <input
                    type="text"
                    value={formData.username.replace('@', '')}
                    onChange={(e) => setFormData({ ...formData, username: e.target.value.replace('@', '') })}
                    placeholder="Ex: artistabaiano"
                    className="w-full pl-8 pr-4 py-3 border-3 border-black rounded-xl focus:border-[#FBBF24] focus:outline-none focus:ring-4 focus:ring-[#FBBF24]/20 font-semibold"
                  />
                </div>
                {errors.username && <p className="text-red-500 text-xs mt-1 font-semibold">{errors.username}</p>}
              </div>

              <div className="mb-4">
                <label className="block text-sm font-bold text-gray-700 mb-2">
                  📧 Email <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} />
                  <input
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    placeholder="seu@email.com"
                    className="w-full pl-10 pr-4 py-3 border-3 border-black rounded-xl focus:border-[#FBBF24] focus:outline-none focus:ring-4 focus:ring-[#FBBF24]/20 font-semibold"
                  />
                </div>
                {errors.email && <p className="text-red-500 text-xs mt-1 font-semibold">{errors.email}</p>}
              </div>

              <div className="mb-4">
                <label className="block text-sm font-bold text-gray-700 mb-2">
                  🔒 Senha <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={formData.password}
                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                    placeholder="••••••••"
                    className="w-full pl-10 pr-12 py-3 border-3 border-black rounded-xl focus:border-[#FBBF24] focus:outline-none focus:ring-4 focus:ring-[#FBBF24]/20 font-semibold"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
                {errors.password && <p className="text-red-500 text-xs mt-1 font-semibold">{errors.password}</p>}
              </div>

              <div className="mb-6">
                <label className="block text-sm font-bold text-gray-700 mb-2">
                  🔒 Confirmar Senha <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} />
                  <input
                    type={showConfirmPassword ? 'text' : 'password'}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full pl-10 pr-12 py-3 border-3 border-black rounded-xl focus:border-[#FBBF24] focus:outline-none focus:ring-4 focus:ring-[#FBBF24]/20 font-semibold"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                  >
                    {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
                {errors.confirmPassword && <p className="text-red-500 text-xs mt-1 font-semibold">{errors.confirmPassword}</p>}
              </div>

              <button
                type="button"
                onClick={handleNextStep}
                disabled={loading}
                className="w-full bg-[#FBBF24] text-[#1E3A8A] py-3 rounded-xl hover:scale-105 transition-all text-sm font-black border-3 border-black shadow-md disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
                style={{ boxShadow: '4px 4px 0px #1E3A8A' }}
              >
                Próximo Passo →
              </button>
            </div>
          ) : (
            <div className="bg-white rounded-2xl p-6 shadow-2xl border-4 border-black" style={{ boxShadow: '8px 8px 0px #DB2777' }}>
              <h2 className="text-xl font-black text-[#1E3A8A] mb-4">🎨 Seu Perfil</h2>

              <div className="mb-4">
                <label className="block text-sm font-bold text-gray-700 mb-2">
                  Você é:
                </label>
                <div className="grid grid-cols-2 gap-3">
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

              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  disabled={loading}
                  className="flex-1 bg-white text-gray-700 py-3 rounded-xl hover:scale-105 transition-all text-sm font-black border-3 border-black shadow-md disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
                >
                  ← Voltar
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="flex-1 bg-[#FBBF24] text-[#1E3A8A] py-3 rounded-xl hover:scale-105 transition-all text-sm font-black border-3 border-black shadow-md disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
                  style={{ boxShadow: '4px 4px 0px #1E3A8A' }}
                >
                  {loading ? '⏳ Criando...' : 'Criar Conta! 🎉'}
                </button>
              </div>
            </div>
          )}
        </form>

        <div className="text-center mt-6">
          <button
            onClick={onBackToLogin}
            className="text-gray-600 hover:text-[#1E3A8A] font-bold transition-colors"
          >
            Já tem conta? <span className="text-[#FBBF24]">Entrar →</span>
          </button>
        </div>
      </div>
    </div>
  );
}