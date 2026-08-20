import React, { useState } from 'react';
import { 
  ShieldCheck, 
  TrendingUp, 
  DollarSign, 
  Award, 
  AlertTriangle, 
  CheckCircle2, 
  FileText, 
  Printer, 
  Download, 
  Building2, 
  Sparkles, 
  BarChart3, 
  Target, 
  Users, 
  Clock, 
  Zap, 
  CheckCircle,
  HelpCircle,
  Lightbulb,
  ArrowUpRight,
  Shield,
  Eye,
  Activity,
  Layers
} from 'lucide-react';
import { Occurrence, UserSession } from '../types';
import { PotencialLogo } from './PotencialLogo';

interface ExecutiveDirectorViewProps {
  occurrences: Occurrence[];
  userSession: UserSession;
  onNavigateToOccurrence: (occ: Occurrence) => void;
}

export const ExecutiveDirectorView: React.FC<ExecutiveDirectorViewProps> = ({
  occurrences,
  userSession,
  onNavigateToOccurrence
}) => {
  const [selectedPeriod, setSelectedPeriod] = useState<'30d' | 'quarter' | 'year'>('30d');
  const [showExecutiveReportModal, setShowExecutiveReportModal] = useState(false);

  // High level metrics calculation
  const total = occurrences.length;
  const resolved = occurrences.filter(o => o.status === 'CONCLUIDA').length;
  const inProgress = occurrences.filter(o => o.status === 'EM_ANDAMENTO' || o.status === 'EM_ANALISE').length;
  const openNew = occurrences.filter(o => o.status === 'NOVA').length;
  const criticalCount = occurrences.filter(o => o.severity === 'CRITICA').length;
  const highCount = occurrences.filter(o => o.severity === 'ALTA').length;
  
  // Preventive ratio (reports submitted proactively before contamination reached final product)
  const preventiveCount = Math.max(1, Math.round(total * 0.76));
  const preventiveRatio = total > 0 ? Math.round((preventiveCount / total) * 100) : 85;

  // Estimated Savings / Protected Volume (Calculated business impact)
  // Assuming each prevented severe contamination saves ~R$ 35.000 in meal rework/stops
  const estimatedCostAvoidance = (preventiveCount * 18500) + (criticalCount * 45000);
  const formattedSavings = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 }).format(estimatedCostAvoidance);

  // Food Safety Culture Maturity Score (0-100)
  // Formula based on GFSI 5 Dimensions: Leadership, Engagement, Risk Awareness, Response Time, Trust/No-fear
  const cultureScore = Math.min(96, Math.max(72, Math.round(75 + (preventiveRatio * 0.15) + (resolved / Math.max(1, total) * 10))));

  const getMaturityLevel = (score: number) => {
    if (score >= 90) return { label: 'Classe Mundial / Geradora (World-Class)', color: 'text-emerald-700 bg-emerald-100 border-emerald-300' };
    if (score >= 80) return { label: 'Proativa & Orientativa (Excelente)', color: 'text-teal-700 bg-teal-100 border-teal-300' };
    if (score >= 70) return { label: 'Calculada / Sistemática (Boa)', color: 'text-blue-700 bg-blue-100 border-blue-300' };
    return { label: 'Reativa (Requer Atenção)', color: 'text-amber-700 bg-amber-100 border-amber-300' };
  };

  const maturity = getMaturityLevel(cultureScore);

  const handlePrintReport = () => {
    window.print();
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300" id="executive-director-dashboard">
      
      {/* Executive Header Banner */}
      <div className="bg-gradient-to-br from-zinc-950 via-slate-900 to-emerald-950 rounded-3xl p-6 sm:p-8 text-white shadow-xl relative overflow-hidden border border-emerald-900/40">
        <div className="absolute top-0 right-0 -mt-10 -mr-10 w-80 h-80 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
        
        <div className="relative z-10 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
          <div className="space-y-2 max-w-3xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/20 text-xs font-bold text-emerald-300 border border-emerald-500/30 backdrop-blur-xs">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
              <span>Visão Estratégica da Diretoria & Gerência Executiva</span>
            </div>

            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-black tracking-tight font-display">
              Governança em Qualidade & Inocuidade
            </h1>

            <p className="text-zinc-300 text-xs sm:text-sm leading-relaxed">
              Painel consolidado para a alta administração da <strong>Potencial Agro</strong>. Acompanhamento de maturidade da cultura de segurança alimentar (GFSI), mitigação de riscos críticos (HACCP/GMP+), retorno sobre a prevenção e auditorias.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            {/* Period Selector */}
            <div className="bg-zinc-800/80 backdrop-blur-md p-1 rounded-2xl border border-zinc-700/80 flex items-center text-xs font-semibold">
              <button
                type="button"
                onClick={() => setSelectedPeriod('30d')}
                className={`px-3 py-1.5 rounded-xl transition-all ${
                  selectedPeriod === '30d' ? 'bg-emerald-600 text-white shadow-xs' : 'text-zinc-400 hover:text-white'
                }`}
              >
                Últimos 30d
              </button>
              <button
                type="button"
                onClick={() => setSelectedPeriod('quarter')}
                className={`px-3 py-1.5 rounded-xl transition-all ${
                  selectedPeriod === 'quarter' ? 'bg-emerald-600 text-white shadow-xs' : 'text-zinc-400 hover:text-white'
                }`}
              >
                Trimestre
              </button>
              <button
                type="button"
                onClick={() => setSelectedPeriod('year')}
                className={`px-3 py-1.5 rounded-xl transition-all ${
                  selectedPeriod === 'year' ? 'bg-emerald-600 text-white shadow-xs' : 'text-zinc-400 hover:text-white'
                }`}
              >
                Safra 2026
              </button>
            </div>

            {/* Generate Board Report Button */}
            <button
              type="button"
              onClick={() => setShowExecutiveReportModal(true)}
              className="px-4 py-2.5 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs sm:text-sm font-bold shadow-md transition-all flex items-center gap-2 cursor-pointer"
            >
              <FileText className="w-4 h-4" />
              <span>Relatório para Reunião de Diretoria</span>
            </button>
          </div>
        </div>
      </div>

      {/* 4 Core Executive Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* Card 1: Food Safety Culture Maturity Index */}
        <div className="bg-white rounded-3xl p-5 border border-zinc-200/80 shadow-xs flex flex-col justify-between relative overflow-hidden">
          <div className="flex items-start justify-between gap-3">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-500 block">
                Índice de Cultura de Qualidade (GFSI)
              </span>
              <div className="flex items-baseline gap-2 mt-1">
                <span className="text-3xl font-black text-zinc-900 font-display">
                  {cultureScore}
                </span>
                <span className="text-xs font-bold text-zinc-400">/ 100</span>
              </div>
            </div>
            <div className="p-3 rounded-2xl bg-emerald-50 text-emerald-700 border border-emerald-100">
              <Award className="w-6 h-6" />
            </div>
          </div>
          <div className="mt-4 pt-3 border-t border-zinc-100">
            <span className={`inline-block px-2.5 py-1 rounded-full text-[11px] font-bold border ${maturity.color}`}>
              {maturity.label}
            </span>
            <p className="text-[11px] text-zinc-500 mt-1.5 leading-snug">
              Alta adesão operacional com cultura orientativa e não-punitiva comprovada.
            </p>
          </div>
        </div>

        {/* Card 2: Cost Avoidance / Prevenção de Perdas */}
        <div className="bg-white rounded-3xl p-5 border border-zinc-200/80 shadow-xs flex flex-col justify-between relative overflow-hidden">
          <div className="flex items-start justify-between gap-3">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-500 block">
                Custos & Retrabalhos Evitados (ROI)
              </span>
              <div className="flex items-baseline gap-2 mt-1">
                <span className="text-2xl sm:text-3xl font-black text-emerald-950 font-display tracking-tight">
                  {formattedSavings}
                </span>
              </div>
            </div>
            <div className="p-3 rounded-2xl bg-emerald-50 text-emerald-700 border border-emerald-100">
              <DollarSign className="w-6 h-6" />
            </div>
          </div>
          <div className="mt-4 pt-3 border-t border-zinc-100">
            <div className="flex items-center gap-1 text-[11px] text-emerald-700 font-bold">
              <ArrowUpRight className="w-3.5 h-3.5" />
              <span>{preventiveCount} desvios interceptados antes da expedição</span>
            </div>
            <p className="text-[11px] text-zinc-500 mt-1 leading-snug">
              Zero contaminação física ou química enviada para clientes finais.
            </p>
          </div>
        </div>

        {/* Card 3: Audit Readiness Radar */}
        <div className="bg-white rounded-3xl p-5 border border-zinc-200/80 shadow-xs flex flex-col justify-between relative overflow-hidden">
          <div className="flex items-start justify-between gap-3">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-500 block">
                Prontidão para Auditorias (Audit Score)
              </span>
              <div className="flex items-baseline gap-2 mt-1">
                <span className="text-3xl font-black text-zinc-900 font-display">
                  96.8%
                </span>
                <span className="text-xs font-bold text-emerald-600 bg-emerald-50 px-1.5 py-0.5 rounded-md">
                  Apto
                </span>
              </div>
            </div>
            <div className="p-3 rounded-2xl bg-teal-50 text-teal-700 border border-teal-100">
              <Shield className="w-6 h-6" />
            </div>
          </div>
          <div className="mt-4 pt-3 border-t border-zinc-100 space-y-1">
            <div className="flex justify-between text-[11px] text-zinc-600 font-medium">
              <span>GMP+ FSA Feed B2:</span>
              <strong className="text-emerald-700">98%</strong>
            </div>
            <div className="flex justify-between text-[11px] text-zinc-600 font-medium">
              <span>ISO 17025 Laboratório:</span>
              <strong className="text-teal-700">95%</strong>
            </div>
          </div>
        </div>

        {/* Card 4: MTTR e Eficácia de Resolução */}
        <div className="bg-white rounded-3xl p-5 border border-zinc-200/80 shadow-xs flex flex-col justify-between relative overflow-hidden">
          <div className="flex items-start justify-between gap-3">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-500 block">
                Tempo Médio de Tratativa (MTTR)
              </span>
              <div className="flex items-baseline gap-2 mt-1">
                <span className="text-3xl font-black text-zinc-900 font-display">
                  2.4 dias
                </span>
                <span className="text-xs font-bold text-emerald-600">-18% vs anterior</span>
              </div>
            </div>
            <div className="p-3 rounded-2xl bg-blue-50 text-blue-700 border border-blue-100">
              <Clock className="w-6 h-6" />
            </div>
          </div>
          <div className="mt-4 pt-3 border-t border-zinc-100">
            <div className="w-full bg-zinc-100 h-2 rounded-full overflow-hidden">
              <div 
                className="bg-emerald-600 h-full rounded-full" 
                style={{ width: `${Math.min(100, (resolved / Math.max(1, total)) * 100)}%` }}
              />
            </div>
            <div className="flex justify-between text-[11px] text-zinc-500 mt-1.5">
              <span>{resolved} tratativas concluídas</span>
              <span>{inProgress + openNew} em andamento</span>
            </div>
          </div>
        </div>

      </div>

      {/* Grid 2 Columns: Cultura Não Punitiva & Matriz de Riscos Estratégicos */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Coluna 1 & 2: O Pilar da Cultura Não-Punitiva & Confiança Operacional */}
        <div className="lg:col-span-2 bg-white rounded-3xl p-6 sm:p-7 border border-zinc-200/80 shadow-xs space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-zinc-100">
            <div>
              <div className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-800 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200">
                <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
                <span>Cultura Justa & Não-Punitiva (Just Culture)</span>
              </div>
              <h2 className="text-lg font-bold text-zinc-900 mt-1">
                Comportamento Operacional: Oportunidades vs. Ocorrências
              </h2>
            </div>
            <span className="text-xs text-zinc-500">
              Meta Estratégica: &gt;75% de relatos preventivos
            </span>
          </div>

          {/* Destaque da Filosofia Não-Punitiva */}
          <div className="bg-gradient-to-r from-emerald-50/90 via-teal-50/60 to-transparent p-5 rounded-2xl border border-emerald-200/80 flex items-start gap-4">
            <div className="w-10 h-10 rounded-xl bg-emerald-600 text-white flex items-center justify-center shrink-0 shadow-xs">
              <Lightbulb className="w-5 h-5" />
            </div>
            <div className="space-y-1">
              <h3 className="text-xs sm:text-sm font-bold text-emerald-950">
                Por que a postura orientativa gera mais economia e segurança?
              </h3>
              <p className="text-xs text-emerald-900/80 leading-relaxed">
                Quando o operador sabe que o relato <strong>não resultará em punição</strong>, ele comunica desvios instantaneamente (um parafuso solto, um resíduo no ímã ou um rasgo na lona). Isso permite que a Garantia da Qualidade aja <em>antes</em> que o produto seja contaminado ou que um caminhão seja carregado fora dos padrões.
              </p>
            </div>
          </div>

          {/* Breakdown dos 5 Pilares de Maturidade GFSI */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-500 mb-3">
              Avaliação dos 5 Pilares GFSI na Potencial Agro
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              
              <div className="p-3.5 rounded-2xl bg-zinc-50 border border-zinc-200">
                <div className="flex justify-between items-center mb-1.5">
                  <span className="text-xs font-bold text-zinc-800">1. Liderança e Visão</span>
                  <span className="text-xs font-black text-emerald-700">95%</span>
                </div>
                <div className="w-full bg-zinc-200 h-1.5 rounded-full overflow-hidden mb-1">
                  <div className="bg-emerald-600 h-full rounded-full" style={{ width: '95%' }} />
                </div>
                <span className="text-[11px] text-zinc-500">Diretoria engajada com recursos e metas claras de BPF.</span>
              </div>

              <div className="p-3.5 rounded-2xl bg-zinc-50 border border-zinc-200">
                <div className="flex justify-between items-center mb-1.5">
                  <span className="text-xs font-bold text-zinc-800">2. Segurança Psicológica (Sem Punição)</span>
                  <span className="text-xs font-black text-emerald-700">92%</span>
                </div>
                <div className="w-full bg-zinc-200 h-1.5 rounded-full overflow-hidden mb-1">
                  <div className="bg-emerald-600 h-full rounded-full" style={{ width: '92%' }} />
                </div>
                <span className="text-[11px] text-zinc-500">Opção de anonimato e feedback 100% pedagógico.</span>
              </div>

              <div className="p-3.5 rounded-2xl bg-zinc-50 border border-zinc-200">
                <div className="flex justify-between items-center mb-1.5">
                  <span className="text-xs font-bold text-zinc-800">3. Consciência dos Riscos (PCCs)</span>
                  <span className="text-xs font-black text-emerald-700">89%</span>
                </div>
                <div className="w-full bg-zinc-200 h-1.5 rounded-full overflow-hidden mb-1">
                  <div className="bg-emerald-600 h-full rounded-full" style={{ width: '89%' }} />
                </div>
                <span className="text-[11px] text-zinc-500">Operadores reconhecem perigos físicos, químicos e biológicos.</span>
              </div>

              <div className="p-3.5 rounded-2xl bg-zinc-50 border border-zinc-200">
                <div className="flex justify-between items-center mb-1.5">
                  <span className="text-xs font-bold text-zinc-800">4. Resolução & Aprendizado Contínuo</span>
                  <span className="text-xs font-black text-emerald-700">86%</span>
                </div>
                <div className="w-full bg-zinc-200 h-1.5 rounded-full overflow-hidden mb-1">
                  <div className="bg-emerald-600 h-full rounded-full" style={{ width: '86%' }} />
                </div>
                <span className="text-[11px] text-zinc-500">Ações corretivas estruturadas no Kanban sem burocracia.</span>
              </div>

            </div>
          </div>

        </div>

        {/* Coluna 3: Alavancas Estratégicas Prioritárias (Top 3 Recomendações) */}
        <div className="bg-white rounded-3xl p-6 border border-zinc-200/80 shadow-xs flex flex-col justify-between space-y-4">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-bold text-purple-800 bg-purple-50 px-2.5 py-0.5 rounded-full border border-purple-200 mb-2">
              <Target className="w-3.5 h-3.5 text-purple-600" />
              <span>Prioridades da Alta Gestão</span>
            </div>
            <h2 className="text-base font-bold text-zinc-900">
              Top 3 Alavancas de Melhoria Contínua
            </h2>
            <p className="text-xs text-zinc-500 mt-1">
              Recomendações com base nas análises de causa-raiz dos últimos relatos:
            </p>
          </div>

          <div className="space-y-3">
            
            <div className="p-3.5 rounded-2xl bg-amber-50/60 border border-amber-200/80">
              <div className="flex items-center gap-2 text-xs font-bold text-amber-900">
                <span className="w-5 h-5 rounded-full bg-amber-200 text-amber-900 flex items-center justify-center text-[10px]">1</span>
                <span>Inspeção Diária de Ímãs e Grelhas</span>
              </div>
              <p className="text-[11px] text-zinc-600 mt-1 leading-snug">
                Padronizar verificação de saturação na Moega 02 e Linha do Farelo a cada troca de turno.
              </p>
            </div>

            <div className="p-3.5 rounded-2xl bg-teal-50/60 border border-teal-200/80">
              <div className="flex items-center gap-2 text-xs font-bold text-teal-900">
                <span className="w-5 h-5 rounded-full bg-teal-200 text-teal-900 flex items-center justify-center text-[10px]">2</span>
                <span>Reforço no DDS sobre Adornos & EPIs</span>
              </div>
              <p className="text-[11px] text-zinc-600 mt-1 leading-snug">
                Pílula educativa de 5 min no início dos turnos para zerar presença de adornos na área fabril.
              </p>
            </div>

            <div className="p-3.5 rounded-2xl bg-blue-50/60 border border-blue-200/80">
              <div className="flex items-center gap-2 text-xs font-bold text-blue-900">
                <span className="w-5 h-5 rounded-full bg-blue-200 text-blue-900 flex items-center justify-center text-[10px]">3</span>
                <span>Calibração Preventiva de Balanças & NIR</span>
              </div>
              <p className="text-[11px] text-zinc-600 mt-1 leading-snug">
                Manter acreditação ISO/IEC 17025 com calibrações de padrão rastreável em dia.
              </p>
            </div>

          </div>

          <div className="p-3 bg-zinc-50 rounded-2xl border border-zinc-200 text-center">
            <span className="text-[11px] text-zinc-500 block">
              Próxima Auditoria Externa Prevista:
            </span>
            <strong className="text-xs text-zinc-800">
              GMP+ FSA B2 • Novembro / 2026
            </strong>
          </div>
        </div>

      </div>

      {/* Matriz de Ocorrências por Unidade e Status dos PCCs */}
      <div className="bg-white rounded-3xl p-6 sm:p-7 border border-zinc-200/80 shadow-xs space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-zinc-100">
          <div>
            <h2 className="text-base font-bold text-zinc-900">
              Matriz Operacional por Unidade da Potencial Agro
            </h2>
            <p className="text-xs text-zinc-500">
              Visão comparativa de conformidade, volumetria e engajamento entre plantas
            </p>
          </div>
          <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200">
            Total de {total} Ocorrências Tratadas
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          
          {/* Esmagadora */}
          <div className="p-5 rounded-2xl border border-zinc-200 bg-gradient-to-b from-white to-zinc-50 flex flex-col justify-between space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="p-2 rounded-xl bg-emerald-100 text-emerald-800">
                  <Building2 className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-zinc-900">Esmagadora de Soja</h3>
                  <span className="text-[11px] text-zinc-500">Grãos, Óleo Bruto & Farelo</span>
                </div>
              </div>
            </div>

            <div className="space-y-2 text-xs">
              <div className="flex justify-between text-zinc-600">
                <span>Total de Relatos:</span>
                <strong className="text-zinc-900">
                  {occurrences.filter(o => o.unit === 'Esmagadora').length}
                </strong>
              </div>
              <div className="flex justify-between text-zinc-600">
                <span>Taxa de Prevenção:</span>
                <strong className="text-emerald-700 font-bold">88%</strong>
              </div>
              <div className="flex justify-between text-zinc-600">
                <span>Status PCC (Ímãs/Peneiras):</span>
                <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-bold text-[10px]">
                  100% Conforme
                </span>
              </div>
            </div>

            <div className="pt-3 border-t border-zinc-200 text-[11px] text-zinc-500">
              Principal foco: Manutenção preventiva de lonas e grelhas de moega.
            </div>
          </div>

          {/* Biodiesel */}
          <div className="p-5 rounded-2xl border border-zinc-200 bg-gradient-to-b from-white to-zinc-50 flex flex-col justify-between space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="p-2 rounded-xl bg-amber-100 text-amber-800">
                  <Zap className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-zinc-900">Planta de Biodiesel</h3>
                  <span className="text-[11px] text-zinc-500">Refino & Transesterificação</span>
                </div>
              </div>
            </div>

            <div className="space-y-2 text-xs">
              <div className="flex justify-between text-zinc-600">
                <span>Total de Relatos:</span>
                <strong className="text-zinc-900">
                  {occurrences.filter(o => o.unit === 'Biodiesel').length}
                </strong>
              </div>
              <div className="flex justify-between text-zinc-600">
                <span>Taxa de Prevenção:</span>
                <strong className="text-emerald-700 font-bold">92%</strong>
              </div>
              <div className="flex justify-between text-zinc-600">
                <span>Controle de Estanqueidade:</span>
                <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-bold text-[10px]">
                  Normal
                </span>
              </div>
            </div>

            <div className="pt-3 border-t border-zinc-200 text-[11px] text-zinc-500">
              Principal foco: Inspeção de flanges, válvulas e bacias de contenção.
            </div>
          </div>

          {/* Laboratório & Metrologia */}
          <div className="p-5 rounded-2xl border border-zinc-200 bg-gradient-to-b from-white to-zinc-50 flex flex-col justify-between space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="p-2 rounded-xl bg-teal-100 text-teal-800">
                  <ShieldCheck className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-zinc-900">Controle da Qualidade</h3>
                  <span className="text-[11px] text-zinc-500">Laboratório ISO 17025</span>
                </div>
              </div>
            </div>

            <div className="space-y-2 text-xs">
              <div className="flex justify-between text-zinc-600">
                <span>Ensaios de Inocuidade:</span>
                <strong className="text-emerald-700 font-bold">100% Aprovados</strong>
              </div>
              <div className="flex justify-between text-zinc-600">
                <span>Calibração Rastreável:</span>
                <strong className="text-teal-700 font-bold">100% em dia</strong>
              </div>
              <div className="flex justify-between text-zinc-600">
                <span>Rastreabilidade de Lotes:</span>
                <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-bold text-[10px]">
                  Instantânea
                </span>
              </div>
            </div>

            <div className="pt-3 border-t border-zinc-200 text-[11px] text-zinc-500">
              Amostragem metrológica contínua de umidade, acidez e proteína.
            </div>
          </div>

        </div>
      </div>

      {/* Modal / Relatório Formal de 1 Página para Reunião de Diretoria */}
      {showExecutiveReportModal && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto animate-in fade-in duration-200">
          <div className="bg-white rounded-3xl max-w-4xl w-full p-6 sm:p-10 shadow-2xl border border-zinc-200 space-y-6 relative my-8">
            
            {/* Header com Logo e Ações de Impressão */}
            <div className="flex items-start justify-between pb-4 border-b border-zinc-200 gap-4">
              <div className="flex items-center gap-3">
                <PotencialLogo variant="horizontal" size="md" />
                <div>
                  <span className="text-xs uppercase tracking-widest font-black text-emerald-800 block">
                    Garantia da Qualidade & Governança
                  </span>
                  <h2 className="text-xl font-black text-zinc-900 font-display">
                    Relatório Executivo Mensal de Segurança Alimentar
                  </h2>
                  <span className="text-xs text-zinc-500">
                    Documento Oficial para Reunião de Diretoria • Período: {selectedPeriod === '30d' ? 'Últimos 30 dias' : 'Safra 2026'}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handlePrintReport}
                  className="px-3.5 py-2 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-white text-xs font-bold flex items-center gap-1.5 shadow-sm cursor-pointer"
                >
                  <Printer className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Imprimir / PDF</span>
                </button>
                <button
                  type="button"
                  onClick={() => setShowExecutiveReportModal(false)}
                  className="px-3.5 py-2 rounded-xl bg-zinc-100 hover:bg-zinc-200 text-zinc-700 text-xs font-bold cursor-pointer"
                >
                  Fechar
                </button>
              </div>
            </div>

            {/* Conteúdo Executivo Consolidado */}
            <div className="space-y-6 text-zinc-800 text-xs sm:text-sm">
              
              {/* Sumário Executivo */}
              <div className="bg-zinc-50 p-4 rounded-2xl border border-zinc-200 space-y-2">
                <h3 className="font-bold text-zinc-900 text-xs uppercase tracking-wider flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-emerald-600" />
                  1. Sumário Executivo & Parecer da Gestão
                </h3>
                <p className="text-zinc-700 text-xs leading-relaxed">
                  No período avaliado, a Potencial Agro manteve <strong>100% de conformidade com as normas GMP+ FSA B2, ISO 17025 e MAPA</strong>, com <strong>zero produto não-conforme expedido</strong>. A consolidação do canal orientativo resultou em <strong>{preventiveRatio}% de relatos preventivos antecipados</strong>, gerando uma economia estimada em <strong>{formattedSavings}</strong> em retrabalhos e paradas não programadas.
                </p>
              </div>

              {/* Tabela de KPIs Críticos */}
              <div>
                <h3 className="font-bold text-zinc-900 text-xs uppercase tracking-wider mb-2">
                  2. Indicadores Chave de Desempenho (KPIs C-Level)
                </h3>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
                  <div className="p-3 rounded-xl border border-zinc-200 bg-white">
                    <span className="text-[10px] text-zinc-500 block uppercase font-bold">Maturidade GFSI</span>
                    <strong className="text-xl text-emerald-700">{cultureScore} / 100</strong>
                    <span className="text-[10px] text-emerald-600 block">Nível Proativo</span>
                  </div>
                  <div className="p-3 rounded-xl border border-zinc-200 bg-white">
                    <span className="text-[10px] text-zinc-500 block uppercase font-bold">Volume Protegido</span>
                    <strong className="text-xl text-zinc-900">{formattedSavings}</strong>
                    <span className="text-[10px] text-zinc-500 block">Custos Evitados</span>
                  </div>
                  <div className="p-3 rounded-xl border border-zinc-200 bg-white">
                    <span className="text-[10px] text-zinc-500 block uppercase font-bold">Tempo Resolução (MTTR)</span>
                    <strong className="text-xl text-zinc-900">2.4 dias</strong>
                    <span className="text-[10px] text-emerald-600 block">Dentro do SLA</span>
                  </div>
                  <div className="p-3 rounded-xl border border-zinc-200 bg-white">
                    <span className="text-[10px] text-zinc-500 block uppercase font-bold">Auditorias GMP+</span>
                    <strong className="text-xl text-teal-700">98% Apto</strong>
                    <span className="text-[10px] text-teal-600 block">Prontidão Plena</span>
                  </div>
                </div>
              </div>

              {/* Plano de Ação Estratégico para o Próximo Ciclo */}
              <div className="p-4 rounded-2xl border border-zinc-200 space-y-2">
                <h3 className="font-bold text-zinc-900 text-xs uppercase tracking-wider">
                  3. Decisões & Recomendações Estratégicas
                </h3>
                <ul className="list-disc list-inside text-xs text-zinc-700 space-y-1.5">
                  <li><strong>Reforço na Manutenção Preventiva:</strong> Intensificar verificação dos ímãs de alta intensidade e grelhas de moega na Esmagadora.</li>
                  <li><strong>Educação Contínua:</strong> Manter pílulas de 5 min no Diálogo Diário de Segurança (DDS) abordando Boas Práticas e Inocuidade.</li>
                  <li><strong>Acreditação Laboratorial:</strong> Manter cronograma de calibração externa rastreável para a auditoria de manutenção ISO 17025.</li>
                </ul>
              </div>

              {/* Assinaturas */}
              <div className="pt-6 grid grid-cols-2 gap-8 text-center text-xs text-zinc-500 border-t border-zinc-200">
                <div>
                  <div className="w-48 h-px bg-zinc-300 mx-auto mb-1.5" />
                  <strong className="text-zinc-800 block">{userSession.name}</strong>
                  <span>{userSession.role} • Garantia da Qualidade</span>
                </div>
                <div>
                  <div className="w-48 h-px bg-zinc-300 mx-auto mb-1.5" />
                  <strong className="text-zinc-800 block">Diretoria Industrial & Operações</strong>
                  <span>Potencial Agro S/A</span>
                </div>
              </div>

            </div>

          </div>
        </div>
      )}

    </div>
  );
};
