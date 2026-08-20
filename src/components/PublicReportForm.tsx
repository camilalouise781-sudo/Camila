import React, { useState, useRef } from 'react';
import { 
  ShieldAlert, 
  Calendar, 
  Clock, 
  MapPin, 
  FileText, 
  Camera, 
  UploadCloud, 
  X, 
  UserCheck, 
  UserX, 
  Send, 
  Sparkles, 
  CheckCircle2, 
  Copy, 
  Search,
  Building2,
  Zap,
  Factory,
  Info,
  Mic,
  MicOff,
  HeartHandshake
} from 'lucide-react';
import { CATEGORIES_LIST, QUALITY_TIPS, PLANT_UNITS, COMMON_SECTOR_SUGGESTIONS } from '../mockData';
import { Occurrence, OccurrenceCategory, PlantUnit } from '../types';
import { createOccurrence } from '../services/storageService';
import { PotencialLogo } from './PotencialLogo';
import confetti from 'canvas-confetti';

interface PublicReportFormProps {
  onOccurrenceCreated: (occurrence: Occurrence) => void;
  onNavigateToLookup: (protocolNumber: string) => void;
}

export const PublicReportForm: React.FC<PublicReportFormProps> = ({
  onOccurrenceCreated,
  onNavigateToLookup
}) => {
  // Current date and time defaults
  const now = new Date();
  const defaultDate = now.toISOString().slice(0, 10);
  const defaultTime = now.toTimeString().slice(0, 5);

  const [date, setDate] = useState(defaultDate);
  const [time, setTime] = useState(defaultTime);
  const [unit, setUnit] = useState<PlantUnit>('Esmagadora');
  const [sector, setSector] = useState('');
  const [category, setCategory] = useState<OccurrenceCategory>('BPF');
  const [contaminationType, setContaminationType] = useState<'Física' | 'Química' | 'Biológica' | 'Alergênica'>('Física');
  const [description, setDescription] = useState('');
  const [photoUrl, setPhotoUrl] = useState<string | undefined>(undefined);
  const [photoName, setPhotoName] = useState<string>('');
  const [photoCapturedAt, setPhotoCapturedAt] = useState<string | undefined>(undefined);
  const [photoSource, setPhotoSource] = useState<'camera' | 'galeria'>('camera');
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [reporterName, setReporterName] = useState('');
  const [reporterEmail, setReporterEmail] = useState('');
  
  // Voice Input State
  const [isRecordingVoice, setIsRecordingVoice] = useState(false);
  const recognitionRef = useRef<any>(null);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedOccurrence, setSubmittedOccurrence] = useState<Occurrence | null>(null);
  const [copiedProtocol, setCopiedProtocol] = useState(false);

  const cameraInputRef = useRef<HTMLInputElement | null>(null);
  const galleryInputRef = useRef<HTMLInputElement | null>(null);

  // Toggle Voice Dictation
  const toggleVoiceRecording = () => {
    if (isRecordingVoice) {
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
      setIsRecordingVoice(false);
      return;
    }

    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert('Seu navegador não suporta reconhecimento de voz nativo. Você pode digitar diretamente no campo.');
      return;
    }

    try {
      const recognition = new SpeechRecognition();
      recognition.lang = 'pt-BR';
      recognition.continuous = true;
      recognition.interimResults = true;

      recognition.onstart = () => {
        setIsRecordingVoice(true);
      };

      recognition.onresult = (event: any) => {
        let transcript = '';
        for (let i = event.resultIndex; i < event.results.length; i++) {
          transcript += event.results[i][0].transcript;
        }
        if (transcript.trim()) {
          setDescription((prev) => (prev ? `${prev} ${transcript}` : transcript));
        }
      };

      recognition.onerror = () => {
        setIsRecordingVoice(false);
      };

      recognition.onend = () => {
        setIsRecordingVoice(false);
      };

      recognitionRef.current = recognition;
      recognition.start();
    } catch (err) {
      console.error('Speech recognition error:', err);
      setIsRecordingVoice(false);
    }
  };

  // Helper to format date & time nicely (e.g. 20/08/2026 às 15:32:10)
  const formatTimestamp = (d: Date) => {
    const pad = (n: number) => String(n).padStart(2, '0');
    const day = pad(d.getDate());
    const month = pad(d.getMonth() + 1);
    const year = d.getFullYear();
    const hours = pad(d.getHours());
    const minutes = pad(d.getMinutes());
    const seconds = pad(d.getSeconds());
    return `${day}/${month}/${year} às ${hours}:${minutes}:${seconds}`;
  };

  // Handle Photo File Upload (Camera or Gallery)
  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>, source: 'camera' | 'galeria') => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      alert('A imagem é muito grande. Por favor selecione uma imagem com até 5MB.');
      return;
    }

    const captureTime = new Date();
    const timestampStr = formatTimestamp(captureTime);

    setPhotoName(file.name);
    setPhotoCapturedAt(timestampStr);
    setPhotoSource(source);

    const reader = new FileReader();
    reader.onload = (event) => {
      if (event.target?.result) {
        setPhotoUrl(event.target.result as string);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleRemovePhoto = () => {
    setPhotoUrl(undefined);
    setPhotoName('');
    setPhotoCapturedAt(undefined);
    if (cameraInputRef.current) {
      cameraInputRef.current.value = '';
    }
    if (galleryInputRef.current) {
      galleryInputRef.current.value = '';
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!sector.trim()) {
      alert('Por favor, informe o local, setor ou equipamento onde ocorreu o desvio.');
      return;
    }

    if (!description.trim()) {
      alert('Por favor, descreva detalhadamente a ocorrência.');
      return;
    }

    if (!isAnonymous && !reporterName.trim()) {
      alert('Por favor, informe seu nome ou selecione a opção "Quero permanecer anônimo".');
      return;
    }

    setIsSubmitting(true);

    try {
      const created = createOccurrence({
        date,
        time,
        unit,
        sector: sector.trim(),
        category,
        contaminationType: category === 'Contaminação' ? contaminationType : undefined,
        description: description.trim(),
        photoUrl,
        photoCapturedAt,
        photoSource,
        isAnonymous,
        reporterName: isAnonymous ? undefined : reporterName.trim(),
        reporterEmail: isAnonymous ? undefined : reporterEmail.trim()
      });

      // Confetti celebration
      try {
        confetti({
          particleCount: 80,
          spread: 60,
          origin: { y: 0.6 }
        });
      } catch {}

      setSubmittedOccurrence(created);
      onOccurrenceCreated(created);

      // Reset form fields
      setDescription('');
      setSector('');
      handleRemovePhoto();
      setReporterName('');
      setReporterEmail('');
      setIsAnonymous(false);
    } catch (err) {
      console.error(err);
      alert('Erro ao registrar ocorrência. Tente novamente.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedProtocol(true);
    setTimeout(() => setCopiedProtocol(false), 2500);
  };

  // Success Modal / Card after sending
  if (submittedOccurrence) {
    return (
      <div className="max-w-2xl mx-auto py-8 px-4" id="occurrence-submitted-success">
        <div className="bg-white rounded-3xl shadow-xl border border-emerald-100 p-6 sm:p-10 text-center animate-in fade-in zoom-in-95 duration-300">
          
          <div className="flex justify-center mb-4">
            <PotencialLogo variant="horizontal" size="md" />
          </div>

          <div className="w-16 h-16 rounded-2xl bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto mb-4 ring-8 ring-emerald-50">
            <CheckCircle2 className="w-10 h-10" />
          </div>

          <h2 className="text-2xl sm:text-3xl font-black text-zinc-900 mb-2 font-display">
            Ocorrência Registrada com Sucesso!
          </h2>

          <p className="text-zinc-600 text-xs sm:text-sm max-w-md mx-auto mb-6">
            Sua contribuição é fundamental para o fortalecimento das <strong>Boas Práticas de Fabricação (BPF)</strong>, <strong>Segurança Alimentar</strong> e <strong>Garantia da Qualidade</strong> na <strong>Potencial Agro</strong>.
          </p>

          {/* Protocol Card */}
          <div className="bg-gradient-to-b from-emerald-50/80 to-teal-50/50 border-2 border-dashed border-emerald-300 rounded-2xl p-6 mb-6 max-w-md mx-auto">
            <span className="text-xs uppercase tracking-wider font-bold text-emerald-800 block mb-1">
              Número de Protocolo Único de Rastreabilidade
            </span>
            <div className="flex items-center justify-center gap-3 my-3">
              <span className="text-2xl sm:text-3xl font-black text-emerald-950 font-mono tracking-tight bg-white px-4 py-1.5 rounded-xl border border-emerald-200 shadow-xs">
                {submittedOccurrence.protocolNumber}
              </span>
              <button
                type="button"
                id="copy-protocol-btn"
                onClick={() => copyToClipboard(submittedOccurrence.protocolNumber)}
                className="p-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white transition-colors shadow-xs"
                title="Copiar número de protocolo"
              >
                {copiedProtocol ? <CheckCircle2 className="w-5 h-5" /> : <Copy className="w-5 h-5" />}
              </button>
            </div>
            <div className="text-xs text-emerald-800 font-medium space-y-1">
              <p>Unidade: <strong>{submittedOccurrence.unit}</strong> • Local: <strong>{submittedOccurrence.sector}</strong></p>
              <p className="text-emerald-700 text-[11px]">Guarde este protocolo para acompanhar o parecer da equipe de Garantia da Qualidade.</p>
            </div>
          </div>

          {/* Actions */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
            <button
              type="button"
              id="track-this-occurrence-btn"
              onClick={() => onNavigateToLookup(submittedOccurrence.protocolNumber)}
              className="w-full sm:w-auto flex items-center justify-center gap-2 px-6 py-3 rounded-2xl bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs sm:text-sm shadow-md transition-all cursor-pointer"
            >
              <Search className="w-4 h-4" />
              <span>Acompanhar Esta Ocorrência</span>
            </button>

            <button
              type="button"
              id="report-another-btn"
              onClick={() => setSubmittedOccurrence(null)}
              className="w-full sm:w-auto flex items-center justify-center gap-2 px-6 py-3 rounded-2xl bg-zinc-100 hover:bg-zinc-200 text-zinc-700 font-bold text-xs sm:text-sm transition-all cursor-pointer"
            >
              <Sparkles className="w-4 h-4 text-emerald-600" />
              <span>Registrar Outro Relato</span>
            </button>
          </div>

        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto py-2 sm:py-6" id="public-report-container">
      
      {/* Intro Header Banner with Potencial Agro Branding */}
      <div className="bg-gradient-to-br from-zinc-950 via-slate-900 to-emerald-950 rounded-3xl p-6 sm:p-8 text-white shadow-xl mb-6 relative overflow-hidden border border-emerald-900/40">
        <div className="absolute top-0 right-0 -mt-8 -mr-8 w-64 h-64 bg-emerald-600/10 rounded-full blur-3xl pointer-events-none" />
        
        <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-2.5 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/20 text-xs font-bold text-emerald-300 border border-emerald-500/30 backdrop-blur-xs">
              <ShieldAlert className="w-3.5 h-3.5 text-emerald-400" />
              <span>Canal Aberto • BPF & Inocuidade dos Alimentos</span>
            </div>

            <h1 className="text-2xl sm:text-3xl md:text-4xl font-black tracking-tight font-display">
              Relatar Ocorrência ou Desvio de Qualidade
            </h1>

            <p className="text-zinc-300 text-xs sm:text-sm leading-relaxed">
              Viu algum desvio de BPF, contaminação de grãos/farelo, falha de higienização ou anomalia de processo? 
              Registre abaixo com facilidade. <strong>Não é necessário fazer login</strong> e você pode optar pelo anonimato.
            </p>
          </div>

          <div className="bg-white/10 backdrop-blur-md p-4 rounded-2xl border border-white/15 shrink-0 hidden sm:flex flex-col items-center text-center">
            <PotencialLogo variant="horizontal" size="sm" className="bg-white px-2 py-1.5 rounded-lg" />
            <span className="text-[10px] font-bold text-emerald-300 mt-1.5 uppercase tracking-wider">
              Garantia da Qualidade
            </span>
          </div>
        </div>
      </div>

      {/* Manifesto da Cultura Não-Punitiva & Justa */}
      <div className="bg-gradient-to-r from-emerald-50 via-teal-50 to-white rounded-3xl p-5 border border-emerald-200 shadow-xs mb-6 flex items-start gap-3.5">
        <div className="w-10 h-10 rounded-2xl bg-emerald-700 text-white flex items-center justify-center shrink-0 shadow-xs">
          <HeartHandshake className="w-5 h-5" />
        </div>
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <h2 className="text-xs sm:text-sm font-bold text-emerald-950">
              Cultura Justa: Ambiente 100% Orientativo & Não-Punitivo
            </h2>
            <span className="px-2 py-0.5 rounded-full bg-emerald-200/70 text-emerald-900 text-[10px] font-bold">
              Diretriz Potencial Agro
            </span>
          </div>
          <p className="text-xs text-emerald-900/80 leading-relaxed">
            Na <strong>Potencial Agro</strong>, apontar desvios e oportunidades de melhoria é encorajado e reconhecido. Este canal visa proteger nossos grãos, farelos e biodiesel por meio de orientações construtivas e apoio à operação.
          </p>
        </div>
      </div>

      {/* Main Form */}
      <form onSubmit={handleSubmit} className="bg-white rounded-3xl shadow-sm border border-zinc-200 p-6 sm:p-8 space-y-8" id="report-form">
        
        {/* Section 1: Unidade, Data, Hora e Local Escrito */}
        <div>
          <h2 className="text-base font-bold text-zinc-900 mb-4 flex items-center gap-2 pb-2 border-b border-zinc-100">
            <span className="w-6 h-6 rounded-lg bg-emerald-100 text-emerald-700 text-xs font-bold flex items-center justify-center">1</span>
            Unidade e Local da Ocorrência
          </h2>

          {/* Seleção da Unidade Operacional */}
          <div className="mb-5">
            <label className="block text-xs font-semibold text-zinc-700 mb-2">
              Selecione a Unidade Operacional *
            </label>
            <div className="grid grid-cols-3 gap-3">
              {(['Esmagadora', 'Biodiesel', 'Outro'] as const).map((u) => {
                const isSelected = unit === u;
                return (
                  <button
                    type="button"
                    key={u}
                    id={`unit-btn-${u.toLowerCase()}`}
                    onClick={() => setUnit(u)}
                    className={`py-3 px-3 sm:px-4 rounded-2xl border text-center transition-all flex flex-col sm:flex-row items-center justify-center gap-2 cursor-pointer ${
                      isSelected
                        ? 'border-emerald-600 bg-emerald-50 text-emerald-950 font-bold ring-2 ring-emerald-500 shadow-xs'
                        : 'border-zinc-200 hover:border-zinc-300 hover:bg-zinc-50 text-zinc-700 bg-white font-medium'
                    }`}
                  >
                    {u === 'Esmagadora' && <Building2 className={`w-4 h-4 ${isSelected ? 'text-emerald-700' : 'text-zinc-500'}`} />}
                    {u === 'Biodiesel' && <Zap className={`w-4 h-4 ${isSelected ? 'text-amber-600' : 'text-zinc-500'}`} />}
                    {u === 'Outro' && <Factory className={`w-4 h-4 ${isSelected ? 'text-blue-600' : 'text-zinc-500'}`} />}
                    <span className="text-xs sm:text-sm">{u}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            
            {/* Data */}
            <div>
              <label htmlFor="report-date" className="block text-xs font-semibold text-zinc-700 mb-1.5 flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-zinc-500" />
                Data da Ocorrência *
              </label>
              <input
                type="date"
                id="report-date"
                required
                value={date}
                max={defaultDate}
                onChange={(e) => setDate(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-zinc-300 focus:ring-2 focus:ring-emerald-500 focus:outline-hidden text-xs sm:text-sm text-zinc-900 bg-white"
              />
            </div>

            {/* Hora */}
            <div>
              <label htmlFor="report-time" className="block text-xs font-semibold text-zinc-700 mb-1.5 flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-zinc-500" />
                Hora aproximada *
              </label>
              <input
                type="time"
                id="report-time"
                required
                value={time}
                onChange={(e) => setTime(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-zinc-300 focus:ring-2 focus:ring-emerald-500 focus:outline-hidden text-xs sm:text-sm text-zinc-900 bg-white"
              />
            </div>

            {/* Local / Setor livre para o usuário digitar */}
            <div>
              <label htmlFor="report-sector" className="block text-xs font-semibold text-zinc-700 mb-1.5 flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-zinc-500" />
                Local / Setor / Equipamento *
              </label>
              <input
                type="text"
                id="report-sector"
                required
                list="sector-suggestions"
                value={sector}
                onChange={(e) => setSector(e.target.value)}
                placeholder="Ex: Moega 02, Linha do Farelo, Silo 4, DT..."
                className="w-full px-3.5 py-2.5 rounded-xl border border-zinc-300 focus:ring-2 focus:ring-emerald-500 focus:outline-hidden text-xs sm:text-sm text-zinc-900 bg-white placeholder:text-zinc-400"
              />
              <datalist id="sector-suggestions">
                {COMMON_SECTOR_SUGGESTIONS.map((s) => (
                  <option key={s} value={s} />
                ))}
              </datalist>
              <span className="text-[11px] text-zinc-500 block mt-1">
                Digite livremente como você chama o local ou escolha das sugestões
              </span>
            </div>

          </div>
        </div>

        {/* Section 2: Categoria da Ocorrência */}
        <div>
          <div className="flex items-center justify-between mb-3 pb-2 border-b border-zinc-100">
            <h2 className="text-base font-bold text-zinc-900 flex items-center gap-2">
              <span className="w-6 h-6 rounded-lg bg-emerald-100 text-emerald-700 text-xs font-bold flex items-center justify-center">2</span>
              Categoria de BPF & Segurança Alimentar *
            </h2>
            <span className="text-xs text-zinc-500">Selecione o tipo de desvio</span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2.5">
            {CATEGORIES_LIST.map((cat) => {
              const isSelected = category === cat.id;
              return (
                <button
                  type="button"
                  key={cat.id}
                  id={`cat-btn-${cat.id.toLowerCase().replace(/\s+/g, '-')}`}
                  onClick={() => setCategory(cat.id)}
                  className={`p-3 rounded-2xl text-left border transition-all flex flex-col justify-between cursor-pointer ${
                    isSelected
                      ? 'border-emerald-600 bg-emerald-50/80 ring-2 ring-emerald-500 shadow-xs'
                      : 'border-zinc-200 hover:border-zinc-300 hover:bg-zinc-50/80 bg-white'
                  }`}
                >
                  <div>
                    <span className={`text-xs font-bold block ${isSelected ? 'text-emerald-900' : 'text-zinc-800'}`}>
                      {cat.label}
                    </span>
                    <span className="text-[11px] text-zinc-500 line-clamp-2 mt-0.5 leading-tight">
                      {cat.description}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Sub-classification if "Contaminação" */}
          {category === 'Contaminação' && (
            <div className="mt-4 p-4 rounded-2xl bg-amber-50 border border-amber-200">
              <label className="block text-xs font-bold text-amber-900 mb-2">
                Tipo específico de perigo de contaminação (HACCP / GMP+):
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {(['Física', 'Química', 'Biológica', 'Alergênica'] as const).map((type) => (
                  <button
                    type="button"
                    key={type}
                    onClick={() => setContaminationType(type)}
                    className={`px-3 py-2 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
                      contaminationType === type
                        ? 'bg-amber-600 text-white border-amber-700 shadow-xs'
                        : 'bg-white text-amber-900 border-amber-200 hover:bg-amber-100/60'
                    }`}
                  >
                    {type}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Section 3: Descrição e Foto Opcional */}
        <div>
          <h2 className="text-base font-bold text-zinc-900 mb-4 flex items-center gap-2 pb-2 border-b border-zinc-100">
            <span className="w-6 h-6 rounded-lg bg-emerald-100 text-emerald-700 text-xs font-bold flex items-center justify-center">3</span>
            Descrição dos Fatos e Evidências
          </h2>

          <div className="space-y-4">
            
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label htmlFor="report-description" className="block text-xs font-semibold text-zinc-700">
                  O que aconteceu? Descreva em detalhes *
                </label>

                {/* Botão de Ditado por Voz para o Operador */}
                <button
                  type="button"
                  onClick={toggleVoiceRecording}
                  className={`flex items-center gap-1.5 px-2.5 py-1 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                    isRecordingVoice
                      ? 'bg-rose-600 text-white animate-pulse shadow-xs'
                      : 'bg-zinc-100 hover:bg-zinc-200 text-zinc-700'
                  }`}
                  title="Fale no microfone para ditar o relato sem precisar digitar tudo"
                >
                  {isRecordingVoice ? (
                    <>
                      <MicOff className="w-3.5 h-3.5" />
                      <span>Ouvindo... Toque para parar</span>
                    </>
                  ) : (
                    <>
                      <Mic className="w-3.5 h-3.5 text-emerald-600" />
                      <span>Ditar por Voz</span>
                    </>
                  )}
                </button>
              </div>

              <textarea
                id="report-description"
                required
                rows={4}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Exemplo: Durante o descarregamento na Moega 02, notamos uma lona rasgada com infiltração de água e resíduos de poeira na esteira transportadora..."
                className="w-full px-4 py-3 rounded-2xl border border-zinc-300 focus:ring-2 focus:ring-emerald-500 focus:outline-hidden text-xs sm:text-sm text-zinc-900 placeholder:text-zinc-400 bg-white"
              />
            </div>

            {/* Foto Opcional com Câmera ou Galeria e Registro de Data/Hora */}
            <div>
              <label className="block text-xs font-semibold text-zinc-700 mb-1.5 flex items-center justify-between">
                <span className="flex items-center gap-1.5">
                  <Camera className="w-3.5 h-3.5 text-emerald-600" />
                  Foto ou Evidência Visual (Câmera ou Galeria)
                </span>
                <span className="text-[11px] text-zinc-500">Registra data e hora automaticamente</span>
              </label>

              {photoUrl ? (
                <div className="relative rounded-2xl border border-zinc-200 overflow-hidden bg-zinc-900 max-w-md shadow-sm">
                  <img
                    src={photoUrl}
                    alt="Evidência da ocorrência"
                    className="w-full h-56 object-cover opacity-90"
                  />
                  
                  {/* Timestamp & Source Overlay Banner */}
                  <div className="absolute top-2.5 left-2.5 right-2.5 flex items-center justify-between pointer-events-none">
                    <div className="bg-black/80 backdrop-blur-md px-2.5 py-1 rounded-lg text-[11px] font-medium text-emerald-300 border border-white/20 flex items-center gap-1.5 shadow-sm">
                      <Clock className="w-3 h-3 text-emerald-400" />
                      <span>{photoCapturedAt || 'Data/Hora registrada'}</span>
                    </div>

                    <div className="bg-black/80 backdrop-blur-md px-2.5 py-1 rounded-lg text-[11px] font-bold text-white border border-white/20 flex items-center gap-1 shadow-sm">
                      {photoSource === 'camera' ? (
                        <>
                          <Camera className="w-3 h-3 text-emerald-400" />
                          <span>Câmera</span>
                        </>
                      ) : (
                        <>
                          <UploadCloud className="w-3 h-3 text-blue-400" />
                          <span>Galeria</span>
                        </>
                      )}
                    </div>
                  </div>

                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 via-black/50 to-transparent flex items-center justify-between p-3.5">
                    <div className="min-w-0 pr-2">
                      <span className="text-xs font-semibold text-white truncate block">
                        {photoName || 'Foto da Ocorrência'}
                      </span>
                      <span className="text-[10px] text-emerald-300 flex items-center gap-1 mt-0.5">
                        <CheckCircle2 className="w-3 h-3 text-emerald-400 shrink-0" />
                        Registro metrológico/temporal atestado
                      </span>
                    </div>
                    <button
                      type="button"
                      id="remove-photo-btn"
                      onClick={handleRemovePhoto}
                      className="px-3 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold flex items-center gap-1.5 shadow-md transition-colors cursor-pointer shrink-0"
                    >
                      <X className="w-3.5 h-3.5" />
                      <span>Remover</span>
                    </button>
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {/* Botão Tirar Foto pelo Celular */}
                  <button
                    type="button"
                    id="btn-take-photo-camera"
                    onClick={() => cameraInputRef.current?.click()}
                    className="p-4 rounded-2xl border-2 border-dashed border-emerald-300 hover:border-emerald-500 bg-emerald-50/40 hover:bg-emerald-50 text-left transition-all group cursor-pointer flex items-center gap-3.5 shadow-xs"
                  >
                    <div className="w-11 h-11 rounded-xl bg-emerald-600 text-white flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform shadow-xs">
                      <Camera className="w-5 h-5" />
                    </div>
                    <div>
                      <span className="text-xs font-bold text-emerald-950 block">
                        Tirar Foto com a Câmera
                      </span>
                      <span className="text-[11px] text-emerald-700 block mt-0.5">
                        Abre a câmera do celular com data e hora
                      </span>
                    </div>
                  </button>

                  {/* Botão Buscar na Galeria / Arquivos */}
                  <button
                    type="button"
                    id="btn-upload-photo-gallery"
                    onClick={() => galleryInputRef.current?.click()}
                    className="p-4 rounded-2xl border-2 border-dashed border-zinc-300 hover:border-zinc-400 bg-zinc-50 hover:bg-zinc-100/80 text-left transition-all group cursor-pointer flex items-center gap-3.5"
                  >
                    <div className="w-11 h-11 rounded-xl bg-zinc-700 text-white flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform shadow-xs">
                      <UploadCloud className="w-5 h-5" />
                    </div>
                    <div>
                      <span className="text-xs font-bold text-zinc-900 block">
                        Buscar na Galeria / Arquivo
                      </span>
                      <span className="text-[11px] text-zinc-500 block mt-0.5">
                        Escolher imagem do rolo da câmera ou PC
                      </span>
                    </div>
                  </button>

                  {/* Hidden inputs */}
                  <input
                    type="file"
                    ref={cameraInputRef}
                    accept="image/*"
                    capture="environment"
                    onChange={(e) => handlePhotoUpload(e, 'camera')}
                    className="hidden"
                  />
                  <input
                    type="file"
                    ref={galleryInputRef}
                    accept="image/*"
                    onChange={(e) => handlePhotoUpload(e, 'galeria')}
                    className="hidden"
                  />
                </div>
              )}
            </div>

          </div>
        </div>

        {/* Section 4: Identificação ou Anonimato */}
        <div>
          <h2 className="text-base font-bold text-zinc-900 mb-4 flex items-center gap-2 pb-2 border-b border-zinc-100">
            <span className="w-6 h-6 rounded-lg bg-emerald-100 text-emerald-700 text-xs font-bold flex items-center justify-center">4</span>
            Identificação do Relator
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-4">
            
            {/* Opção Identificado */}
            <button
              type="button"
              id="opt-identified-btn"
              onClick={() => setIsAnonymous(false)}
              className={`p-4 rounded-2xl text-left border flex items-start gap-3 transition-all cursor-pointer ${
                !isAnonymous
                  ? 'border-emerald-600 bg-emerald-50/80 ring-2 ring-emerald-500'
                  : 'border-zinc-200 hover:border-zinc-300 bg-white'
              }`}
            >
              <div className={`p-2 rounded-xl ${!isAnonymous ? 'bg-emerald-600 text-white' : 'bg-zinc-100 text-zinc-500'}`}>
                <UserCheck className="w-5 h-5" />
              </div>
              <div>
                <span className="text-xs font-bold text-zinc-900 block">
                  Quero me identificar
                </span>
                <span className="text-[11px] text-zinc-500 leading-tight block mt-0.5">
                  Informe seu nome para facilitar o alinhamento da equipe de Garantia da Qualidade.
                </span>
              </div>
            </button>

            {/* Opção Anônimo */}
            <button
              type="button"
              id="opt-anonymous-btn"
              onClick={() => setIsAnonymous(true)}
              className={`p-4 rounded-2xl text-left border flex items-start gap-3 transition-all cursor-pointer ${
                isAnonymous
                  ? 'border-emerald-600 bg-emerald-50/80 ring-2 ring-emerald-500'
                  : 'border-zinc-200 hover:border-zinc-300 bg-white'
              }`}
            >
              <div className={`p-2 rounded-xl ${isAnonymous ? 'bg-emerald-600 text-white' : 'bg-zinc-100 text-zinc-500'}`}>
                <UserX className="w-5 h-5" />
              </div>
              <div>
                <span className="text-xs font-bold text-zinc-900 block">
                  Quero permanecer anônimo
                </span>
                <span className="text-[11px] text-zinc-500 leading-tight block mt-0.5">
                  Nenhum dado pessoal será registrado ou exibido aos avaliadores.
                </span>
              </div>
            </button>

          </div>

          {/* Se identificado, preenche Nome e E-mail opcional */}
          {!isAnonymous && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 rounded-2xl bg-zinc-50 border border-zinc-200 animate-in fade-in duration-200">
              <div>
                <label htmlFor="reporter-name" className="block text-xs font-semibold text-zinc-700 mb-1">
                  Seu Nome Completo *
                </label>
                <input
                  type="text"
                  id="reporter-name"
                  required={!isAnonymous}
                  value={reporterName}
                  onChange={(e) => setReporterName(e.target.value)}
                  placeholder="Ex: Carlos Eduardo"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-zinc-300 text-xs sm:text-sm text-zinc-900 bg-white focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
                />
              </div>

              <div>
                <label htmlFor="reporter-email" className="block text-xs font-semibold text-zinc-700 mb-1 flex items-center justify-between">
                  <span>E-mail Corporativo (Opcional)</span>
                  <span className="text-[10px] text-zinc-500">Para receber atualizações</span>
                </label>
                <input
                  type="email"
                  id="reporter-email"
                  value={reporterEmail}
                  onChange={(e) => setReporterEmail(e.target.value)}
                  placeholder="exemplo@potencialagro.com.br"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-zinc-300 text-xs sm:text-sm text-zinc-900 bg-white focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
                />
              </div>
            </div>
          )}

        </div>

        {/* Submit Button */}
        <div className="pt-4 border-t border-zinc-200 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-xs text-zinc-500">
            <Info className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>Ao enviar, você receberá um <strong>Número de Protocolo Único</strong> imediato.</span>
          </div>

          <button
            type="submit"
            id="submit-occurrence-btn"
            disabled={isSubmitting}
            className="w-full sm:w-auto px-8 py-3.5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs sm:text-sm shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer"
          >
            {isSubmitting ? (
              <span>Registrando ocorrência...</span>
            ) : (
              <>
                <Send className="w-4 h-4" />
                <span>Enviar Ocorrência</span>
              </>
            )}
          </button>
        </div>

      </form>

      {/* Dicas Rápidas de Qualidade, BPF e Inocuidade */}
      <div className="mt-8 bg-white border border-emerald-100 rounded-3xl p-5 sm:p-6 shadow-xs">
        <div className="flex items-center gap-2.5 mb-4">
          <div className="p-2 rounded-xl bg-emerald-100 text-emerald-800">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-sm sm:text-base font-bold text-zinc-900">
              Guia Rápido: Boas Práticas de Fabricação (BPF) & Segurança Alimentar
            </h3>
            <p className="text-xs text-zinc-500">
              Orientações essenciais para preservar a inocuidade e integridade dos alimentos e farelos na Potencial Agro.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {QUALITY_TIPS.map((tip) => (
            <div
              key={tip.id}
              className="bg-emerald-50/40 hover:bg-emerald-50/80 border border-emerald-100 rounded-2xl p-4 transition-colors text-left"
            >
              <div className="flex items-center justify-between gap-2 mb-1.5">
                <span className="text-[10px] font-bold text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded-md">
                  {tip.category}
                </span>
              </div>
              <h4 className="text-xs font-bold text-zinc-900 mb-1 leading-snug">
                {tip.title}
              </h4>
              <p className="text-xs text-zinc-600 leading-relaxed">
                {tip.description}
              </p>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
};
