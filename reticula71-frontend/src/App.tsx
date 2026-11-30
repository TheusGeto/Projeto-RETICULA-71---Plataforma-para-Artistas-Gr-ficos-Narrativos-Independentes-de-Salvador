import { CreativeHub } from './components/CreativeHub';
import { AppBar } from './components/AppBar';
import { useState, useEffect } from 'react';
import { Login } from './components/Login';
import { Register, type RegisterData } from './components/Register';
import { SignupMethod } from './components/SignupMethod';
import { RegisterProfile } from './components/RegisterProfile';
import { Home } from './components/Home';
import { Profile } from './components/Profile';
import { Publish } from './components/Publish';
import { PublishNew } from './components/PublishNew';
import { Reader } from './components/Reader';
import { Explore } from './components/Explore';
import { Search } from './components/Search';
import { Stories } from './components/Stories';
import { WorkDetail } from './components/WorkDetail';
import { Messages } from './components/Messages';
import { ChatWindow } from './components/ChatWindow';
import { Notifications } from './components/Notifications';
import { EditProfile } from './components/EditProfile';
import { ShareProfile } from './components/ShareProfile';
import { Settings } from './components/Settings';
import { Toaster } from 'sonner';
import {
  registerUser,
  loginUser,
  fetchCurrentUser,
  fetchUserProfile,
  updateUserProfile,
  saveSettings,
  fetchSettings,
  createWork,
  updateWork,
  createPost,
  createEvent,
  createOpportunity,
  recordWorkView,
  setAuthToken
} from './services/api';

export type UserType = 'artist' | 'fan';
export type Screen = 'projects' | 'colab' | 'journey' | 'login' | 'register' | 'signupMethod' | 'registerProfile' | 'home' | 'profile' | 'viewProfile' | 'publish' | 'reader' | 'explore' | 'search' | 'stories' | 'workDetail' | 'messages' | 'chatWindow' | 'notifications' | 'editProfile' | 'shareProfile' | 'settings';


export interface User {
  id: string;
  name: string; // Nome artístico
  realName?: string; // Nome real (opcional)
  username: string;
  email?: string;
  type: UserType;
  avatar: string;
  banner?: string;
  bio?: string;
  location: string;
  followers: number;
  following?: number; // Adicionado
  views: number;
  works: number;
  posts?: number; // Adicionado para postagens comuns
  // Campos adicionais de perfil
  gender?: string;
  about?: string;
  specialties?: string[];
  socialLinks?: {
    instagram?: { url: string; show: boolean };
    linkedin?: { url: string; show: boolean };
    tiktok?: { url: string; show: boolean };
    pinterest?: { url: string; show: boolean };
  };
}

export interface Chapter {
  id: string;
  chapterNumber: number;
  title: string;
  pages: string[]; // URLs das páginas
  publishedAt: string;
}

export interface Work {
  id: string;
  title: string;
  cover: string;
  artist: User;
  category: string;
  tags: string[];
  pages: number;
  likes: number;
  views: number;
  description?: string;
  images?: string[]; // Para obras com múltiplas páginas
  type?: 'serial' | 'post'; // Obra serializada ou post comum
  chapters?: Chapter[]; // Array de capítulos para obras serializadas
  isDraft?: boolean; // Se é rascunho
  status?: 'Em andamento' | 'Concluída' | 'Hiato'; // Status da obra
  createdAt?: string;
  updatedAt?: string; // Data da última atualização
}

export interface Post {
  id: string;
  author: User;
  content: string;
  media?: string[]; // Fotos ou vídeos (opcional)
  mediaType?: 'image' | 'video'; // Tipo de mídia
  likes: number;
  comments: number;
  createdAt: string;
  isDraft?: boolean;
}

