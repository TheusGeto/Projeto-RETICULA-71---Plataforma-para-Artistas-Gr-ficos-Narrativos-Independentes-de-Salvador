import React, { useState, useEffect } from 'react';
import { Eye, EyeOff, User, Mail, Lock, MapPin, Sparkles } from 'lucide-react';
import { UserType } from '../App';
import symbolLogo from '../assets/reticula-symbol.png';
import { SignupFrame } from './SignupFrame';
import { Camera, PencilRuler, BookOpen, ArrowRight } from 'lucide-react';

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
    avatar: symbolLogo,
    banner: ''
  });
  
  const [confirmPassword, setConfirmPassword] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => { window.scrollTo({top:0,behavior:'instant'}); }, [step]);

  const validateStep1 = () => {
    const newErrors: Record<string, string> = {};
    
    if (!formData.artistName.trim()) {
      newErrors.artistName = 'Nome artístico é obrigatório';
    }
    
    if (!formData.username.trim()) {
      newErrors.username = 'Nome de usuário é obrigatório';
    } else if (!/^[a-zA-Z0-9_.]{3,100}$/.test(formData.username)) {
      newErrors.username = 'Use de 3 a 100 letras, números, pontos ou sublinhados.';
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
    if (loading) return;
    if (step === 1) { handleNextStep(); return; }
    if (!validateStep1()) { setStep(1); return; }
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
      setSuccessMessage('Conta criada! Você já pode entrar com seu e-mail e senha.');
      setTimeout(() => {
        onBackToLogin();
      }, 1400);
    } catch (err) {
      setServerError(err instanceof Error ? err.message : 'Erro ao conectar com o servidor');
    } finally {
      setLoading(false);
    }
  };

  const uploadAvatar = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file=event.target.files?.[0]; if(!file)return;
    if(!['image/jpeg','image/png','image/webp'].includes(file.type)||file.size>2*1024*1024){setErrors(prev=>({...prev,avatar:'Escolha uma imagem JPG, PNG ou WebP de até 2 MB.'}));event.target.value='';return;}
    const reader=new FileReader();reader.onerror=()=>setErrors(prev=>({...prev,avatar:'Não foi possível ler a imagem.'}));reader.onload=()=>{setFormData(prev=>({...prev,avatar:String(reader.result)}));setErrors(prev=>({...prev,avatar:''}));};reader.readAsDataURL(file);
  };
  const fieldError=(name:string)=>errors[name]?<p id={'error-'+name} className="r-enroll-error" role="alert">{errors[name]}</p>:null;
  return <SignupFrame onBack={onBackToLogin} step={step}>
    <form className="r-enroll-form" onSubmit={handleSubmit} noValidate>
      {serverError&&<p className="r-alert" role="alert">{serverError}</p>}{successMessage&&<p className="r-success" role="status">{successMessage}</p>}
      {step===1?<section className="r-enroll-sheet"><header><span>01 / ACESSO</span><h3>Vamos nos conhecer.</h3><p>Os campos com * são obrigatórios.</p></header>
        <div className="r-enroll-fields">
          <label htmlFor="signup-real">Nome real <small>Opcional · não aparece no perfil público</small><input id="signup-real" autoComplete="name" value={formData.realName} onChange={e=>setFormData({...formData,realName:e.target.value})} placeholder="Como você se chama?"/></label>
          <label htmlFor="signup-name">Nome de exibição *<input id="signup-name" autoComplete="nickname" maxLength={100} value={formData.artistName} onChange={e=>setFormData({...formData,artistName:e.target.value})} aria-invalid={!!errors.artistName} aria-describedby={errors.artistName?'error-artistName':undefined} placeholder="Seu nome artístico ou como prefere ser chamado"/>{fieldError('artistName')}</label>
          <label htmlFor="signup-username">Nome de usuário *<div className="r-enroll-username"><span aria-hidden="true">@</span><input id="signup-username" autoComplete="username" maxLength={100} value={formData.username} onChange={e=>setFormData({...formData,username:e.target.value.replace('@','')})} aria-invalid={!!errors.username} aria-describedby={errors.username?'error-username':undefined} placeholder="seu.nome"/></div>{fieldError('username')}</label>
          <label htmlFor="signup-email">E-mail *<input id="signup-email" type="email" autoComplete="email" value={formData.email} onChange={e=>setFormData({...formData,email:e.target.value})} aria-invalid={!!errors.email} aria-describedby={errors.email?'error-email':undefined} placeholder="seu@email.com"/>{fieldError('email')}</label>
          <div className="r-enroll-passwords"><label htmlFor="signup-password">Senha *<div className="r-password"><input id="signup-password" type={showPassword?'text':'password'} autoComplete="new-password" value={formData.password} onChange={e=>setFormData({...formData,password:e.target.value})} placeholder="Pelo menos 6 caracteres" aria-invalid={!!errors.password} aria-describedby={errors.password?'error-password':undefined}/><button type="button" aria-label={showPassword?'Ocultar senha':'Mostrar senha'} onClick={()=>setShowPassword(!showPassword)}>{showPassword?<EyeOff size={18}/>:<Eye size={18}/>}</button></div>{fieldError('password')}</label>
          <label htmlFor="signup-confirm">Confirmar senha *<div className="r-password"><input id="signup-confirm" type={showConfirmPassword?'text':'password'} autoComplete="new-password" value={confirmPassword} onChange={e=>setConfirmPassword(e.target.value)} placeholder="Repita sua senha" aria-invalid={!!errors.confirmPassword} aria-describedby={errors.confirmPassword?'error-confirmPassword':undefined}/><button type="button" aria-label={showConfirmPassword?'Ocultar confirmação de senha':'Mostrar confirmação de senha'} onClick={()=>setShowConfirmPassword(!showConfirmPassword)}>{showConfirmPassword?<EyeOff size={18}/>:<Eye size={18}/>}</button></div>{fieldError('confirmPassword')}</label></div>
        </div><button className="r-button r-enroll-next" type="submit">Continuar para o perfil <ArrowRight size={18}/></button>
      </section>:<section className="r-enroll-sheet"><header><span>02 / IDENTIDADE</span><h3>Um perfil com a sua cara.</h3><p>Você pode ajustar estas informações depois.</p></header>
        <div className="r-enroll-profile-preview"><div className="r-portrait-frame"><img src={formData.avatar} alt="Prévia da foto de perfil"/><span>{formData.userType==='artist'?'ARTISTA':'LEITOR'}</span></div><div><h4>{formData.artistName}</h4><p>@{formData.username}</p><label className="r-enroll-upload"><Camera size={16}/> Escolher foto<input type="file" accept="image/jpeg,image/png,image/webp" onChange={uploadAvatar}/></label><small>Opcional · JPG, PNG ou WebP · até 2 MB</small>{fieldError('avatar')}</div></div>
        <fieldset className="r-enroll-role"><legend>Como você quer participar?</legend><div>{(['artist','fan'] as const).map(type=><button type="button" key={type} aria-pressed={formData.userType===type} onClick={()=>setFormData({...formData,userType:type})}>{type==='artist'?<PencilRuler size={26}/>:<BookOpen size={26}/>}<strong>{type==='artist'?'Artista':'Leitor'}</strong><small>{type==='artist'?'Crie projetos, publique obras e encontre colaboradores.':'Descubra histórias, acompanhe artistas e participe da comunidade.'}</small></button>)}</div></fieldset>
        <div className="r-enroll-fields"><label htmlFor="signup-location">Cidade / região<input id="signup-location" value={formData.location} onChange={e=>setFormData({...formData,location:e.target.value})} placeholder="Salvador, BA"/><small>Use apenas uma localização aproximada.</small></label><label htmlFor="signup-bio">Sua bio <small>Opcional</small><textarea id="signup-bio" maxLength={200} rows={3} value={formData.bio} onChange={e=>setFormData({...formData,bio:e.target.value})} placeholder="O que você cria, lê ou quer encontrar por aqui?"/><small>{formData.bio?.length||0}/200 caracteres</small></label></div>
        <div className="r-enroll-submit"><button type="button" className="r-button secondary" disabled={loading} onClick={()=>setStep(1)}>Voltar</button><button type="submit" className="r-button" disabled={loading||!!successMessage}>{loading?'Criando sua conta…':successMessage?'Conta criada':'Criar minha conta'}<ArrowRight size={18}/></button></div>
      </section>}
    </form><p className="r-enroll-login">Já faz parte da cena? <button className="r-link" onClick={onBackToLogin}>Entrar na minha conta ↗</button></p>
  </SignupFrame>;
}
