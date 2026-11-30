import { SignupFrame } from './SignupFrame';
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

export function RegisterProfile({onBack}:RegisterProfileProps) {
  return <SignupFrame onBack={onBack}><section className="r-enroll-sheet"><header><span>ACESSO / CADASTRO</span><h3>Continue com seu e-mail.</h3><p>O acesso por redes sociais ainda não está disponível. Crie sua conta com e-mail e senha para participar da Retícula 71.</p></header><button className="r-button r-enroll-next" onClick={onBack}>Ver opção de cadastro →</button></section></SignupFrame>;
}
