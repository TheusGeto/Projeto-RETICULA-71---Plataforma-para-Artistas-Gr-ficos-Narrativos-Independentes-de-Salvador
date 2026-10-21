import { useState, type FormEvent } from 'react';
import { Mail, Eye, EyeOff, Instagram, Twitter } from 'lucide-react';
import logo from "../assets/logo.png"

interface LoginProps {
  onLogin: (email: string, password: string) => Promise<void>;
  onRegister: () => void;
}

export function Login({ onLogin, onRegister }: LoginProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');

    if (!email || !password) {
      setError('Preencha todos os campos!');
      return;
    }

    setLoading(true);

    try {
      await onLogin(email, password);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao conectar ao servidor');
    } finally {
      setLoading(false);
    }
  };

  const handleSocialLogin = (provider: string) => {
    alert(`Login social com ${provider} virá em breve! Por enquanto, use o cadastro manual.`);
    onRegister();
  };

  return (
    <div className="min-h-screen bg-[#FFF8E7] relative overflow-hidden">
      {/* Padrão de meio-tom mangá no fundo */}
      <div className="absolute inset-0 opacity-5" style={{
        backgroundImage: 'radial-gradient(circle, #1E3A8A 1.5px, transparent 1.5px)',
        backgroundSize: '20px 20px'
      }}></div>

      {/* Elementos decorativos estilo quadrinho */}
      <div className="absolute top-10 right-10 w-32 h-32 border-4 border-[#FBBF24] rounded-full opacity-20"></div>
      <div className="absolute top-40 right-32 w-24 h-24 border-4 border-[#DB2777] rounded-full opacity-20"></div>
      <div className="absolute bottom-20 left-20 w-40 h-40 border-4 border-[#1E3A8A] rounded-full opacity-20"></div>
      <div className="absolute bottom-40 left-40 w-16 h-16 border-4 border-[#FBBF24] rounded-full opacity-20"></div>

      {/* Linhas de velocidade estilo mangá */}
      <div className="absolute top-20 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-[#FBBF24]/20 to-transparent"></div>
      <div className="absolute bottom-32 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-[#DB2777]/20 to-transparent"></div>

      <div className="relative z-10 flex flex-col items-center justify-center min-h-screen p-6">
        {/* Logo */}
        <div className="mb-8 text-center">
          <div className="relative inline-block">
            <img 
              src={logo} 
              alt="AxéLab" 
              className="h-32 sm:h-48 w-auto mx-auto mb-4"
            />
            {/* Efeito de brilho manga */}
            <div className="absolute -top-2 -right-2 w-12 h-12">
              <div className="absolute inset-0 bg-[#FBBF24] opacity-40 rounded-full blur-md"></div>
              <div className="absolute inset-2 bg-white opacity-60 rounded-full"></div>
            </div>
          </div>
          <p className="text-[#1E3A8A] font-bold text-lg mb-1">
            Arte Narrativa de Salvador ⚡
          </p>
          <p className="text-gray-600 text-sm">
            Onde o Axé encontra os Quadrinhos 🎨
          </p>
        </div>

        {/* Login/Signup Card */}
        <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-6 sm:p-8 border-4 border-black relative" style={{
          boxShadow: '8px 8px 0px #FBBF24'
        }}>
          {/* Decoração de canto */}
          <div className="absolute top-0 right-0 w-20 h-20 opacity-5">
            <svg viewBox="0 0 40 40">
              <circle cx="20" cy="20" r="18" fill="currentColor"/>
            </svg>
          </div>

          <h2 className="text-2xl text-[#1E3A8A] text-center mb-6 font-black relative">
            👋 Bem-vindo!
            {/* Sublinhado estilo mangá */}
            <div className="absolute -bottom-2 left-1/2 transform -translate-x-1/2 w-24 h-1 bg-[#FBBF24] rounded-full"></div>
          </h2>

          {/* Mensagem de Erro */}
          {error && (
            <div className="bg-red-100 border-3 border-red-500 rounded-xl p-4 mb-6 text-red-700 font-bold text-sm">
              ⚠️ {error}
            </div>
          )}

          {/* Social Login */}
          <div className="space-y-3 mb-6 mt-8">
            <button 
              onClick={() => handleSocialLogin('google')}
              className="w-full bg-white text-gray-700 py-3 rounded-xl flex items-center justify-center gap-2 hover:scale-105 transition-all border-3 border-black shadow-md hover:shadow-lg font-bold"
              style={{ boxShadow: '3px 3px 0px #DB4437' }}
            >
              <Mail size={20} className="text-[#DB4437]" />
              Continuar com Google
            </button>
            <button 
              onClick={() => handleSocialLogin('instagram')}
              className="w-full bg-white text-gray-700 py-3 rounded-xl flex items-center justify-center gap-2 hover:scale-105 transition-all border-3 border-black shadow-md hover:shadow-lg font-bold"
              style={{ boxShadow: '3px 3px 0px #E1306C' }}
            >
              <Instagram size={20} className="text-[#E1306C]" />
              Continuar com Instagram
            </button>
            <button 
              onClick={() => handleSocialLogin('twitter')}
              className="w-full bg-white text-gray-700 py-3 rounded-xl flex items-center justify-center gap-2 hover:scale-105 transition-all border-3 border-black shadow-md hover:shadow-lg font-bold"
              style={{ boxShadow: '3px 3px 0px #1DA1F2' }}
            >
              <Twitter size={20} className="text-[#1DA1F2]" />
              Continuar com Twitter
            </button>
          </div>

          <div className="relative mb-6">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t-2 border-gray-200"></div>
            </div>
            <div className="relative flex justify-center text-sm">
              <span className="px-4 bg-white text-gray-600 font-bold">ou com email</span>
            </div>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-[#1E3A8A] mb-2 text-sm font-bold">📧 Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-4 py-3 border-3 border-black rounded-xl focus:border-[#FBBF24] focus:outline-none focus:ring-4 focus:ring-[#FBBF24]/20 font-semibold shadow-sm"
                placeholder="seu@email.com"
                required
              />
            </div>

            <div>
              <label className="block text-[#1E3A8A] mb-2 text-sm font-bold">🔒 Senha</label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-4 py-3 border-3 border-black rounded-xl focus:border-[#FBBF24] focus:outline-none focus:ring-4 focus:ring-[#FBBF24]/20 font-semibold shadow-sm"
                  placeholder="••••••••"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute top-0 right-0 px-3 py-2 mt-3 mr-1 text-gray-500 hover:text-gray-700"
                >
                  {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-[#FBBF24] text-[#1E3A8A] py-4 rounded-xl hover:scale-105 transition-all border-3 border-black font-black text-lg shadow-md disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
              style={{
                boxShadow: '4px 4px 0px #1E3A8A'
              }}
            >
              {loading ? '⏳ Entrando...' : '⚡ Entrar'}
            </button>
          </form>

          <div className="mt-6 text-center">
            <button
              onClick={onRegister}
              className="text-gray-700 hover:text-[#1E3A8A] transition-colors text-sm font-bold"
              type="button"
            >
              Não tem conta? Cadastrar-se →
            </button>
          </div>
        </div>

        {/* Footer info */}
        <div className="mt-8 text-center max-w-md">
          <p className="text-gray-700 text-sm font-semibold mb-2">
            🌴 Uma plataforma para conectar artistas gráficos narrativos de Salvador
          </p>
          <p className="text-gray-500 text-xs">
            Desenvolvido com Axé e muita energia criativa ⚡✨
          </p>
        </div>
      </div>
    </div>
  );
}
