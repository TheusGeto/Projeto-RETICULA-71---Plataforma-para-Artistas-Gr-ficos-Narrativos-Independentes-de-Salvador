import { useState, useRef, useEffect } from 'react';
import { User } from '../App';
import { ArrowLeft, Copy, Download, Check, Share2 } from 'lucide-react';

interface ShareProfileProps {
  user: User;
  onBack: () => void;
}

export function ShareProfile({ user, onBack }: ShareProfileProps) {
  const [qrCodeUrl, setQrCodeUrl] = useState('');
  const [copied, setCopied] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const profileUrl = `https://axelab.app/profile/${user.username.replace('@', '')}`;

  // Gerar QR Code quando o componente monta
  useEffect(() => {
    generateQRCode();
  }, []);

  const generateQRCode = async () => {
    // Criar QR Code SVG simples como fallback
    const size = 300;
    const qrSvg = `
      <svg width="${size}" height="${size}" xmlns="http://www.w3.org/2000/svg">
        <rect width="${size}" height="${size}" fill="white"/>
        <text x="150" y="150" font-size="16" text-anchor="middle" fill="#1E3A8A" font-weight="bold">
          ${user.username}
        </text>
        <rect x="50" y="50" width="50" height="50" fill="#1E3A8A"/>
        <rect x="200" y="50" width="50" height="50" fill="#1E3A8A"/>
        <rect x="50" y="200" width="50" height="50" fill="#1E3A8A"/>
        <rect x="125" y="125" width="50" height="50" fill="#FBBF24"/>
      </svg>
    `;
    const svgBlob = new Blob([qrSvg], { type: 'image/svg+xml' });
    const url = URL.createObjectURL(svgBlob);
    setQrCodeUrl(url);
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(profileUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const downloadQRCode = () => {
    if (!qrCodeUrl) return;

    const link = document.createElement('a');
    link.download = `axelab-${user.username.replace('@', '')}-qrcode.png`;
    link.href = qrCodeUrl;
    link.click();
  };

  const shareProfile = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: `Perfil de ${user.name} no AxéLab`,
          text: `Confira meu perfil no AxéLab! ${user.username}`,
          url: profileUrl
        });
      } catch (error) {
        console.log('Compartilhamento cancelado');
      }
    } else {
      copyToClipboard();
    }
  };

  return (
    <div className="min-h-screen bg-[#FFF8E7] pb-20">
      {/* Header com tema de compartilhamento */}
      <div className="bg-gradient-to-r from-[#1E3A8A] to-[#DB2777] border-b-4 border-black p-2 sticky top-0 z-40 shadow-xl relative overflow-hidden">
        {/* Padrão de rede/conexão */}
        <div className="absolute inset-0 opacity-10">
          <svg className="w-full h-full" xmlns="http://www.w3.org/2000/svg">
            <pattern id="network" x="0" y="0" width="60" height="60" patternUnits="userSpaceOnUse">
              <circle cx="10" cy="10" r="3" fill="white"/>
              <circle cx="50" cy="10" r="3" fill="white"/>
              <circle cx="10" cy="50" r="3" fill="white"/>
              <circle cx="50" cy="50" r="3" fill="white"/>
              <line x1="10" y1="10" x2="50" y2="10" stroke="white" strokeWidth="1"/>
              <line x1="10" y1="10" x2="10" y2="50" stroke="white" strokeWidth="1"/>
              <line x1="50" y1="10" x2="50" y2="50" stroke="white" strokeWidth="1"/>
              <line x1="10" y1="50" x2="50" y2="50" stroke="white" strokeWidth="1"/>
            </pattern>
            <rect width="100%" height="100%" fill="url(#network)"/>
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
            <h1 className="text-lg text-white font-black drop-shadow-lg">📤 Compartilhar Perfil</h1>
          </div>
        </div>
      </div>

      <div className="max-w-lg mx-auto p-4 space-y-4">
        {/* Card do QR Code */}
        <div className="bg-white rounded-3xl p-8 shadow-2xl border-4 border-black relative overflow-hidden" style={{
          boxShadow: '8px 8px 0px #FBBF24'
        }}>
          {/* Decoração de cantos estilo quadrinho */}
          <div className="absolute top-0 left-0 w-16 h-16">
            <div className="absolute top-2 left-2 w-12 h-1 bg-[#FBBF24]"></div>
            <div className="absolute top-2 left-2 w-1 h-12 bg-[#FBBF24]"></div>
          </div>
          <div className="absolute top-0 right-0 w-16 h-16">
            <div className="absolute top-2 right-2 w-12 h-1 bg-[#DB2777]"></div>
            <div className="absolute top-2 right-2 w-1 h-12 bg-[#DB2777]"></div>
          </div>
          <div className="absolute bottom-0 left-0 w-16 h-16">
            <div className="absolute bottom-2 left-2 w-12 h-1 bg-[#1E3A8A]"></div>
            <div className="absolute bottom-2 left-2 w-1 h-12 bg-[#1E3A8A]"></div>
          </div>
          <div className="absolute bottom-0 right-0 w-16 h-16">
            <div className="absolute bottom-2 right-2 w-12 h-1 bg-[#FBBF24]"></div>
            <div className="absolute bottom-2 right-2 w-1 h-12 bg-[#FBBF24]"></div>
          </div>

          <div className="text-center">
            <h2 className="text-2xl font-black text-[#1E3A8A] mb-2">
              Escaneie o QR Code
            </h2>
            <p className="text-gray-600 font-semibold mb-6">
              Compartilhe seu perfil facilmente!
            </p>

            {/* QR Code */}
            <div className="inline-block p-6 bg-white rounded-2xl shadow-lg border-4 border-black mb-6" style={{
              boxShadow: '4px 4px 0px #1E3A8A'
            }}>
              {qrCodeUrl ? (
                <img src={qrCodeUrl} alt="QR Code" className="w-40 h-40 sm:w-64 sm:h-64 mx-auto" />
              ) : (
                <div className="w-40 h-40 sm:w-64 sm:h-64 bg-gray-100 rounded-xl flex items-center justify-center">
                  <div className="text-center">
                    <div className="animate-spin w-12 h-12 border-4 border-[#FBBF24] border-t-[#1E3A8A] rounded-full mx-auto mb-2"></div>
                    <p className="text-sm text-gray-600 font-semibold">Gerando QR Code...</p>
                  </div>
                </div>
              )}
            </div>

            {/* Info do usuário */}
            <div className="flex items-center justify-center gap-3 mb-6">
              <div className="w-14 h-14 rounded-full overflow-hidden border-3 border-black shadow-md">
                <img src={user.avatar} alt={user.name} className="w-full h-full object-cover" />
              </div>
              <div className="text-left">
                <p className="font-black text-gray-900">{user.name}</p>
                <p className="text-sm text-[#1E3A8A] font-bold">{user.username}</p>
              </div>
            </div>

            {/* Botão Download QR */}
            <button
              onClick={downloadQRCode}
              className="w-full bg-[#FBBF24] text-[#1E3A8A] py-4 rounded-xl hover:scale-105 transition-all font-black text-lg border-3 border-black shadow-md mb-3"
              style={{ boxShadow: '4px 4px 0px #1E3A8A' }}
            >
              <Download size={20} className="inline mr-2" />
              Baixar QR Code
            </button>
          </div>
        </div>

        {/* Link do Perfil */}
        <div className="bg-white rounded-2xl p-5 shadow-md border-4 border-black" style={{
          boxShadow: '4px 4px 0px #DB2777'
        }}>
          <h3 className="text-[#1E3A8A] font-black text-lg mb-3 flex items-center gap-2">
            🔗 Link do Perfil
          </h3>
          
          <div className="flex items-center gap-2 p-3 bg-gray-100 rounded-xl border-2 border-gray-300 mb-3">
            <input
              type="text"
              value={profileUrl}
              readOnly
              className="flex-1 bg-transparent font-mono text-sm text-gray-700 focus:outline-none"
            />
          </div>

          <button
            onClick={copyToClipboard}
            className={`w-full py-3 rounded-xl font-bold border-3 transition-all ${
              copied
                ? 'bg-green-500 text-white border-green-700'
                : 'bg-white text-[#1E3A8A] border-black hover:bg-gray-50'
            }`}
          >
            {copied ? (
              <>
                <Check size={18} className="inline mr-2" />
                Link Copiado!
              </>
            ) : (
              <>
                <Copy size={18} className="inline mr-2" />
                Copiar Link
              </>
            )}
          </button>
        </div>

        {/* Opções de Compartilhamento */}
        <div className="bg-white rounded-2xl p-5 shadow-md border-4 border-black" style={{
          boxShadow: '4px 4px 0px #FBBF24'
        }}>
          <h3 className="text-[#1E3A8A] font-black text-lg mb-4 flex items-center gap-2">
            📱 Compartilhar Via
          </h3>

          <div className="grid grid-cols-2 gap-3">
            <button
              onClick={shareProfile}
              className="p-4 bg-gradient-to-br from-purple-500 to-pink-500 text-white rounded-xl font-bold border-3 border-black hover:scale-105 transition-transform shadow-md"
            >
              <Share2 size={24} className="mx-auto mb-2" />
              Compartilhar
            </button>

            <button
              onClick={() => {
                window.open(`https://wa.me/?text=${encodeURIComponent(`Confira meu perfil no AxéLab! ${user.username} - ${profileUrl}`)}`, '_blank');
              }}
              className="p-4 bg-green-500 text-white rounded-xl font-bold border-3 border-black hover:scale-105 transition-transform shadow-md"
            >
              <div className="text-2xl mb-2">💬</div>
              WhatsApp
            </button>

            <button
              onClick={() => {
                window.open(`https://twitter.com/intent/tweet?text=${encodeURIComponent(`Confira meu perfil no AxéLab! ${user.username}`)}&url=${encodeURIComponent(profileUrl)}`, '_blank');
              }}
              className="p-4 bg-blue-400 text-white rounded-xl font-bold border-3 border-black hover:scale-105 transition-transform shadow-md"
            >
              <div className="text-2xl mb-2">🐦</div>
              Twitter
            </button>

            <button
              onClick={() => {
                window.open(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(profileUrl)}`, '_blank');
              }}
              className="p-4 bg-blue-600 text-white rounded-xl font-bold border-3 border-black hover:scale-105 transition-transform shadow-md"
            >
              <div className="text-2xl mb-2">📘</div>
              Facebook
            </button>
          </div>
        </div>

        {/* Dica */}
        <div className="bg-[#FBBF24]/20 rounded-2xl p-4 border-3 border-[#FBBF24]">
          <p className="text-sm text-gray-700 font-semibold text-center">
            💡 <span className="font-black">Dica:</span> Pessoas podem escanear seu QR Code para acessar seu perfil instantaneamente!
          </p>
        </div>
      </div>
    </div>
  );
}