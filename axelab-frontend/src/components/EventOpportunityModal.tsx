import { useState } from 'react';
import { X, MapPin, Calendar, Briefcase, DollarSign, Building, Upload } from 'lucide-react';
import { toast } from 'sonner';

interface EventData {
  id: string;
  title: string;
  date: string;
  location: string;
  image: string;
  description?: string;
}

interface OpportunityData {
  id: string;
  title: string;
  type: 'Vaga' | 'Edital' | 'Concurso';
  company: string;
  deadline: string;
  description?: string;
  salary?: string;
  institution?: string;
}

interface EventOpportunityModalProps {
  isOpen: boolean;
  onClose: () => void;
  type: 'event' | 'opportunity';
  data: EventData | OpportunityData | null;
}

const formatDateString = (dateString: string) => {
  try {
    const date = new Date(dateString);
    if (Number.isNaN(date.getTime())) return dateString;
    return date.toLocaleDateString('pt-BR', { day: '2-digit', month: 'short', year: 'numeric' });
  } catch {
    return dateString;
  }
};

export function EventOpportunityModal({ isOpen, onClose, type, data }: EventOpportunityModalProps) {
  const [email, setEmail] = useState('');
  const [skills, setSkills] = useState('');
  const [portfolioFile, setPortfolioFile] = useState<File | null>(null);

  if (!isOpen || !data) return null;

  const handleConfirmPresence = () => {
    toast.success('Presença confirmada! 🎉');
    onClose();
  };

  const handleSubmitApplication = () => {
    if (!email || !skills) {
      toast.error('Preencha todos os campos obrigatórios!');
      return;
    }

    toast.success('Candidatura enviada com sucesso! ✨');
    setEmail('');
    setSkills('');
    setPortfolioFile(null);
    onClose();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setPortfolioFile(file);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto border-4 border-black shadow-2xl" style={{ boxShadow: '8px 8px 0px #B8F23D' }}>
        {/* Header */}
        <div className="sticky top-0 bg-[#B8F23D] p-4 border-b-4 border-black flex items-center justify-between">
          <h2 className="text-xl font-black text-[#171717]">
            {type === 'event' ? '🎉 Detalhes do Evento' : '💼 Detalhes da Oportunidade'}
          </h2>
          <button 
            onClick={onClose}
            className="p-2 hover:bg-black/10 rounded-full transition-all"
          >
            <X size={24} className="text-[#171717]" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          {type === 'event' ? (
            <>
              {/* Event Details */}
              <div>
                <img 
                  src={(data as EventData).image} 
                  alt={(data as EventData).title}
                  className="w-full h-48 object-cover rounded-xl border-3 border-black mb-4"
                />
                <h3 className="text-2xl font-black text-[#171717] mb-4">
                  {(data as EventData).title}
                </h3>
                <div className="space-y-3">
                  <div className="flex items-center gap-3 text-gray-700">
                    <Calendar size={20} className="text-[#E9553F]" />
                    <span className="font-semibold">{formatDateString((data as EventData).date)}</span>
                  </div>
                  <div className="flex items-center gap-3 text-gray-700">
                    <MapPin size={20} className="text-[#E9553F]" />
                    <span className="font-semibold">{(data as EventData).location}</span>
                  </div>
                </div>
                {(data as EventData).description && (
                  <p className="mt-4 text-gray-700 font-semibold">
                    {(data as EventData).description}
                  </p>
                )}
              </div>

              {/* Confirm Button */}
              <button
                onClick={handleConfirmPresence}
                className="w-full bg-[#B8F23D] text-[#171717] py-4 rounded-xl font-bold border-3 border-black hover:scale-105 transition-all shadow-md text-lg"
              >
                ✓ Confirmar Presença
              </button>
            </>
          ) : (
            <>
              {/* Opportunity Details */}
              <div>
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-16 h-16 bg-[#171717]/10 rounded-xl flex items-center justify-center border-3 border-black">
                    <Briefcase size={32} className="text-[#171717]" />
                  </div>
                  <div className="flex-1">
                    <span className={`inline-block px-3 py-1 rounded-full text-sm font-bold border-2 border-black ${
                      (data as OpportunityData).type === 'Vaga' 
                        ? 'bg-[#B8F23D] text-[#171717]'
                        : (data as OpportunityData).type === 'Edital'
                        ? 'bg-[#E9553F] text-white'
                        : 'bg-[#171717] text-white'
                    }`}>
                      {(data as OpportunityData).type}
                    </span>
                  </div>
                </div>

                <h3 className="text-2xl font-black text-[#171717] mb-2">
                  {(data as OpportunityData).title}
                </h3>

                <div className="space-y-2 mb-4">
                  <div className="flex items-center gap-3 text-gray-700">
                    <Building size={18} className="text-[#E9553F]" />
                    <span className="font-semibold">{(data as OpportunityData).company}</span>
                  </div>
                  <div className="flex items-center gap-3 text-gray-700">
                    <Calendar size={18} className="text-[#E9553F]" />
                    <span className="font-semibold">Prazo: {formatDateString((data as OpportunityData).deadline)}</span>
                  </div>
                  
                  {/* Conditional fields based on type */}
                  {(data as OpportunityData).type === 'Vaga' && (data as OpportunityData).salary && (
                    <div className="flex items-center gap-3 text-gray-700">
                      <DollarSign size={18} className="text-[#E9553F]" />
                      <span className="font-semibold">Salário: {(data as OpportunityData).salary}</span>
                    </div>
                  )}
                  
                  {((data as OpportunityData).type === 'Concurso' || (data as OpportunityData).type === 'Edital') && 
                   (data as OpportunityData).institution && (
                    <div className="flex items-center gap-3 text-gray-700">
                      <Building size={18} className="text-[#E9553F]" />
                      <span className="font-semibold">Instituição: {(data as OpportunityData).institution}</span>
                    </div>
                  )}
                </div>

                {(data as OpportunityData).description && (
                  <p className="text-gray-700 font-semibold">
                    {(data as OpportunityData).description}
                  </p>
                )}
              </div>

              {/* Application Form */}
              <div className="border-t-4 border-[#B8F23D] pt-6 space-y-4">
                <h4 className="text-lg font-black text-[#171717] mb-4">
                  📝 Formulário de Candidatura
                </h4>

                {/* Email/Phone */}
                <div>
                  <label className="block text-sm font-bold text-gray-800 mb-2">
                    📧 E-mail ou Telefone *
                  </label>
                  <input
                    type="text"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="seu@email.com ou (71) 99999-9999"
                    className="w-full px-4 py-3 border-3 border-gray-300 rounded-xl font-semibold outline-none focus:border-[#B8F23D] transition-all"
                  />
                </div>

                {/* Skills */}
                <div>
                  <label className="block text-sm font-bold text-gray-800 mb-2">
                    🎨 Habilidades *
                  </label>
                  <textarea
                    value={skills}
                    onChange={(e) => setSkills(e.target.value)}
                    placeholder="Descreva suas principais habilidades..."
                    className="w-full px-4 py-3 border-3 border-gray-300 rounded-xl font-semibold outline-none focus:border-[#B8F23D] transition-all min-h-[100px] resize-none"
                  />
                </div>

                {/* Portfolio Upload */}
                <div>
                  <label className="block text-sm font-bold text-gray-800 mb-2">
                    📁 Portfólio (Imagem ou Vídeo)
                  </label>
                  <label className="flex items-center justify-center gap-3 border-3 border-dashed border-[#171717] rounded-xl py-4 cursor-pointer hover:bg-[#171717]/10 transition-all">
                    <Upload size={20} className="text-[#171717]" />
                    <span className="font-bold text-[#171717]">
                      {portfolioFile ? portfolioFile.name : 'Upload de arquivo'}
                    </span>
                    <input 
                      type="file" 
                      accept="image/*,video/*" 
                      onChange={handleFileChange}
                      className="hidden" 
                    />
                  </label>
                </div>

                {/* Submit Button */}
                <button
                  onClick={handleSubmitApplication}
                  className="w-full bg-[#171717] text-white py-4 rounded-xl font-bold border-3 border-black hover:scale-105 transition-all shadow-md text-lg"
                >
                  ✓ Enviar Candidatura
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
