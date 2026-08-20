import React, { useState } from 'react';
import { 
  ShieldCheck, 
  Sparkles, 
  Microscope, 
  Truck, 
  Scale, 
  Award, 
  CheckCircle2, 
  AlertTriangle, 
  XCircle, 
  Calculator, 
  BookOpen, 
  Search, 
  Timer, 
  RefreshCw, 
  FileCheck, 
  ChevronRight, 
  ExternalLink,
  Info,
  Check,
  Zap,
  Play,
  RotateCcw
} from 'lucide-react';
import { PotencialLogo } from './PotencialLogo';
import { 
  STANDARDS_PILLARS, 
  INTERACTIVE_AUDIT_QUESTIONS, 
  STANDARDS_QUIZ 
} from '../mockData';
import { StandardType, StandardPillar } from '../types';
import confetti from 'canvas-confetti';

interface StandardsHubProps {
  onOpenReportForm?: () => void;
}

export const StandardsHub: React.FC<StandardsHubProps> = ({ onOpenReportForm }) => {
  const [activeTab, setActiveTab] = useState<'pillars' | 'audit' | 'tools' | 'quiz' | 'glossary'>('pillars');
  const [selectedStandard, setSelectedStandard] = useState<StandardType | 'ALL'>('ALL');
  const [expandedPillarId, setExpandedPillarId] = useState<string | null>('bpf-1');
  const [searchTerm, setSearchTerm] = useState('');

  // --- State for Interactive Audit Simulator ---
  const [auditStandard, setAuditStandard] = useState<StandardType>('BPF');
  const [auditAnswers, setAuditAnswers] = useState<Record<string, 'CONFORME' | 'PARCIAL' | 'NAO_CONFORME'>>({});
  const [auditFinished, setAuditFinished] = useState(false);

  // --- State for ISO 17025 Uncertainty Calculator ---
  const [uPad, setUPad] = useState<number>(0.015);
  const [uRep, setURep] = useState<number>(0.020);
  const [uRes, setURes] = useState<number>(0.005);
  const [coverageFactorK, setCoverageFactorK] = useState<number>(2); // 95.45% confidence

  // --- State for GMP+ Risk Matrix Calculator ---
  const [severity, setSeverity] = useState<number>(3); // 1 to 5
  const [probability, setProbability] = useState<number>(3); // 1 to 5

  // --- State for BPF Handwash Timer ---
  const [timerSeconds, setTimerSeconds] = useState(20);
  const [timerRunning, setTimerRunning] = useState(false);
  const [timerStep, setTimerStep] = useState(1);

  // --- State for Quiz ---
  const [currentQuizIndex, setCurrentQuizIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [quizScore, setQuizScore] = useState(0);
  const [showExplanation, setShowExplanation] = useState(false);
  const [quizCompleted, setQuizCompleted] = useState(false);
  const [userCertificateName, setUserCertificateName] = useState('');

  // Timer Effect
  React.useEffect(() => {
    let interval: any = null;
    if (timerRunning && timerSeconds > 0) {
      interval = setInterval(() => {
        setTimerSeconds((prev) => {
          if (prev <= 1) {
            setTimerRunning(false);
            try {
              confetti({ particleCount: 60, spread: 50, origin: { y: 0.7 } });
            } catch {}
            return 0;
          }
          if (prev === 15) setTimerStep(2);
          if (prev === 10) setTimerStep(3);
          if (prev === 5) setTimerStep(4);
          return prev - 1;
        });
      }, 1000);
    } else if (timerSeconds === 0) {
      setTimerRunning(false);
    }
    return () => clearInterval(interval);
  }, [timerRunning, timerSeconds]);

  // Uncertainty Calculation: u_c = sqrt(u_pad^2 + u_rep^2 + u_res^2), U = k * u_c
  const combinedUncertainty = Math.sqrt(
    Math.pow(uPad, 2) + Math.pow(uRep, 2) + Math.pow(uRes, 2)
  );
  const expandedUncertainty = combinedUncertainty * coverageFactorK;

  // GMP+ Risk calculation
  const riskScore = severity * probability;
  const getRiskClassification = (score: number) => {
    if (score >= 16) return { label: 'PCC - Ponto Crítico de Controle (Crítico)', color: 'bg-rose-500 text-white', border: 'border-rose-300', text: 'text-rose-700' };
    if (score >= 9) return { label: 'PPRO - Programa de Pré-Requisitos Operacionais', color: 'bg-amber-500 text-white', border: 'border-amber-300', text: 'text-amber-700' };
    return { label: 'PPR - Boas Práticas Gerais (Controlado por BPF)', color: 'bg-emerald-500 text-white', border: 'border-emerald-300', text: 'text-emerald-700' };
  };

  // Filter Pillars
  const filteredPillars = STANDARDS_PILLARS.filter((p) => {
    const matchesStd = selectedStandard === 'ALL' || p.standard === selectedStandard;
    const matchesSearch = 
      p.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.summary.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.code.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.keyRequirements.some((r) => r.toLowerCase().includes(searchTerm.toLowerCase()));
    return matchesStd && matchesSearch;
  });

  // Interactive Audit Questions for selected standard
  const currentAuditQuestions = INTERACTIVE_AUDIT_QUESTIONS.filter((q) => q.standard === auditStandard);

  const calculateAuditScore = () => {
    let totalMaxScore = 0;
    let earnedScore = 0;

    currentAuditQuestions.forEach((q) => {
      totalMaxScore += q.weight * 2; // Conforme = 2, Parcial = 1, Não = 0
      const ans = auditAnswers[q.id];
      if (ans === 'CONFORME') earnedScore += q.weight * 2;
      else if (ans === 'PARCIAL') earnedScore += q.weight * 1;
    });

    if (totalMaxScore === 0) return 0;
    return Math.round((earnedScore / totalMaxScore) * 100);
  };

  const handleAuditAnswer = (questionId: string, answer: 'CONFORME' | 'PARCIAL' | 'NAO_CONFORME') => {
    setAuditAnswers((prev) => ({ ...prev, [questionId]: answer }));
  };

  const handleFinishAudit = () => {
    setAuditFinished(true);
    const score = calculateAuditScore();
    if (score >= 80) {
      try {
        confetti({ particleCount: 70, spread: 60 });
      } catch {}
    }
  };

  const handleResetAudit = () => {
    setAuditAnswers({});
    setAuditFinished(false);
  };

  // Quiz Handling
  const handleSelectQuizOption = (index: number) => {
    if (selectedOption !== null) return; // Prevent change
    setSelectedOption(index);
    setShowExplanation(true);
    if (index === STANDARDS_QUIZ[currentQuizIndex].correctIndex) {
      setQuizScore((prev) => prev + 1);
      try {
        confetti({ particleCount: 30, spread: 45 });
      } catch {}
    }
  };

  const handleNextQuiz = () => {
    if (currentQuizIndex < STANDARDS_QUIZ.length - 1) {
      setCurrentQuizIndex((prev) => prev + 1);
      setSelectedOption(null);
      setShowExplanation(false);
    } else {
      setQuizCompleted(true);
      try {
        confetti({ particleCount: 100, spread: 80, origin: { y: 0.6 } });
      } catch {}
    }
  };

  const handleRestartQuiz = () => {
    setCurrentQuizIndex(0);
    setSelectedOption(null);
    setShowExplanation(false);
    setQuizScore(0);
    setQuizCompleted(false);
  };

  // Glossary Data
  const GLOSSARY_ITEMS = [
    { term: 'BPF / GMP', standard: 'BPF', def: 'Boas Práticas de Fabricação (Good Manufacturing Practices). Conjunto de procedimentos higiênico-sanitários obrigatórios para assegurar a inocuidade dos alimentos.' },
    { term: 'GMP+ FSA (Feed Safety Assurance)', standard: 'GMP_PLUS', def: 'Padrão internacional independente para segurança de alimentos de nutrição animal em toda a cadeia de suprimentos (grãos, farelos, óleos vegetais e premixes).' },
    { term: 'GMP+ FRA (Feed Responsibility Assurance)', standard: 'GMP_PLUS', def: 'Módulo de sustentabilidade e responsabilidade da GMP+ International, assegurando produção livre de desmatamento ilegal e responsabilidade socioambiental.' },
    { term: 'ISO/IEC 17025:2017', standard: 'ISO_17025', def: 'Norma internacional que estabelece os requisitos gerais para a competência, imparcialidade e operação consistente de laboratórios de ensaio e calibração.' },
    { term: 'POP / SOP', standard: 'BPF', def: 'Procedimento Operacional Padronizado. Descrição detalhada passo a passo de como realizar uma rotina produtiva, sanitária ou de calibração.' },
    { term: 'PCC (Ponto Crítico de Controle)', standard: 'GMP_PLUS', def: 'Etapa do processo no sistema HACCP/APPCC em que medidas de controle podem ser aplicadas para prevenir, eliminar ou reduzir um perigo à segurança a um nível aceitável.' },
    { term: 'Incerteza Expandida (U)', standard: 'ISO_17025', def: 'Grandeza que define um intervalo em torno do resultado de medição ($U = k \\times u_c$) para garantir que o valor verdadeiro esteja contido com nível de confiança (geralmente 95%).' },
    { term: 'Carta de Controle Shewhart', standard: 'ISO_17025', def: 'Ferramenta estatística de controle de qualidade para monitorar a estabilidade de ensaios laboratoriais ao longo do tempo através de limites de advertência e ação.' },
    { term: 'Lista IDTF', standard: 'GMP_PLUS', def: 'International Database for Transport (Feed). Base de dados que regulamenta os requisitos mínimos de limpeza e desinfecção de veículos de transporte de insumos.' },
    { term: 'Rastreabilidade Bidirecional', standard: 'GMP_PLUS', def: 'Capacidade de rastrear a história de um lote tanto para trás (origem de fornecedor/silo) quanto para frente (cliente/caminhão de entrega) em tempo recorde.' }
  ];

  return (
    <div className="space-y-6 sm:space-y-8 animate-in fade-in duration-300" id="standards-hub-container">
      
      {/* Hero Banner with Potencial Agro Corporate Branding */}
      <div className="relative overflow-hidden bg-gradient-to-br from-zinc-900 via-slate-900 to-emerald-950 text-white rounded-3xl p-6 sm:p-8 md:p-10 border border-emerald-900/50 shadow-xl">
        <div className="absolute top-0 right-0 -mt-12 -mr-12 w-96 h-96 bg-emerald-600/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-1/3 -mb-12 w-80 h-80 bg-blue-600/10 rounded-full blur-3xl pointer-events-none" />
        
        <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/20 border border-emerald-400/30 text-emerald-300 text-xs font-bold tracking-wide uppercase">
              <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
              <span>Hub de Excelência Normativa & Qualidade Potencial</span>
            </div>

            <h1 className="text-2xl sm:text-3xl md:text-4xl font-black tracking-tight text-white font-display">
              Diretrizes de <span className="text-[#00C067]">BPF</span>, <span className="text-blue-400">GMP+</span> e <span className="text-emerald-300">ISO/IEC 17025</span>
            </h1>

            <p className="text-sm sm:text-base text-zinc-300 leading-relaxed">
              Central interativa de capacitação, auto-auditoria, simuladores analíticos e procedimentos para assegurar a máxima inocuidade, rastreabilidade e excelência em toda a cadeia agroindustrial da <strong className="text-white">Potencial Agro</strong>.
            </p>

            {/* Normative Badges */}
            <div className="flex flex-wrap items-center gap-2 pt-2">
              <span className="px-3 py-1 rounded-lg bg-emerald-950/80 border border-emerald-500/40 text-emerald-300 text-xs font-bold flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                BPF / GMP
              </span>
              <span className="px-3 py-1 rounded-lg bg-blue-950/80 border border-blue-500/40 text-blue-300 text-xs font-bold flex items-center gap-1.5">
                <Truck className="w-3.5 h-3.5 text-blue-400" />
                GMP+ FSA & FRA
              </span>
              <span className="px-3 py-1 rounded-lg bg-purple-950/80 border border-purple-500/40 text-purple-300 text-xs font-bold flex items-center gap-1.5">
                <Microscope className="w-3.5 h-3.5 text-purple-400" />
                ABNT NBR ISO/IEC 17025
              </span>
            </div>
          </div>

          <div className="bg-white/10 backdrop-blur-md p-5 rounded-2xl border border-white/15 flex flex-col items-center justify-center shrink-0 self-stretch md:self-auto text-center shadow-lg">
            <PotencialLogo variant="full" size="md" className="bg-white p-3 rounded-xl shadow-md" />
            <span className="text-xs font-bold text-emerald-300 mt-2">
              Compromisso com a Inocuidade
            </span>
          </div>
        </div>
      </div>

      {/* Navigation Sub-Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none border-b border-zinc-200">
        <button
          type="button"
          onClick={() => setActiveTab('pillars')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold whitespace-nowrap transition-all ${
            activeTab === 'pillars'
              ? 'bg-emerald-600 text-white shadow-md shadow-emerald-700/20'
              : 'text-zinc-600 hover:text-zinc-900 hover:bg-zinc-100'
          }`}
        >
          <BookOpen className="w-4 h-4" />
          <span>Pilares & Requisitos Normativos</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('audit')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold whitespace-nowrap transition-all ${
            activeTab === 'audit'
              ? 'bg-emerald-600 text-white shadow-md shadow-emerald-700/20'
              : 'text-zinc-600 hover:text-zinc-900 hover:bg-zinc-100'
          }`}
        >
          <FileCheck className="w-4 h-4" />
          <span>Simulador de Auto-Auditoria</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('tools')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold whitespace-nowrap transition-all ${
            activeTab === 'tools'
              ? 'bg-emerald-600 text-white shadow-md shadow-emerald-700/20'
              : 'text-zinc-600 hover:text-zinc-900 hover:bg-zinc-100'
          }`}
        >
          <Calculator className="w-4 h-4" />
          <span>Calculadoras & Ferramentas Rápidas</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('quiz')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold whitespace-nowrap transition-all ${
            activeTab === 'quiz'
              ? 'bg-emerald-600 text-white shadow-md shadow-emerald-700/20'
              : 'text-zinc-600 hover:text-zinc-900 hover:bg-zinc-100'
          }`}
        >
          <Award className="w-4 h-4" />
          <span>Arena do Saber (Quiz & Certificado)</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('glossary')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold whitespace-nowrap transition-all ${
            activeTab === 'glossary'
              ? 'bg-emerald-600 text-white shadow-md shadow-emerald-700/20'
              : 'text-zinc-600 hover:text-zinc-900 hover:bg-zinc-100'
          }`}
        >
          <Search className="w-4 h-4" />
          <span>Glossário de Qualidade Agro</span>
        </button>
      </div>

      {/* TAB 1: PILARES & REQUISITOS NORMATIVOS */}
      {activeTab === 'pillars' && (
        <div className="space-y-6">
          {/* Filter Bar & Search */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-white p-4 rounded-2xl border border-zinc-200 shadow-xs">
            <div className="flex items-center gap-1.5 overflow-x-auto w-full sm:w-auto">
              <button
                type="button"
                onClick={() => setSelectedStandard('ALL')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                  selectedStandard === 'ALL'
                    ? 'bg-zinc-900 text-white'
                    : 'bg-zinc-100 text-zinc-600 hover:bg-zinc-200'
                }`}
              >
                Todas as Normas
              </button>
              <button
                type="button"
                onClick={() => setSelectedStandard('BPF')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                  selectedStandard === 'BPF'
                    ? 'bg-emerald-600 text-white'
                    : 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                }`}
              >
                BPF (Boas Práticas)
              </button>
              <button
                type="button"
                onClick={() => setSelectedStandard('GMP_PLUS')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                  selectedStandard === 'GMP_PLUS'
                    ? 'bg-blue-600 text-white'
                    : 'bg-blue-50 text-blue-700 hover:bg-blue-100'
                }`}
              >
                GMP+ (Feed Safety)
              </button>
              <button
                type="button"
                onClick={() => setSelectedStandard('ISO_17025')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                  selectedStandard === 'ISO_17025'
                    ? 'bg-purple-600 text-white'
                    : 'bg-purple-50 text-purple-700 hover:bg-purple-100'
                }`}
              >
                ISO/IEC 17025 (Lab)
              </button>
            </div>

            <div className="relative w-full sm:w-72">
              <Search className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Buscar requisito ou palavra-chave..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-9 pr-3 py-2 bg-zinc-50 border border-zinc-200 rounded-xl text-xs sm:text-sm focus:outline-hidden focus:ring-2 focus:ring-emerald-500 focus:bg-white transition-all"
              />
            </div>
          </div>

          {/* Pillars Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
            {filteredPillars.map((pillar) => {
              const isExpanded = expandedPillarId === pillar.id;
              const isBpf = pillar.standard === 'BPF';
              const isGmp = pillar.standard === 'GMP_PLUS';
              const isIso = pillar.standard === 'ISO_17025';

              const badgeBg = isBpf ? 'bg-emerald-100 text-emerald-800 border-emerald-200' : isGmp ? 'bg-blue-100 text-blue-800 border-blue-200' : 'bg-purple-100 text-purple-800 border-purple-200';
              const borderAccent = isBpf ? 'border-emerald-200 hover:border-emerald-300' : isGmp ? 'border-blue-200 hover:border-blue-300' : 'border-purple-200 hover:border-purple-300';
              const headerIconBg = isBpf ? 'bg-emerald-50 text-emerald-700' : isGmp ? 'bg-blue-50 text-blue-700' : 'bg-purple-50 text-purple-700';

              return (
                <div
                  key={pillar.id}
                  className={`bg-white rounded-2xl border ${borderAccent} p-5 sm:p-6 shadow-xs transition-all flex flex-col justify-between`}
                >
                  <div>
                    {/* Pillar Header */}
                    <div className="flex items-start justify-between gap-3 mb-3">
                      <div className="flex items-center gap-3">
                        <div className={`p-2.5 rounded-xl ${headerIconBg} shrink-0`}>
                          {isBpf && <Sparkles className="w-5 h-5" />}
                          {isGmp && <Truck className="w-5 h-5" />}
                          {isIso && <Microscope className="w-5 h-5" />}
                        </div>
                        <div>
                          <span className={`text-[11px] font-bold px-2 py-0.5 rounded-md border ${badgeBg}`}>
                            {pillar.code} • {pillar.standard === 'BPF' ? 'Boas Práticas de Fabricação' : pillar.standard === 'GMP_PLUS' ? 'GMP+ FSA/FRA' : 'ISO/IEC 17025:2017'}
                          </span>
                          <h3 className="text-base font-bold text-zinc-900 mt-1 leading-snug">
                            {pillar.title}
                          </h3>
                        </div>
                      </div>
                    </div>

                    <p className="text-xs sm:text-sm text-zinc-600 leading-relaxed mb-4">
                      {pillar.summary}
                    </p>

                    {/* Key Requirements List */}
                    <div className="space-y-2 mb-4 bg-zinc-50/80 p-3.5 rounded-xl border border-zinc-100">
                      <p className="text-xs font-bold text-zinc-700 uppercase tracking-wider flex items-center gap-1.5">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                        Requisitos Mandatórios:
                      </p>
                      <ul className="space-y-1.5 text-xs text-zinc-700">
                        {pillar.keyRequirements.map((req, idx) => (
                          <li key={idx} className="flex items-start gap-2">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 mt-1.5 shrink-0" />
                            <span>{req}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    {/* Expandable Audit Details */}
                    {isExpanded && (
                      <div className="space-y-3 pt-3 border-t border-zinc-100 animate-in fade-in duration-200">
                        <div className="bg-amber-50/70 border border-amber-200/80 rounded-xl p-3 text-xs">
                          <p className="font-bold text-amber-900 flex items-center gap-1.5 mb-1">
                            <AlertTriangle className="w-3.5 h-3.5 text-amber-700 shrink-0" />
                            Foco de Auditoria & Inspeção Técnica:
                          </p>
                          <p className="text-amber-950 leading-relaxed">
                            {pillar.auditFocus}
                          </p>
                        </div>

                        <div className="bg-blue-50/70 border border-blue-200/80 rounded-xl p-3 text-xs">
                          <p className="font-bold text-blue-900 flex items-center gap-1.5 mb-1">
                            <Info className="w-3.5 h-3.5 text-blue-700 shrink-0" />
                            Aplicação Prática no Chão de Fábrica Potencial:
                          </p>
                          <p className="text-blue-950 leading-relaxed">
                            {pillar.practicalExample}
                          </p>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Expand/Collapse Button */}
                  <div className="pt-4 mt-2 border-t border-zinc-100 flex items-center justify-between">
                    <button
                      type="button"
                      onClick={() => setExpandedPillarId(isExpanded ? null : pillar.id)}
                      className="text-xs font-bold text-emerald-700 hover:text-emerald-800 flex items-center gap-1 transition-colors"
                    >
                      <span>{isExpanded ? 'Ocultar detalhes técnicos' : 'Ver foco de auditoria & prática'}</span>
                      <ChevronRight className={`w-3.5 h-3.5 transition-transform ${isExpanded ? 'rotate-90' : ''}`} />
                    </button>

                    {onOpenReportForm && (
                      <button
                        type="button"
                        onClick={onOpenReportForm}
                        className="text-[11px] font-semibold text-zinc-500 hover:text-zinc-800 underline underline-offset-2"
                      >
                        Relatar desvio deste requisito
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 2: SIMULADOR DE AUTO-AUDITORIA */}
      {activeTab === 'audit' && (
        <div className="bg-white rounded-3xl border border-zinc-200 p-6 sm:p-8 shadow-sm space-y-6">
          {/* Header & Standard Switcher */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-zinc-200">
            <div>
              <h2 className="text-lg sm:text-xl font-bold text-zinc-900 flex items-center gap-2">
                <FileCheck className="w-5 h-5 text-emerald-600" />
                Simulador Dinâmico de Auto-Auditoria
              </h2>
              <p className="text-xs sm:text-sm text-zinc-500 mt-0.5">
                Avalie o nível de aderência operacional da sua área em tempo real com base em checklists normativos.
              </p>
            </div>

            <div className="flex items-center gap-1.5 bg-zinc-100 p-1.5 rounded-xl self-start sm:self-auto">
              <button
                type="button"
                onClick={() => { setAuditStandard('BPF'); handleResetAudit(); }}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                  auditStandard === 'BPF' ? 'bg-emerald-600 text-white shadow-xs' : 'text-zinc-600 hover:bg-zinc-200'
                }`}
              >
                BPF
              </button>
              <button
                type="button"
                onClick={() => { setAuditStandard('GMP_PLUS'); handleResetAudit(); }}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                  auditStandard === 'GMP_PLUS' ? 'bg-blue-600 text-white shadow-xs' : 'text-zinc-600 hover:bg-zinc-200'
                }`}
              >
                GMP+
              </button>
              <button
                type="button"
                onClick={() => { setAuditStandard('ISO_17025'); handleResetAudit(); }}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                  auditStandard === 'ISO_17025' ? 'bg-purple-600 text-white shadow-xs' : 'text-zinc-600 hover:bg-zinc-200'
                }`}
              >
                ISO 17025
              </button>
            </div>
          </div>

          {/* Audit Questions List */}
          <div className="space-y-4">
            {currentAuditQuestions.map((q, idx) => {
              const currentAns = auditAnswers[q.id];

              return (
                <div
                  key={q.id}
                  className="bg-zinc-50/70 border border-zinc-200 rounded-2xl p-4 sm:p-5 transition-all space-y-3"
                >
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-zinc-500 bg-zinc-200 px-2 py-0.5 rounded-md">
                          Item #{idx + 1} • {q.category}
                        </span>
                        <span className="text-[11px] font-semibold text-zinc-500">
                          Peso: {q.weight === 3 ? '★★★ Alto' : '★★ Médio'}
                        </span>
                      </div>
                      <h4 className="text-sm sm:text-base font-bold text-zinc-900 leading-snug">
                        {q.question}
                      </h4>
                      <p className="text-xs text-zinc-500">
                        💡 <em>Dica de verificação:</em> {q.hint}
                      </p>
                    </div>

                    {/* Answer Radio Buttons */}
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleAuditAnswer(q.id, 'CONFORME')}
                        className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold transition-all ${
                          currentAns === 'CONFORME'
                            ? 'bg-emerald-600 text-white shadow-sm'
                            : 'bg-white text-zinc-700 border border-zinc-300 hover:bg-emerald-50 hover:text-emerald-700'
                        }`}
                      >
                        <CheckCircle2 className="w-4 h-4" />
                        <span>Conforme</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => handleAuditAnswer(q.id, 'PARCIAL')}
                        className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold transition-all ${
                          currentAns === 'PARCIAL'
                            ? 'bg-amber-500 text-white shadow-sm'
                            : 'bg-white text-zinc-700 border border-zinc-300 hover:bg-amber-50 hover:text-amber-700'
                        }`}
                      >
                        <AlertTriangle className="w-4 h-4" />
                        <span>Parcial</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => handleAuditAnswer(q.id, 'NAO_CONFORME')}
                        className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold transition-all ${
                          currentAns === 'NAO_CONFORME'
                            ? 'bg-rose-600 text-white shadow-sm'
                            : 'bg-white text-zinc-700 border border-zinc-300 hover:bg-rose-50 hover:text-rose-700'
                        }`}
                      >
                        <XCircle className="w-4 h-4" />
                        <span>Não Conforme</span>
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Audit Result & Action Buttons */}
          {!auditFinished ? (
            <div className="pt-4 flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-zinc-200">
              <span className="text-xs text-zinc-500">
                Respondidas {Object.keys(auditAnswers).length} de {currentAuditQuestions.length} questões.
              </span>

              <button
                type="button"
                onClick={handleFinishAudit}
                disabled={Object.keys(auditAnswers).length < currentAuditQuestions.length}
                className="w-full sm:w-auto px-6 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white text-sm font-bold shadow-md shadow-emerald-700/20 transition-all"
              >
                Gerar Diagnóstico & Score de Aderência
              </button>
            </div>
          ) : (
            <div className="mt-6 p-6 rounded-2xl bg-gradient-to-br from-zinc-900 to-slate-900 text-white border border-zinc-800 space-y-4 animate-in zoom-in-95 duration-300">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-emerald-400">
                    Resultado da Auto-Auditoria ({auditStandard})
                  </span>
                  <h3 className="text-xl sm:text-2xl font-black mt-1 font-display">
                    Score de Conformidade: {calculateAuditScore()}%
                  </h3>
                </div>

                <div className="text-right">
                  <span className={`inline-block px-3 py-1 rounded-full text-xs font-black uppercase ${
                    calculateAuditScore() >= 85
                      ? 'bg-emerald-500 text-zinc-950'
                      : calculateAuditScore() >= 60
                      ? 'bg-amber-500 text-zinc-950'
                      : 'bg-rose-500 text-white'
                  }`}>
                    {calculateAuditScore() >= 85
                      ? '✓ Nível Excelente / Apto para Auditoria Externa'
                      : calculateAuditScore() >= 60
                      ? '⚠ Atenção: Plano de Ação Preventivo Requerido'
                      : '✕ Risco Crítico: Abrir Tratativa Imediata'}
                  </span>
                </div>
              </div>

              <p className="text-xs sm:text-sm text-zinc-300 leading-relaxed">
                {calculateAuditScore() >= 85
                  ? 'Parabéns! O setor demonstra alto nível de maturidade e controle operacional segundo as diretrizes de qualidade da Potencial Agro.'
                  : 'Identificamos pontos de atenção ou desvios pontuais. Recomenda-se registrar um plano de ação (CAPA) para mitigar potenciais não-conformidades antes da auditoria externa.'}
              </p>

              <div className="pt-2 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={handleResetAudit}
                  className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-bold transition-colors flex items-center gap-1.5"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Refazer Auditoria</span>
                </button>

                {onOpenReportForm && (
                  <button
                    type="button"
                    onClick={onOpenReportForm}
                    className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow-xs transition-colors flex items-center gap-1.5"
                  >
                    <AlertTriangle className="w-3.5 h-3.5" />
                    <span>Registrar Ocorrência para os Itens Pendentes</span>
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB 3: CALCULADORAS & FERRAMENTAS RÁPIDAS */}
      {activeTab === 'tools' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Tool 1: ISO 17025 Uncertainty Calculator */}
          <div className="bg-white rounded-3xl border border-purple-200 p-6 shadow-xs space-y-5 flex flex-col justify-between">
            <div className="space-y-3">
              <div className="flex items-center gap-2.5 text-purple-900">
                <div className="p-2 bg-purple-100 rounded-xl text-purple-700">
                  <Microscope className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm sm:text-base font-bold">
                    Calculadora de Incerteza Analítica (ISO 17025)
                  </h3>
                  <p className="text-[11px] text-zinc-500">Estimativa de Incerteza Combinada ($u_c$) e Expandida ($U$)</p>
                </div>
              </div>

              <div className="space-y-3 pt-2 text-xs">
                <div>
                  <label className="font-semibold text-zinc-700 block mb-1">
                    Incerteza do Padrão Certificado (u_pad):
                  </label>
                  <input
                    type="number"
                    step="0.001"
                    value={uPad}
                    onChange={(e) => setUPad(parseFloat(e.target.value) || 0)}
                    className="w-full p-2 bg-zinc-50 border border-zinc-200 rounded-lg text-xs"
                  />
                </div>

                <div>
                  <label className="font-semibold text-zinc-700 block mb-1">
                    Incerteza da Repetibilidade dos Ensaios (u_rep):
                  </label>
                  <input
                    type="number"
                    step="0.001"
                    value={uRep}
                    onChange={(e) => setURep(parseFloat(e.target.value) || 0)}
                    className="w-full p-2 bg-zinc-50 border border-zinc-200 rounded-lg text-xs"
                  />
                </div>

                <div>
                  <label className="font-semibold text-zinc-700 block mb-1">
                    Incerteza da Resolução do Instrumento (u_res):
                  </label>
                  <input
                    type="number"
                    step="0.001"
                    value={uRes}
                    onChange={(e) => setURes(parseFloat(e.target.value) || 0)}
                    className="w-full p-2 bg-zinc-50 border border-zinc-200 rounded-lg text-xs"
                  />
                </div>

                <div>
                  <label className="font-semibold text-zinc-700 block mb-1">
                    Fator de Abrangência (k):
                  </label>
                  <select
                    value={coverageFactorK}
                    onChange={(e) => setCoverageFactorK(parseFloat(e.target.value))}
                    className="w-full p-2 bg-zinc-50 border border-zinc-200 rounded-lg text-xs"
                  >
                    <option value={2}>k = 2 (Nível de confiança ~95,45%)</option>
                    <option value={3}>k = 3 (Nível de confiança ~99,73%)</option>
                    <option value={1}>k = 1 (Incerteza Padrão ~68,27%)</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Result Box */}
            <div className="bg-purple-50 border border-purple-200 rounded-2xl p-4 text-center space-y-1">
              <span className="text-[11px] font-bold uppercase tracking-wider text-purple-700">
                Incerteza Expandida ($U = k \times u_c$)
              </span>
              <p className="text-2xl font-black text-purple-950 font-display">
                ± {expandedUncertainty.toFixed(4)}
              </p>
              <p className="text-[10px] text-purple-800">
                Incerteza Combinada: $u_c = {combinedUncertainty.toFixed(4)}$
              </p>
            </div>
          </div>

          {/* Tool 2: GMP+ Risk Matrix Calculator */}
          <div className="bg-white rounded-3xl border border-blue-200 p-6 shadow-xs space-y-5 flex flex-col justify-between">
            <div className="space-y-3">
              <div className="flex items-center gap-2.5 text-blue-900">
                <div className="p-2 bg-blue-100 rounded-xl text-blue-700">
                  <Truck className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm sm:text-base font-bold">
                    Matriz de Risco HACCP (GMP+ FSA)
                  </h3>
                  <p className="text-[11px] text-zinc-500">Classificação de Perigo (PPR / PPRO / PCC)</p>
                </div>
              </div>

              <div className="space-y-4 pt-2 text-xs">
                <div>
                  <div className="flex justify-between font-semibold text-zinc-700 mb-1">
                    <span>Severidade do Perigo (Gravidade):</span>
                    <span className="text-blue-700 font-bold">{severity} / 5</span>
                  </div>
                  <input
                    type="range"
                    min="1"
                    max="5"
                    value={severity}
                    onChange={(e) => setSeverity(parseInt(e.target.value))}
                    className="w-full accent-blue-600 cursor-pointer"
                  />
                  <div className="flex justify-between text-[10px] text-zinc-400">
                    <span>1 (Insignificante)</span>
                    <span>5 (Morte/Contaminação Crítica)</span>
                  </div>
                </div>

                <div>
                  <div className="flex justify-between font-semibold text-zinc-700 mb-1">
                    <span>Probabilidade de Ocorrência:</span>
                    <span className="text-blue-700 font-bold">{probability} / 5</span>
                  </div>
                  <input
                    type="range"
                    min="1"
                    max="5"
                    value={probability}
                    onChange={(e) => setProbability(parseInt(e.target.value))}
                    className="w-full accent-blue-600 cursor-pointer"
                  />
                  <div className="flex justify-between text-[10px] text-zinc-400">
                    <span>1 (Muito Raro)</span>
                    <span>5 (Frequente/Diário)</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Risk Result Box */}
            <div className={`rounded-2xl p-4 text-center border space-y-1 ${getRiskClassification(riskScore).border} bg-white shadow-xs`}>
              <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-500">
                Índice de Risco: {riskScore} ({severity} × {probability})
              </span>
              <p className={`text-xs font-black px-2.5 py-1 rounded-lg inline-block ${getRiskClassification(riskScore).color}`}>
                {getRiskClassification(riskScore).label}
              </p>
            </div>
          </div>

          {/* Tool 3: BPF Handwash Timer */}
          <div className="bg-white rounded-3xl border border-emerald-200 p-6 shadow-xs space-y-5 flex flex-col justify-between">
            <div className="space-y-3">
              <div className="flex items-center gap-2.5 text-emerald-900">
                <div className="p-2 bg-emerald-100 rounded-xl text-emerald-700">
                  <Sparkles className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm sm:text-base font-bold">
                    Cronômetro Interativo BPF (Antissepsia)
                  </h3>
                  <p className="text-[11px] text-zinc-500">Guia de 20s para higienização correta das mãos</p>
                </div>
              </div>

              {/* Step Display */}
              <div className="bg-emerald-50/70 border border-emerald-100 rounded-2xl p-4 text-center space-y-2">
                <div className="text-3xl font-black text-emerald-800 font-display">
                  {timerSeconds}s
                </div>

                <p className="text-xs font-bold text-emerald-900">
                  {timerStep === 1 && 'Passo 1: Ensaboar palmas das mãos em movimentos circulares'}
                  {timerStep === 2 && 'Passo 2: Esfregar dorso e entre os dedos de ambas as mãos'}
                  {timerStep === 3 && 'Passo 3: Esfregar polegares e articulações com fricção'}
                  {timerStep === 4 && 'Passo 4: Limpar unhas na palma e antebraço até o cotovelo'}
                  {timerSeconds === 0 && '✓ Higienização Concluída! Enxaguar e secar com papel toalha virgem.'}
                </p>
              </div>
            </div>

            {/* Timer Controls */}
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setTimerRunning(!timerRunning)}
                className={`flex-1 py-2.5 rounded-xl font-bold text-xs flex items-center justify-center gap-2 transition-all ${
                  timerRunning
                    ? 'bg-amber-600 text-white'
                    : 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-xs'
                }`}
              >
                {timerRunning ? <Zap className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                <span>{timerRunning ? 'Pausar' : 'Iniciar Contagem 20s'}</span>
              </button>

              <button
                type="button"
                onClick={() => { setTimerRunning(false); setTimerSeconds(20); setTimerStep(1); }}
                className="p-2.5 rounded-xl bg-zinc-100 hover:bg-zinc-200 text-zinc-600 transition-colors"
                title="Reiniciar"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            </div>
          </div>

        </div>
      )}

      {/* TAB 4: ARENA DO SABER (QUIZ & CERTIFICADO) */}
      {activeTab === 'quiz' && (
        <div className="bg-white rounded-3xl border border-zinc-200 p-6 sm:p-8 shadow-sm max-w-3xl mx-auto space-y-6">
          {!quizCompleted ? (
            <div className="space-y-6">
              {/* Quiz Header */}
              <div className="flex items-center justify-between pb-4 border-b border-zinc-100">
                <div className="flex items-center gap-2">
                  <Award className="w-5 h-5 text-emerald-600" />
                  <span className="text-xs font-bold uppercase tracking-wider text-zinc-400">
                    Desafio Normativo Potencial • Questão {currentQuizIndex + 1} de {STANDARDS_QUIZ.length}
                  </span>
                </div>

                <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800">
                  Pontos: {quizScore} / {STANDARDS_QUIZ.length}
                </span>
              </div>

              {/* Question Body */}
              <div className="space-y-4">
                <span className="inline-block px-2.5 py-0.5 rounded-md text-[11px] font-bold bg-zinc-100 text-zinc-700 border border-zinc-200">
                  {STANDARDS_QUIZ[currentQuizIndex].standard === 'BPF' ? 'Boas Práticas de Fabricação' : STANDARDS_QUIZ[currentQuizIndex].standard === 'GMP_PLUS' ? 'Padrão GMP+ FSA' : 'ISO/IEC 17025:2017'}
                </span>

                <h3 className="text-base sm:text-lg font-bold text-zinc-900 leading-snug">
                  {STANDARDS_QUIZ[currentQuizIndex].question}
                </h3>

                {/* Options */}
                <div className="space-y-2.5">
                  {STANDARDS_QUIZ[currentQuizIndex].options.map((opt, idx) => {
                    const isSelected = selectedOption === idx;
                    const isCorrect = idx === STANDARDS_QUIZ[currentQuizIndex].correctIndex;

                    let btnStyle = 'bg-zinc-50 border-zinc-200 hover:bg-zinc-100 text-zinc-800';
                    if (selectedOption !== null) {
                      if (isCorrect) btnStyle = 'bg-emerald-50 border-emerald-400 text-emerald-950 font-bold';
                      else if (isSelected) btnStyle = 'bg-rose-50 border-rose-400 text-rose-950';
                    }

                    return (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => handleSelectQuizOption(idx)}
                        disabled={selectedOption !== null}
                        className={`w-full p-3.5 rounded-2xl border text-left text-xs sm:text-sm transition-all flex items-start gap-3 ${btnStyle}`}
                      >
                        <span className="w-6 h-6 rounded-lg bg-white border border-zinc-200 flex items-center justify-center font-bold text-xs shrink-0 mt-0.5">
                          {String.fromCharCode(65 + idx)}
                        </span>
                        <span className="leading-relaxed">{opt}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Explanation & Next Button */}
              {showExplanation && (
                <div className="p-4 rounded-2xl bg-emerald-50/80 border border-emerald-200 text-xs text-emerald-950 space-y-3 animate-in fade-in">
                  <p className="font-bold flex items-center gap-1.5 text-emerald-900">
                    <Info className="w-4 h-4 text-emerald-700" />
                    Justificativa Técnica Normativa:
                  </p>
                  <p className="leading-relaxed">
                    {STANDARDS_QUIZ[currentQuizIndex].explanation}
                  </p>

                  <div className="pt-2 flex justify-end">
                    <button
                      type="button"
                      onClick={handleNextQuiz}
                      className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-xs"
                    >
                      {currentQuizIndex < STANDARDS_QUIZ.length - 1 ? 'Próxima Questão →' : 'Ver Meu Certificado'}
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            /* Certificate View */
            <div className="text-center space-y-6 animate-in zoom-in-95 duration-300">
              <div className="p-8 rounded-3xl bg-gradient-to-b from-white to-emerald-50/50 border-4 border-double border-emerald-600 shadow-xl space-y-4 relative overflow-hidden">
                <div className="absolute top-2 right-2 opacity-10 pointer-events-none">
                  <PotencialLogo variant="full" size="xl" />
                </div>

                <div className="flex justify-center mb-2">
                  <PotencialLogo variant="full" size="sm" />
                </div>

                <h2 className="text-xl sm:text-2xl font-black text-zinc-900 uppercase tracking-wide font-display">
                  Certificado de Proficiência Normativa
                </h2>
                
                <p className="text-xs text-zinc-500 uppercase tracking-widest">
                  Potencial Agro • Excelência em Qualidade & Segurança Alimentar
                </p>

                <div className="py-2">
                  <p className="text-xs text-zinc-600">Certificamos com distinção que</p>
                  <p className="text-lg sm:text-xl font-black text-emerald-800 underline decoration-emerald-500 decoration-2">
                    {userCertificateName.trim() || 'Colaborador da Qualidade Potencial'}
                  </p>
                  <p className="text-xs text-zinc-600 mt-1">
                    concluiu com êxito o Desafio de Conhecimentos em BPF, GMP+ FSA/FRA e ABNT NBR ISO/IEC 17025 com score de{' '}
                    <strong>{quizScore} de {STANDARDS_QUIZ.length} pontos</strong> ({Math.round((quizScore / STANDARDS_QUIZ.length) * 100)}%).
                  </p>
                </div>

                <div className="pt-4 border-t border-emerald-200 flex items-center justify-between text-[11px] text-zinc-500">
                  <span>Data: {new Date().toLocaleDateString('pt-BR')}</span>
                  <span className="font-bold text-emerald-700">Autenticidade: POT-CERT-{Date.now().toString().slice(-6)}</span>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
                <input
                  type="text"
                  placeholder="Digite seu nome para o certificado..."
                  value={userCertificateName}
                  onChange={(e) => setUserCertificateName(e.target.value)}
                  className="px-4 py-2.5 bg-zinc-50 border border-zinc-300 rounded-xl text-xs sm:text-sm w-full sm:w-72"
                />

                <button
                  type="button"
                  onClick={handleRestartQuiz}
                  className="px-5 py-2.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-white text-xs font-bold transition-colors"
                >
                  Reiniciar Quiz
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB 5: GLOSSÁRIO DE TERMOS */}
      {activeTab === 'glossary' && (
        <div className="bg-white rounded-3xl border border-zinc-200 p-6 sm:p-8 shadow-xs space-y-6">
          <div>
            <h3 className="text-base sm:text-lg font-bold text-zinc-900 flex items-center gap-2">
              <Search className="w-5 h-5 text-emerald-600" />
              Glossário & Dicionário Técnico da Qualidade Agro
            </h3>
            <p className="text-xs text-zinc-500 mt-0.5">
              Conceitos essenciais para a rotina diária no chão de fábrica e laboratório.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {GLOSSARY_ITEMS.map((item, idx) => (
              <div
                key={idx}
                className="p-4 rounded-2xl bg-zinc-50 border border-zinc-200/80 hover:border-emerald-300 transition-colors space-y-1.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <h4 className="text-sm font-bold text-zinc-900">
                    {item.term}
                  </h4>
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-md ${
                    item.standard === 'BPF'
                      ? 'bg-emerald-100 text-emerald-800'
                      : item.standard === 'GMP_PLUS'
                      ? 'bg-blue-100 text-blue-800'
                      : 'bg-purple-100 text-purple-800'
                  }`}>
                    {item.standard === 'BPF' ? 'BPF' : item.standard === 'GMP_PLUS' ? 'GMP+' : 'ISO 17025'}
                  </span>
                </div>
                <p className="text-xs text-zinc-600 leading-relaxed">
                  {item.def}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

    </div>
  );
};
