import { useState } from 'react';
import { User } from '../App';
import { 
  ArrowLeft, 
  Bell, 
  Lock, 
  Shield, 
  Mail, 
  Key,
  Eye,
  EyeOff,
  ChevronRight,
  Check,
  X,
  LogOut
} from 'lucide-react';

interface SettingsProps {
  user: User;
  onSave: (settings: any) => void;
  onBack: () => void;
  onLogout: () => void;
}

type SettingsSection = 'main' | 'notifications' | 'privacy' | 'security' | 'changeEmail' | 'changePassword';

export function Settings({ user, onSave, onBack, onLogout }: SettingsProps) {
  const [currentSection, setCurrentSection] = useState<SettingsSection>('main');
  
  // Notificações
  const [notifLikes, setNotifLikes] = useState(true);
  const [notifComments, setNotifComments] = useState(true);
  const [notifFollows, setNotifFollows] = useState(true);
  const [notifMessages, setNotifMessages] = useState(true);
  const [notifUpdates, setNotifUpdates] = useState(true);
  const [notifEmail, setNotifEmail] = useState(false);

  // Privacidade
  const [privateAccount, setPrivateAccount] = useState(false);
  const [showOnline, setShowOnline] = useState(true);
  const [allowMessages, setAllowMessages] = useState(true);
  const [showActivity, setShowActivity] = useState(true);
  const [visibleOnMap, setVisibleOnMap] = useState(true);

  // Mudança de Email
  const [newEmail, setNewEmail] = useState('');
  const [confirmNewEmail, setConfirmNewEmail] = useState('');
  const [emailPassword, setEmailPassword] = useState('');

  // Mudança de Senha
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const handleChangeEmail = () => {
    if (!newEmail || !confirmNewEmail || !emailPassword) {
      alert('Preencha todos os campos!');
      return;
    }

    if (newEmail !== confirmNewEmail) {
      alert('Os emails não coincidem!');
      return;
    }

    // Validar email
    if (!/\S+@\S+\.\S+/.test(newEmail)) {
      alert('Email inválido!');
      return;
    }

    alert('Email alterado com sucesso!');
    setCurrentSection('main');
  };

  const handleSaveSettings = () => {
    onSave({
      notifications: {
        likes: notifLikes,
        comments: notifComments,
        follows: notifFollows,
        messages: notifMessages,
        updates: notifUpdates,
        email: notifEmail
      },
      privacy: {
        privateAccount,
        showOnline,
        allowMessages,
        showActivity,
        visibleOnMap
      },
      security: {
        email: user.email,
        passwordChangeRequested: false
      }
    });
  };

  const handleChangePassword = () => {
    if (!currentPassword || !newPassword || !confirmNewPassword) {
      alert('Preencha todos os campos!');
      return;
    }

    if (newPassword !== confirmNewPassword) {
      alert('As senhas não coincidem!');
      return;
    }

    if (newPassword.length < 6) {
      alert('A nova senha deve ter no mínimo 6 caracteres!');
      return;
    }

    alert('Senha alterada com sucesso!');
    setCurrentSection('main');
  };

  const renderMainMenu = () => (
    <div className="space-y-3">
      {/* Notificações */}
      <button
        onClick={() => setCurrentSection('notifications')}
        className="w-full bg-white rounded-2xl p-5 shadow-md border-4 border-black hover:scale-105 transition-transform flex items-center justify-between"
        style={{ boxShadow: '4px 4px 0px #FBBF24' }}
      >
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-[#FBBF24] rounded-full flex items-center justify-center border-3 border-black">
            <Bell size={24} className="text-[#1E3A8A]" />
          </div>
          <div className="text-left">
            <h3 className="font-black text-gray-900">Notificações</h3>
            <p className="text-sm text-gray-600">Gerencie suas notificações</p>
          </div>
        </div>
        <ChevronRight size={24} className="text-gray-400" />
      </button>

      {/* Privacidade */}
      <button
        onClick={() => setCurrentSection('privacy')}
        className="w-full bg-white rounded-2xl p-5 shadow-md border-4 border-black hover:scale-105 transition-transform flex items-center justify-between"
        style={{ boxShadow: '4px 4px 0px #DB2777' }}
      >
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-[#DB2777] rounded-full flex items-center justify-center border-3 border-black">
            <Lock size={24} className="text-white" />
          </div>
          <div className="text-left">
            <h3 className="font-black text-gray-900">Privacidade</h3>
            <p className="text-sm text-gray-600">Controle quem vê seu conteúdo</p>
          </div>
        </div>
        <ChevronRight size={24} className="text-gray-400" />
      </button>

      {/* Segurança */}
      <button
        onClick={() => setCurrentSection('security')}
        className="w-full bg-white rounded-2xl p-5 shadow-md border-4 border-black hover:scale-105 transition-transform flex items-center justify-between"
        style={{ boxShadow: '4px 4px 0px #1E3A8A' }}
      >
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-[#1E3A8A] rounded-full flex items-center justify-center border-3 border-black">
            <Shield size={24} className="text-white" />
          </div>
          <div className="text-left">
            <h3 className="font-black text-gray-900">Segurança</h3>
            <p className="text-sm text-gray-600">Proteja sua conta</p>
          </div>
        </div>
        <ChevronRight size={24} className="text-gray-400" />
      </button>

      <button
        onClick={() => {
          if (confirm('Deseja sair da conta e voltar para a tela de login?')) {
            onLogout();
          }
        }}
        className="w-full bg-red-500 text-white rounded-2xl p-5 shadow-md border-4 border-black hover:scale-105 transition-transform flex items-center justify-between"
        style={{ boxShadow: '4px 4px 0px #880000' }}
      >
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center border-3 border-black">
            <LogOut size={24} className="text-red-600" />
          </div>
          <div className="text-left">
            <h3 className="font-black text-white">Sair da Conta</h3>
            <p className="text-sm text-white/80">Voltar para o login e trocar de usuário</p>
          </div>
        </div>
        <ChevronRight size={24} className="text-white" />
      </button>
    </div>
  );

  const renderNotifications = () => (
    <div className="bg-white rounded-2xl p-5 shadow-md border-4 border-black" style={{
      boxShadow: '6px 6px 0px #FBBF24'
    }}>
      <h3 className="text-[#1E3A8A] font-black text-xl mb-6">🔔 Notificações</h3>

      <div className="space-y-4">
        <ToggleOption
          label="Curtidas"
          description="Receba notificações quando alguém curtir suas obras"
          checked={notifLikes}
          onChange={setNotifLikes}
        />
        <ToggleOption
          label="Comentários"
          description="Notificações de novos comentários"
          checked={notifComments}
          onChange={setNotifComments}
        />
        <ToggleOption
          label="Novos Seguidores"
          description="Saiba quando alguém começar a te seguir"
          checked={notifFollows}
          onChange={setNotifFollows}
        />
        <ToggleOption
          label="Mensagens"
          description="Notificações de novas mensagens diretas"
          checked={notifMessages}
          onChange={setNotifMessages}
        />
        <ToggleOption
          label="Atualizações"
          description="Novidades e atualizações do AxéLab"
          checked={notifUpdates}
          onChange={setNotifUpdates}
        />
        <div className="border-t-2 border-gray-200 pt-4">
          <ToggleOption
            label="Notificações por Email"
            description="Receba resumos diários por email"
            checked={notifEmail}
            onChange={setNotifEmail}
          />
        </div>
      </div>
    </div>
  );

  const renderPrivacy = () => (
    <div className="bg-white rounded-2xl p-5 shadow-md border-4 border-black" style={{
      boxShadow: '6px 6px 0px #DB2777'
    }}>
      <h3 className="text-[#1E3A8A] font-black text-xl mb-6">🔒 Privacidade</h3>

      <div className="space-y-4">
        <ToggleOption
          label="Conta Privada"
          description="Apenas seguidores aprovados podem ver suas obras"
          checked={privateAccount}
          onChange={setPrivateAccount}
        />
        <ToggleOption
          label="Mostrar Status Online"
          description="Outros podem ver quando você está online"
          checked={showOnline}
          onChange={setShowOnline}
        />
        <ToggleOption
          label="Permitir Mensagens"
          description="Qualquer pessoa pode te enviar mensagens"
          checked={allowMessages}
          onChange={setAllowMessages}
        />
        <ToggleOption
          label="Mostrar Atividade"
          description="Outros podem ver suas curtidas e comentários"
          checked={showActivity}
          onChange={setShowActivity}
        />
        <ToggleOption
          label="Ficar Visível no Mapa"
          description="Sua localização aparecerá no mapa da seção Conexões"
          checked={visibleOnMap}
          onChange={setVisibleOnMap}
        />
      </div>

      <div className="mt-6 p-4 bg-yellow-50 rounded-xl border-2 border-yellow-200">
        <p className="text-sm text-gray-700 font-semibold">
          ⚠️ <span className="font-black">Atenção:</span> Alterações de privacidade podem afetar sua visibilidade na plataforma.
        </p>
      </div>
    </div>
  );

  const renderSecurity = () => (
    <div className="space-y-4">
      {/* Mudar Email */}
      <button
        onClick={() => setCurrentSection('changeEmail')}
        className="w-full bg-white rounded-2xl p-5 shadow-md border-4 border-black hover:scale-105 transition-transform flex items-center justify-between"
        style={{ boxShadow: '4px 4px 0px #FBBF24' }}
      >
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center border-2 border-blue-300">
            <Mail size={24} className="text-blue-600" />
          </div>
          <div className="text-left">
            <h3 className="font-bold text-gray-900">Alterar Email</h3>
            <p className="text-sm text-gray-600">{user.email || 'email@exemplo.com'}</p>
          </div>
        </div>
        <ChevronRight size={24} className="text-gray-400" />
      </button>

      {/* Mudar Senha */}
      <button
        onClick={() => setCurrentSection('changePassword')}
        className="w-full bg-white rounded-2xl p-5 shadow-md border-4 border-black hover:scale-105 transition-transform flex items-center justify-between"
        style={{ boxShadow: '4px 4px 0px #DB2777' }}
      >
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center border-2 border-purple-300">
            <Key size={24} className="text-purple-600" />
          </div>
          <div className="text-left">
            <h3 className="font-bold text-gray-900">Alterar Senha</h3>
            <p className="text-sm text-gray-600">••••••••</p>
          </div>
        </div>
        <ChevronRight size={24} className="text-gray-400" />
      </button>

      {/* Info de Segurança */}
      <div className="bg-white rounded-2xl p-5 shadow-md border-4 border-black" style={{
        boxShadow: '4px 4px 0px #1E3A8A'
      }}>
        <h3 className="text-[#1E3A8A] font-black text-lg mb-4">🛡️ Dicas de Segurança</h3>
        <ul className="space-y-2 text-sm text-gray-700">
          <li className="flex items-start gap-2">
            <Check size={18} className="text-green-500 flex-shrink-0 mt-0.5" />
            <span className="font-semibold">Use uma senha forte com letras, números e símbolos</span>
          </li>
          <li className="flex items-start gap-2">
            <Check size={18} className="text-green-500 flex-shrink-0 mt-0.5" />
            <span className="font-semibold">Nunca compartilhe sua senha com ninguém</span>
          </li>
          <li className="flex items-start gap-2">
            <Check size={18} className="text-green-500 flex-shrink-0 mt-0.5" />
            <span className="font-semibold">Altere sua senha regularmente</span>
          </li>
        </ul>
      </div>
    </div>
  );

  const renderChangeEmail = () => (
    <div className="bg-white rounded-2xl p-5 shadow-md border-4 border-black" style={{
      boxShadow: '6px 6px 0px #FBBF24'
    }}>
      <h3 className="text-[#1E3A8A] font-black text-xl mb-6">📧 Alterar Email</h3>

      <div className="space-y-4">
        <div>
          <label className="block text-gray-700 font-bold text-sm mb-2">
            Email Atual
          </label>
          <input
            type="email"
            value={user.email || 'email@exemplo.com'}
            disabled
            className="w-full px-4 py-3 border-3 border-gray-300 rounded-xl bg-gray-100 font-semibold text-gray-600"
          />
        </div>

        <div>
          <label className="block text-gray-700 font-bold text-sm mb-2">
            Novo Email
          </label>
          <input
            type="email"
            value={newEmail}
            onChange={(e) => setNewEmail(e.target.value)}
            placeholder="novo@email.com"
            className="w-full px-4 py-3 border-3 border-black rounded-xl focus:border-[#FBBF24] focus:outline-none focus:ring-4 focus:ring-[#FBBF24]/20 font-semibold"
          />
        </div>

        <div>
          <label className="block text-gray-700 font-bold text-sm mb-2">
            Confirmar Novo Email
          </label>
          <input
            type="email"
            value={confirmNewEmail}
            onChange={(e) => setConfirmNewEmail(e.target.value)}
            placeholder="novo@email.com"
            className="w-full px-4 py-3 border-3 border-black rounded-xl focus:border-[#FBBF24] focus:outline-none focus:ring-4 focus:ring-[#FBBF24]/20 font-semibold"
          />
        </div>

        <div>
          <label className="block text-gray-700 font-bold text-sm mb-2">
            Senha Atual (para confirmar)
          </label>
          <input
            type="password"
            value={emailPassword}
            onChange={(e) => setEmailPassword(e.target.value)}
            placeholder="••••••••"
            className="w-full px-4 py-3 border-3 border-black rounded-xl focus:border-[#FBBF24] focus:outline-none focus:ring-4 focus:ring-[#FBBF24]/20 font-semibold"
          />
        </div>

        <button
          onClick={handleChangeEmail}
          className="w-full bg-[#FBBF24] text-[#1E3A8A] py-4 rounded-xl hover:scale-105 transition-all font-black text-lg border-4 border-black shadow-lg"
          style={{ boxShadow: '4px 4px 0px #1E3A8A' }}
        >
          Alterar Email
        </button>
      </div>
    </div>
  );

  const renderChangePassword = () => (
    <div className="bg-white rounded-2xl p-5 shadow-md border-4 border-black" style={{
      boxShadow: '6px 6px 0px #DB2777'
    }}>
      <h3 className="text-[#1E3A8A] font-black text-xl mb-6">🔑 Alterar Senha</h3>

      <div className="space-y-4">
        <div>
          <label className="block text-gray-700 font-bold text-sm mb-2">
            Senha Atual
          </label>
          <div className="relative">
            <input
              type={showCurrentPassword ? 'text' : 'password'}
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full px-4 py-3 pr-12 border-3 border-black rounded-xl focus:border-[#FBBF24] focus:outline-none focus:ring-4 focus:ring-[#FBBF24]/20 font-semibold"
            />
            <button
              type="button"
              onClick={() => setShowCurrentPassword(!showCurrentPassword)}
              className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
            >
              {showCurrentPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
        </div>

        <div>
          <label className="block text-gray-700 font-bold text-sm mb-2">
            Nova Senha
          </label>
          <div className="relative">
            <input
              type={showNewPassword ? 'text' : 'password'}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full px-4 py-3 pr-12 border-3 border-black rounded-xl focus:border-[#FBBF24] focus:outline-none focus:ring-4 focus:ring-[#FBBF24]/20 font-semibold"
            />
            <button
              type="button"
              onClick={() => setShowNewPassword(!showNewPassword)}
              className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
            >
              {showNewPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
          <p className="text-xs text-gray-600 mt-1 font-semibold">Mínimo de 6 caracteres</p>
        </div>

        <div>
          <label className="block text-gray-700 font-bold text-sm mb-2">
            Confirmar Nova Senha
          </label>
          <div className="relative">
            <input
              type={showConfirmPassword ? 'text' : 'password'}
              value={confirmNewPassword}
              onChange={(e) => setConfirmNewPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full px-4 py-3 pr-12 border-3 border-black rounded-xl focus:border-[#FBBF24] focus:outline-none focus:ring-4 focus:ring-[#FBBF24]/20 font-semibold"
            />
            <button
              type="button"
              onClick={() => setShowConfirmPassword(!showConfirmPassword)}
              className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
            >
              {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
        </div>

        <button
          onClick={handleChangePassword}
          className="w-full bg-[#DB2777] text-white py-4 rounded-xl hover:scale-105 transition-all font-black text-lg border-4 border-black shadow-lg"
          style={{ boxShadow: '4px 4px 0px #1E3A8A' }}
        >
          Alterar Senha
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#FFF8E7] pb-20">
      {/* Header com tema de engrenagem */}
      <div className="bg-gradient-to-r from-[#1E3A8A] via-[#DB2777] to-[#FBBF24] border-b-4 border-black p-2 sticky top-0 z-40 shadow-xl relative overflow-hidden">
        {/* Padrão de engrenagens */}
        <div className="absolute inset-0 opacity-10">
          <svg className="w-full h-full" xmlns="http://www.w3.org/2000/svg">
            <pattern id="gears" x="0" y="0" width="80" height="80" patternUnits="userSpaceOnUse">
              <circle cx="20" cy="20" r="15" fill="none" stroke="white" strokeWidth="2"/>
              <circle cx="60" cy="60" r="15" fill="none" stroke="white" strokeWidth="2"/>
              <path d="M20,10 L20,5 M30,20 L35,20 M20,30 L20,35 M10,20 L5,20" stroke="white" strokeWidth="2"/>
            </pattern>
            <rect width="100%" height="100%" fill="url(#gears)"/>
          </svg>
        </div>
        
        <div className="max-w-lg mx-auto flex items-center gap-3 relative z-10">
          <button 
            onClick={currentSection === 'main' ? onBack : () => setCurrentSection('main')} 
            className="text-white hover:scale-110 transition-transform p-2 rounded-full bg-black/20 backdrop-blur-sm border-2 border-white"
          >
            <ArrowLeft size={24} />
          </button>
          <div className="flex-1">
            <h1 className="text-lg text-white font-black drop-shadow-lg">
              ⚙️ {currentSection === 'main' ? 'Configurações' : 
                  currentSection === 'notifications' ? 'Notificações' :
                  currentSection === 'privacy' ? 'Privacidade' :
                  currentSection === 'security' ? 'Segurança' :
                  currentSection === 'changeEmail' ? 'Alterar Email' :
                  'Alterar Senha'}
            </h1>
          </div>
          <button
            onClick={handleSaveSettings}
            className="bg-white text-[#1E3A8A] px-4 py-2 rounded-xl font-black border-3 border-black hover:scale-105 transition-transform shadow-lg"
          >
            Salvar
          </button>
        </div>
      </div>

      <div className="max-w-lg mx-auto p-4">
        {currentSection === 'main' && renderMainMenu()}
        {currentSection === 'notifications' && renderNotifications()}
        {currentSection === 'privacy' && renderPrivacy()}
        {currentSection === 'security' && renderSecurity()}
        {currentSection === 'changeEmail' && renderChangeEmail()}
        {currentSection === 'changePassword' && renderChangePassword()}
      </div>
    </div>
  );
}

// Componente auxiliar para Toggle Options
function ToggleOption({ 
  label, 
  description, 
  checked, 
  onChange 
}: { 
  label: string; 
  description: string; 
  checked: boolean; 
  onChange: (checked: boolean) => void;
}) {
  return (
    <div className="flex items-start justify-between py-3 border-b-2 border-gray-100 last:border-0">
      <div className="flex-1 mr-4">
        <h4 className="font-bold text-gray-900">{label}</h4>
        <p className="text-sm text-gray-600 mt-1">{description}</p>
      </div>
      <label className="relative inline-flex items-center cursor-pointer flex-shrink-0">
        <input
          type="checkbox"
          checked={checked}
          onChange={(e) => onChange(e.target.checked)}
          className="sr-only peer"
        />
        <div className="w-11 h-6 bg-gray-300 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#FBBF24]"></div>
      </label>
    </div>
  );
}