function App() {
  const [currentScreen, setCurrentScreen] = useState<Screen>('login');
  useEffect(() => { window.scrollTo({ top: 0, left: 0, behavior: 'instant' }); }, [currentScreen]);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [selectedWork, setSelectedWork] = useState<Work | null>(null);
  const [selectedChapterIndex, setSelectedChapterIndex] = useState<number>(0);
  const [viewingProfile, setViewingProfile] = useState<User | null>(null);
  const [chatWithUser, setChatWithUser] = useState<User | null>(null);
  const [navigationTimestamp, setNavigationTimestamp] = useState<number>(Date.now());
  
  // Estados para cadastro social
  const [socialAuthData, setSocialAuthData] = useState<{
    email: string;
    provider: 'google' | 'instagram' | 'twitter';
    providerId: string;
    providerAvatar?: string;
    providerName?: string;
  } | null>(null);

  // Função helper para mudar tela e salvar no localStorage
  const changeScreen = (screen: Screen) => {
    setCurrentScreen(screen);
    setNavigationTimestamp(Date.now());
    if (currentUser) { // Só salvar se usuário estiver logado
      localStorage.setItem('axlab_current_screen', screen);
    }
  };

  // Carregar usuário salvo ao iniciar e tentar usar o token atual
  useEffect(() => {
    const initializeAuth = async () => {
      const token = localStorage.getItem('axlab_auth_token');
      if (token) {
        try {
          // Tentar restaurar a sessão com o token salvo
          setAuthToken(token);
          const userData = await fetchCurrentUser();

          const loggedUser: User = {
            id: userData.id,
            name: userData.name || userData.username,
            realName: userData.realName || '',
            username: userData.username,
            email: userData.email,
            type: userData.type || 'artist',
            avatar: userData.avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=400&h=400&fit=crop',
            banner: userData.banner || '',
            bio: userData.bio || '',
            location: userData.location || 'Salvador, BA',
            gender: userData.gender ?? undefined,
            about: userData.about ?? undefined,
            specialties: userData.specialties ?? [],
            socialLinks: userData.socialLinks ?? undefined,
            followers: userData.followers ?? 0,
            following: userData.following ?? 0,
            views: userData.views ?? 0,
            works: userData.works ?? 0,
            posts: userData.posts ?? 0,
          };

          setCurrentUser(loggedUser);
          // Tentar restaurar a tela anterior, ou ir para home
          const savedScreen = localStorage.getItem('axlab_current_screen') as Screen;
          setCurrentScreen(['home','projects','colab','journey','profile','explore','stories','search','notifications','messages'].includes(savedScreen) ? savedScreen : 'home');
        } catch (error) {
          // Token inválido ou expirado, limpar e ir para login
          console.error('Falha ao restaurar sessão:', error);
          localStorage.removeItem('axlab_auth_token');
          localStorage.removeItem('axlab_current_screen');
          setAuthToken(null);
          setCurrentScreen('login');
        }
      } else {
        // Nenhum token salvo, ir para login
        setCurrentScreen('login');
      }
    };

    initializeAuth();
  }, []);

  useEffect(() => {
    if (!currentUser) return;
    const openLink = () => {
      const id = new URLSearchParams(window.location.hash.slice(1)).get('profile');
      if (id) fetchUserProfile(id).then(profile => { setViewingProfile(profile); setCurrentScreen('viewProfile'); }).catch(() => setCurrentScreen('home'));
    };
    openLink(); window.addEventListener('hashchange', openLink);
    return () => window.removeEventListener('hashchange', openLink);
  }, [currentUser?.id]);

  const handleRegister = async (userData: RegisterData) => {
    const body = {
      email: userData.email,
      password: userData.password,
      artist_name: userData.artistName,
      username: userData.username.replace(/^@/, ''),
      user_type: userData.userType,
      provider: userData.provider,
      provider_id: userData.providerId,
    };

    await registerUser(body);
    setCurrentScreen('login');
  };

  const handleLogin = async (email: string, password: string) => {
    const data = await loginUser(email, password);
    const userData = data.user;

    const loggedUser: User = {
      id: userData.id,
      name: userData.name || userData.username,
      realName: userData.realName || '',
      username: userData.username,
      email: userData.email || email,
      type: userData.type || 'artist',
      avatar: userData.avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=400&h=400&fit=crop',
      banner: userData.banner || '',
      bio: userData.bio || '',
      location: userData.location || 'Salvador, BA',
      gender: userData.gender ?? undefined,
      about: userData.about ?? undefined,
      specialties: userData.specialties ?? [],
      socialLinks: userData.socialLinks ?? undefined,
      followers: userData.followers ?? 0,
      following: userData.following ?? 0,
      views: userData.views ?? 0,
      works: userData.works ?? 0,
      posts: userData.posts ?? 0,
    };

    setAuthToken(data.token);
    setCurrentUser(loggedUser);
    changeScreen('home');
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setAuthToken(null);
    setCurrentScreen('login');
  };

  const handleNavigate = (screen: Screen) => {
    if (screen === 'profile') {
      // Sempre mostrar o perfil do usuário logado
      setViewingProfile(null);
      changeScreen('profile');
    } else {
      changeScreen(screen);
    }
  };

  const handleViewProfile = (user: User) => {
    // Ver perfil de outro usuário
    setViewingProfile(user);
    changeScreen('viewProfile');
  };

  const handleViewWork = (work: Work) => {
    setSelectedWork(work);
    changeScreen('workDetail');
  };

  const handleReadWork = async (work: Work, chapterIndex: number = 0) => {
    setSelectedWork(work);
    setSelectedChapterIndex(chapterIndex);
    setCurrentScreen('reader');

    if (!currentUser || currentUser.id === work.artist.id) {
      return;
    }

    try {
      const updatedWork = await recordWorkView(work.id);
      setSelectedWork(updatedWork);
    } catch (error) {
      console.error('Erro ao registrar visualização da obra:', error);
    }
  };

  const handlePublishWork = async (workData: Partial<Work>) => {
    if (!currentUser) return;

    try {
      const createdWork = await createWork({
        title: workData.title,
        cover: workData.cover,
        category: workData.category,
        tags: workData.tags,
        pages: workData.pages,
        description: workData.description,
        type: workData.type,
        status: workData.status,
        isDraft: workData.isDraft,
        chapters: workData.chapters
      });

      if (!workData.isDraft) {
        setCurrentUser((prev) => prev ? { ...prev, works: prev.works + 1 } : prev);
      }

      alert('Publicado com sucesso! ✨');
      setCurrentScreen('profile');
      return createdWork;
    } catch (error) {
      alert(error instanceof Error ? error.message : 'Falha ao publicar obra.');
      throw error;
    }
  };

  const handlePublish = async (data: Partial<Work> | Partial<Post>, type: 'work' | 'post') => {
    if (!currentUser) return;

    try {
      if (type === 'work') {
        await handlePublishWork(data as Partial<Work>);
        return;
      }

      const postPayload = {
        content: (data as Partial<Post>).content,
        media: (data as Partial<Post>).media,
        mediaType: (data as Partial<Post>).mediaType,
        isDraft: (data as Partial<Post>).isDraft
      };

      const created = await createPost(postPayload);

      if (!created.isDraft) {
        setCurrentUser((prev) => prev ? { ...prev, posts: (prev.posts ?? 0) + 1 } : prev);
      }

      alert('Post publicado com sucesso! ✨');
      setCurrentScreen('profile');
    } catch (error) {
      alert(error instanceof Error ? error.message : 'Falha ao publicar postagem.');
      throw error;
    }
  };

  const handleDeleteChapter = async (work: Work, chapterIndex: number) => {
    if (!currentUser || work.artist.id !== currentUser.id) {
      alert('Você não tem permissão para deletar este capítulo!');
      return;
    }

    if (!work.chapters || chapterIndex < 0 || chapterIndex >= work.chapters.length) {
      alert('Capítulo não encontrado!');
      return;
    }

    const confirmDelete = window.confirm(
      `Tem certeza que deseja deletar o Capítulo ${work.chapters[chapterIndex].chapterNumber}?\nEsta ação não pode ser desfeita.`
    );

    if (!confirmDelete) return;

    const updatedChapters = work.chapters.filter((_, index) => index !== chapterIndex);
    const renumberedChapters = updatedChapters.map((chapter, index) => ({
      ...chapter,
      chapterNumber: index + 1
    }));

    const totalPages = renumberedChapters.reduce((sum, ch) => sum + (ch.pages?.length || 0), 0);
    const updatedWork = {
      ...work,
      chapters: renumberedChapters,
      pages: totalPages,
      updatedAt: new Date().toISOString()
    };

    const result = await updateWork(work.id, {
      chapters: renumberedChapters,
      pages: totalPages,
      updatedAt: updatedWork.updatedAt
    });

    setSelectedWork(result);
    alert('Capítulo deletado com sucesso! Os capítulos foram renumerados.');
  };

  const handleBackToHome = () => {
    setCurrentScreen('home');
  };

  const handleBackToProfile = () => {
    changeScreen('profile');
  };

  const handleBackToStories = () => {
    changeScreen('stories');
  };

  const handleOpenChat = (otherUser: User) => {
    setChatWithUser(otherUser);
    changeScreen('chatWindow');
  };

  const handleBackToMessages = () => {
    changeScreen('messages');
  };

  const handleSaveProfile = async (updatedData: any) => {
    if (!currentUser) return;

    try {
      const payload = {
        username: (updatedData.username as string)?.replace(/^@/, '') ?? currentUser.username,
        artist_name: updatedData.name ?? currentUser.name,
        realName: updatedData.realName ?? currentUser.realName,
        avatar: updatedData.avatar ?? currentUser.avatar,
        banner: updatedData.banner ?? currentUser.banner,
        bio: updatedData.bio ?? currentUser.bio,
        location: updatedData.location ?? currentUser.location,
        gender: updatedData.gender ?? currentUser.gender,
        about: updatedData.about ?? currentUser.about,
        specialties: updatedData.specialties ?? currentUser.specialties,
        socialLinks: updatedData.socialLinks ?? currentUser.socialLinks
      };

      const updatedUser = await updateUserProfile(currentUser.id, payload);
      setCurrentUser(updatedUser);

      alert('Perfil atualizado com sucesso!');
      setCurrentScreen('profile');
    } catch (error) {
      alert(error instanceof Error ? error.message : 'Falha ao salvar seu perfil.');
    }
  };

  const handleSaveSettings = async (settings: any) => {
    if (!currentUser) return;

    try {
      await saveSettings(currentUser.id, settings);
      alert('Configurações salvas com sucesso!');
    } catch (error) {
      alert(error instanceof Error ? error.message : 'Falha ao salvar configurações.');
    }
  };

  return (
    <div className={currentUser ? 'reticula-app authenticated min-h-screen' : 'reticula-app min-h-screen'}>
      {currentUser && <AppBar user={currentUser} currentScreen={currentScreen} onNavigate={handleNavigate} onLogout={handleLogout}/>}
      {currentUser && ['projects','colab','journey'].includes(currentScreen) && <CreativeHub user={currentUser} screen={currentScreen as 'projects'|'colab'|'journey'} onNavigate={handleNavigate} onOpenChat={handleOpenChat} onViewWork={handleViewWork}/>}
      {currentScreen === 'login' && (
        <Login 
          onLogin={handleLogin} 
          onRegister={() => setCurrentScreen('register')}
        />
      )}
      {currentScreen === 'signupMethod' && (
        <SignupMethod 
          onSelectEmail={() => setCurrentScreen('register')}
          onSelectSocial={(provider, data) => {
            setSocialAuthData({
              email: data.email,
              provider,
              providerId: data.id,
              providerAvatar: data.avatar,
              providerName: data.name
            });
            setCurrentScreen('registerProfile');
          }}
          onBackToLogin={() => setCurrentScreen('login')}
        />
      )}
      {currentScreen === 'registerProfile' && socialAuthData && (
        <RegisterProfile 
          email={socialAuthData.email}
          provider={socialAuthData.provider}
          providerId={socialAuthData.providerId}
          providerAvatar={socialAuthData.providerAvatar}
          providerName={socialAuthData.providerName}
          onRegister={handleRegister}
          onBack={() => setCurrentScreen('signupMethod')}
          onRegisterSuccess={() => setCurrentScreen('login')}
        />
      )}
      {currentScreen === 'register' && (
        <Register 
          onRegister={handleRegister} 
          onBackToLogin={() => setCurrentScreen('login')}
        />
      )}
      {currentScreen === 'home' && currentUser && (
        <Home 
          user={currentUser} 
          onNavigate={handleNavigate}
          onViewWork={handleViewWork}
          onViewProfile={handleViewProfile}
        />
      )}
      {currentScreen === 'profile' && currentUser && (
        <Profile 
          key={`profile-${currentUser.id}-${navigationTimestamp}`}
          user={currentUser}
          currentUser={currentUser}
          onNavigate={handleNavigate}
          onViewWork={handleViewWork}
          onBack={handleBackToHome}
          onLogout={handleLogout}
          onOpenChat={handleOpenChat}
        />
      )}
      {currentScreen === 'viewProfile' && viewingProfile && currentUser && (
        <Profile 
          key={`viewProfile-${viewingProfile.id}-${navigationTimestamp}`}
          user={viewingProfile}
          currentUser={currentUser}
          onNavigate={handleNavigate}
          onViewWork={handleViewWork}
          onBack={handleBackToHome}
          onLogout={handleLogout}
          onOpenChat={handleOpenChat}
        />
      )}
      {currentScreen === 'publish' && currentUser && (
        <PublishNew 
          user={currentUser}
          onNavigate={handleNavigate}
          onBack={handleBackToHome}
          onPublish={handlePublish}
        />
      )}
      {currentScreen === 'workDetail' && selectedWork && currentUser && (
        <WorkDetail 
          work={selectedWork}
          currentUserId={currentUser.id}
          onNavigate={handleNavigate}
          onBack={handleBackToStories}
          onStartReading={handleReadWork}
          onViewProfile={() => handleViewProfile(selectedWork.artist)}
          onDeleteChapter={handleDeleteChapter}
        />
      )}
      {currentScreen === 'reader' && selectedWork && currentUser && (
        <Reader 
          work={selectedWork}
          onNavigate={handleNavigate}
          onBack={handleBackToStories}
          initialChapterIndex={selectedChapterIndex}
          currentUser={currentUser}
        />
      )}
      {currentScreen === 'explore' && currentUser && (
        <Explore 
          user={currentUser}
          onNavigate={handleNavigate}
          onViewProfile={handleViewProfile}
        />
      )}
      {currentScreen === 'search' && currentUser && (
        <Search 
          key={`search-${navigationTimestamp}`}
          user={currentUser}
          onNavigate={handleNavigate}
          onViewWork={handleViewWork}
          onViewProfile={handleViewProfile}
        />
      )}
      {currentScreen === 'stories' && currentUser && (
        <Stories 
          user={currentUser}
          onNavigate={handleNavigate}
          onViewWork={handleViewWork}
        />
      )}
      {currentScreen === 'messages' && currentUser && (
        <Messages 
          user={currentUser}
          onNavigate={handleNavigate}
          onOpenChat={handleOpenChat}
        />
      )}
      {currentScreen === 'chatWindow' && currentUser && chatWithUser && (
        <ChatWindow 
          currentUser={currentUser}
          otherUser={chatWithUser}
          onBack={handleBackToMessages}
        />
      )}
      {currentScreen === 'notifications' && currentUser && (
        <Notifications 
          user={currentUser}
          onNavigate={handleNavigate}
        />
      )}
      {currentScreen === 'editProfile' && currentUser && (
        <EditProfile 
          user={currentUser}
          onSave={handleSaveProfile}
          onBack={handleBackToProfile}
        />
      )}
      {currentScreen === 'shareProfile' && currentUser && (
        <ShareProfile 
          user={currentUser}
          onBack={handleBackToProfile}
        />
      )}
      {currentScreen === 'settings' && currentUser && (
        <Settings 
          user={currentUser}
          onSave={handleSaveSettings}
          onBack={handleBackToProfile}
          onLogout={handleLogout}
        />
      )}
      <Toaster />
    </div>
  );
}

export default App;
