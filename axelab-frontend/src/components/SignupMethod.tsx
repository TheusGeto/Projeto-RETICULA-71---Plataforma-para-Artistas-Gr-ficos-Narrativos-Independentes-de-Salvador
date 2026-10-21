import { useEffect, useState } from 'react';
import { Mail, Instagram, Twitter } from 'lucide-react';
import symbolLogo from "../assets/simboloaxelab.png"

interface SignupMethodProps {
  onSelectEmail: () => void;
  onSelectSocial: (provider: 'google' | 'instagram' | 'twitter', data: any) => void;
  onBackToLogin: () => void;
}

export function SignupMethod({ onSelectEmail, onSelectSocial, onBackToLogin }: SignupMethodProps) {
  const [isAuthenticating, setIsAuthenticating] = useState(false);
  const [authProvider, setAuthProvider] = useState<string>('');

  const handleSocialAuth = async (provider: 'google' | 'instagram' | 'twitter') => {
    setIsAuthenticating(true);
    setAuthProvider(provider);

    // Simular abertura de popup OAuth
    const width = 500;
    const height = 600;
    const left = window.screen.width / 2 - width / 2;
    const top = window.screen.height / 2 - height / 2;

    // URLs reais de OAuth (em produção, isso redirecionaria para as páginas reais)
    const oauthUrls = {
      google: 'https://accounts.google.com/o/oauth2/v2/auth',
      instagram: 'https://api.instagram.com/oauth/authorize',
      twitter: 'https://twitter.com/i/oauth2/authorize'
    };

    // Abrir popup simulado
    const popup = window.open(
      '', 
      `${provider}_oauth`,
      `width=${width},height=${height},left=${left},top=${top},toolbar=no,menubar=no,scrollbars=yes`
    );

    if (popup) {
      // Criar conteúdo HTML do popup simulando OAuth
      popup.document.write(`
        <!DOCTYPE html>
        <html>
        <head>
          <title>Conectar com ${provider.charAt(0).toUpperCase() + provider.slice(1)}</title>
          <style>
            * { margin: 0; padding: 0; box-sizing: border-box; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; }
            body { 
              background: ${provider === 'google' ? '#fff' : provider === 'instagram' ? 'linear-gradient(45deg, #405DE6, #5851DB, #833AB4, #C13584, #E1306C, #FD1D1D)' : '#1DA1F2'};
              display: flex;
              align-items: center;
              justify-content: center;
              min-height: 100vh;
              padding: 20px;
            }
            .container {
              background: white;
              border-radius: 12px;
              padding: 40px;
              max-width: 400px;
              width: 100%;
              box-shadow: 0 10px 40px rgba(0,0,0,0.1);
            }
            .logo {
              text-align: center;
              margin-bottom: 30px;
              font-size: 48px;
            }
            h1 {
              font-size: 24px;
              margin-bottom: 10px;
              color: #333;
              text-align: center;
            }
            p {
              color: #666;
              margin-bottom: 30px;
              text-align: center;
              font-size: 14px;
            }
            .permissions {
              background: #f5f5f5;
              border-radius: 8px;
              padding: 20px;
              margin-bottom: 30px;
            }
            .permission-item {
              display: flex;
              align-items: center;
              margin-bottom: 12px;
              font-size: 14px;
              color: #333;
            }
            .permission-item:last-child { margin-bottom: 0; }
            .permission-item::before {
              content: "✓";
              display: inline-block;
              width: 20px;
              height: 20px;
              background: ${provider === 'google' ? '#4285f4' : provider === 'instagram' ? '#E1306C' : '#1DA1F2'};
              color: white;
              border-radius: 50%;
              text-align: center;
              line-height: 20px;
              margin-right: 12px;
              font-weight: bold;
              font-size: 12px;
            }
            .buttons {
              display: flex;
              flex-direction: column;
              gap: 12px;
            }
            button {
              padding: 14px 24px;
              border: none;
              border-radius: 8px;
              font-size: 16px;
              font-weight: 600;
              cursor: pointer;
              transition: all 0.3s;
            }
            .btn-primary {
              background: ${provider === 'google' ? '#4285f4' : provider === 'instagram' ? '#E1306C' : '#1DA1F2'};
              color: white;
            }
            .btn-primary:hover {
              opacity: 0.9;
              transform: translateY(-2px);
              box-shadow: 0 4px 12px rgba(0,0,0,0.15);
            }
            .btn-secondary {
              background: #f5f5f5;
              color: #666;
            }
            .btn-secondary:hover {
              background: #e5e5e5;
            }
            .loading {
              text-align: center;
              padding: 20px;
            }
            .spinner {
              border: 3px solid #f3f3f3;
              border-top: 3px solid ${provider === 'google' ? '#4285f4' : provider === 'instagram' ? '#E1306C' : '#1DA1F2'};
              border-radius: 50%;
              width: 40px;
              height: 40px;
              animation: spin 1s linear infinite;
              margin: 0 auto 20px;
            }
            @keyframes spin {
              0% { transform: rotate(0deg); }
              100% { transform: rotate(360deg); }
            }
            .success {
              text-align: center;
              color: #10b981;
              font-size: 64px;
              animation: scaleIn 0.5s ease;
            }
            @keyframes scaleIn {
              0% { transform: scale(0); }
              50% { transform: scale(1.2); }
              100% { transform: scale(1); }
            }
          </style>
        </head>
        <body>
          <div class="container" id="content">
            <div class="logo">${provider === 'google' ? '🔵' : provider === 'instagram' ? '📷' : '🐦'}</div>
            <h1>Conectar com ${provider === 'google' ? 'Google' : provider === 'instagram' ? 'Instagram' : 'Twitter'}</h1>
            <p>O AxéLab deseja acessar sua conta ${provider === 'google' ? 'Google' : provider === 'instagram' ? 'do Instagram' : 'do Twitter'}</p>
            
            <div class="permissions">
              <div class="permission-item">Ver suas informações básicas</div>
              <div class="permission-item">Acessar seu email</div>
              <div class="permission-item">Ver seu perfil público</div>
            </div>

            <div class="buttons">
              <button class="btn-primary" onclick="authorize()">Autorizar</button>
              <button class="btn-secondary" onclick="cancel()">Cancelar</button>
            </div>
          </div>

          <script>
            function authorize() {
              document.getElementById('content').innerHTML = '<div class="loading"><div class="spinner"></div><p>Autenticando...</p></div>';
              
              // Simular autenticação
              setTimeout(() => {
                document.getElementById('content').innerHTML = '<div class="success">✓</div><p style="text-align: center; color: #10b981; font-weight: 600; margin-top: 20px;">Conectado com sucesso!</p>';
                
                // Enviar dados de volta para a janela principal
                setTimeout(() => {
                  if (window.opener) {
                    window.opener.postMessage({
                      type: 'oauth_success',
                      provider: '${provider}',
                      data: {
                        id: 'user_' + Date.now(),
                        email: '${provider === 'google' ? 'usuario@gmail.com' : provider === 'instagram' ? 'usuario@instagram' : 'usuario@twitter.com'}',
                        name: 'Usuário ${provider.charAt(0).toUpperCase() + provider.slice(1)}',
                        avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=400',
                        provider: '${provider}'
                      }
                    }, '*');
                  }
                  window.close();
                }, 1000);
              }, 1500);
            }

            function cancel() {
              if (window.opener) {
                window.opener.postMessage({ type: 'oauth_cancelled' }, '*');
              }
              window.close();
            }
          </script>
        </body>
        </html>
      `);
    }
  };

  // Listener para mensagens do popup
  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      if (event.data.type === 'oauth_success') {
        setIsAuthenticating(false);
        onSelectSocial(event.data.provider, event.data.data);
      } else if (event.data.type === 'oauth_cancelled') {
        setIsAuthenticating(false);
        setAuthProvider('');
      }
    };

    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#1E3A8A] via-[#DB2777] to-[#FBBF24] flex items-center justify-center p-4 relative overflow-hidden">
      {/* Padrão de fundo */}
      <div className="absolute inset-0 opacity-10">
        <svg className="w-full h-full" xmlns="http://www.w3.org/2000/svg">
          <pattern id="comic-pattern" x="0" y="0" width="100" height="100" patternUnits="userSpaceOnUse">
            <circle cx="20" cy="20" r="15" fill="white" opacity="0.3"/>
            <rect x="60" y="60" width="30" height="30" fill="white" opacity="0.3" transform="rotate(45 75 75)"/>
            <path d="M10,80 Q30,60 50,80" stroke="white" strokeWidth="3" fill="none" opacity="0.3"/>
          </pattern>
          <rect width="100%" height="100%" fill="url(#comic-pattern)"/>
        </svg>
      </div>

      <div className="w-full max-w-md relative z-10">
        {/* Card principal */}
        <div className="bg-white rounded-3xl shadow-2xl border-4 border-black overflow-hidden" style={{
          boxShadow: '10px 10px 0px rgba(0,0,0,0.3)'
        }}>
          {/* Header */}
          <div className="bg-gradient-to-r from-[#FBBF24] to-[#DB2777] p-6 text-center relative">
            <div className="absolute top-2 left-2 w-12 h-1 bg-white rounded"></div>
            <div className="absolute top-2 right-2 w-12 h-1 bg-white rounded"></div>
            <img src={symbolLogo} alt="AxéLab" className="h-12 mx-auto mb-3" />
            <h1 className="text-2xl font-black text-white drop-shadow-lg">
              Criar Conta no AxéLab
            </h1>
            <p className="text-white/90 text-sm font-bold mt-2">
              Escolha como deseja se cadastrar
            </p>
          </div>

          <div className="p-8">
            {/* Opções de cadastro social */}
            <div className="space-y-3 mb-6">
              <button
                onClick={() => handleSocialAuth('google')}
                disabled={isAuthenticating}
                className="w-full bg-white text-gray-700 py-4 rounded-xl flex items-center justify-center gap-3 hover:scale-105 transition-all border-3 border-black shadow-md hover:shadow-lg font-bold disabled:opacity-50 disabled:cursor-not-allowed"
                style={{ boxShadow: '4px 4px 0px #DB4437' }}
              >
                <svg className="w-6 h-6" viewBox="0 0 24 24">
                  <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                  <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                  <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                  <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
                </svg>
                {isAuthenticating && authProvider === 'google' ? 'Conectando...' : 'Continuar com Google'}
              </button>

              <button
                onClick={() => handleSocialAuth('instagram')}
                disabled={isAuthenticating}
                className="w-full bg-white text-gray-700 py-4 rounded-xl flex items-center justify-center gap-3 hover:scale-105 transition-all border-3 border-black shadow-md hover:shadow-lg font-bold disabled:opacity-50 disabled:cursor-not-allowed"
                style={{ boxShadow: '4px 4px 0px #E1306C' }}
              >
                <div className="w-6 h-6 bg-gradient-to-br from-purple-600 via-pink-600 to-orange-500 rounded-lg flex items-center justify-center">
                  <Instagram size={18} className="text-white" />
                </div>
                {isAuthenticating && authProvider === 'instagram' ? 'Conectando...' : 'Continuar com Instagram'}
              </button>

              <button
                onClick={() => handleSocialAuth('twitter')}
                disabled={isAuthenticating}
                className="w-full bg-white text-gray-700 py-4 rounded-xl flex items-center justify-center gap-3 hover:scale-105 transition-all border-3 border-black shadow-md hover:shadow-lg font-bold disabled:opacity-50 disabled:cursor-not-allowed"
                style={{ boxShadow: '4px 4px 0px #1DA1F2' }}
              >
                <Twitter size={24} className="text-[#1DA1F2]" />
                {isAuthenticating && authProvider === 'twitter' ? 'Conectando...' : 'Continuar com Twitter'}
              </button>
            </div>

            {/* Divisor */}
            <div className="flex items-center gap-3 my-6">
              <div className="flex-1 h-1 bg-gradient-to-r from-transparent via-gray-300 to-transparent"></div>
              <span className="text-gray-500 font-bold text-sm">OU</span>
              <div className="flex-1 h-1 bg-gradient-to-r from-transparent via-gray-300 to-transparent"></div>
            </div>

            {/* Cadastro com email */}
            <button
              onClick={onSelectEmail}
              disabled={isAuthenticating}
              className="w-full bg-[#1E3A8A] text-white py-4 rounded-xl flex items-center justify-center gap-3 hover:scale-105 transition-all border-3 border-black shadow-lg font-black disabled:opacity-50 disabled:cursor-not-allowed"
              style={{ boxShadow: '4px 4px 0px #FBBF24' }}
            >
              <Mail size={24} />
              Cadastrar com Email
            </button>

            {/* Já tem conta */}
            <div className="mt-6 text-center">
              <p className="text-gray-600 text-sm font-semibold">
                Já tem uma conta?{' '}
                <button
                  onClick={onBackToLogin}
                  className="text-[#DB2777] font-black hover:underline"
                >
                  Fazer Login
                </button>
              </p>
            </div>
          </div>
        </div>

        {/* Decoração */}
        <div className="mt-6 text-center">
          <p className="text-white text-sm font-bold drop-shadow-lg">
            🎨 Junte-se à comunidade de artistas da Bahia! ⚡
          </p>
        </div>
      </div>
    </div>
  );
}
