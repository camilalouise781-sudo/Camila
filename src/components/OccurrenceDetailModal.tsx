import React, { useState } from 'react';
import { 
  X, 
  ShieldCheck, 
  Calendar, 
  Clock, 
  MapPin, 
  Tag, 
  UserCheck, 
  UserX, 
  CheckCircle2, 
  AlertTriangle, 
  Flame, 
  FileText, 
  Wrench, 
  Clock3, 
  Send, 
  Mail, 
  Bell, 
  Check, 
  ArrowRight, 
  Sparkles, 
  Save, 
  ShieldAlert, 
  Lock, 
  CheckCircle,
  Archive,
  HelpCircle,
  Camera,
  UploadCloud,
  ChevronRight,
  ExternalLink
} from 'lucide-react';
import { Occurrence, OccurrenceStatus, RiskLevel, UserSession, TreatmentPlan } from '../types';
import { updateOccurrenceWorkflow, isOccurrenceDelayed } from '../services/storageService';

interface OccurrenceDetailModalProps {
  occurrence: Occurrence | null;
  onClose: () => void;
  userSession: UserSession | null;
  onOccurrenceUpdated: (updated: Occurrence) => void;
}

export const OccurrenceDetailModal: React.FC<OccurrenceDetailModalProps> = ({
  occurrence,
  onClose,
  userSession,
  onOccurrenceUpdated
}) => {
  if (!occurrence) return null;

  const actor = userSession || {
    name: 'Mariana Silva (Coord. de Qualidade)',
    role: 'ADMIN'
  };

  const isDelayed = isOccurrenceDelayed(occurrence);

  // Active Tab inside modal
  const [activeTab, setActiveTab] = useState<'relato' | 'avaliacao' | 'tratativa' | 'historico' | 'notificacoes'>('relato');

  // Form states for Avaliação da Qualidade & Resolução
  const [riskLevel, setRiskLevel] = useState<RiskLevel>(occurrence.riskLevel || 'MEDIO');
  const [isPertinent, setIsPertinent] = useState<boolean>(occurrence.isPertinent !== undefined ? occurrence.isPertinent : true);
  const [isResolved, setIsResolved] = useState<'SIM' | 'NAO' | 'EM_ANDAMENTO' | 'NAO_ATENDE'>(
    occurrence.isResolved || (occurrence.status === 'CONCLUIDA' ? 'SIM' : occurrence.status === 'NAO_PERTINENTE' ? 'NAO_ATENDE' : 'EM_ANDAMENTO')
  );
  const [actionTaken, setActionTaken] = useState<string>(
    occurrence.actionTaken || occurrence.treatment?.actionDescription || ''
  );
  const [orientativeNotes, setOrientativeNotes] = useState<string>(
    occurrence.orientativeNotes || ''
  );
  const [nonPertinentReason, setNonPertinentReason] = useState(occurrence.nonPertinentReason || '');
  const [qualityFeedback, setQualityFeedback] = useState(occurrence.qualityFeedback || '');

  // Form states for Tratativa (CAPA)
  const [rootCauseMethod, setRootCauseMethod] = useState<'5_porques' | 'espinha_peixe' | 'direto'>(
    occurrence.treatment?.rootCauseMethod || '5_porques'
  );
  const [rootCauseDescription, setRootCauseDescription] = useState(occurrence.treatment?.rootCauseDescription || '');
  const [actionDescription, setActionDescription] = useState(occurrence.treatment?.actionDescription || occurrence.actionTaken || '');
  const [responsibleName, setResponsibleName] = useState(occurrence.treatment?.responsibleName || '');
  const [responsibleDepartment, setResponsibleDepartment] = useState(occurrence.treatment?.responsibleDepartment || occurrence.sector);
  const [deadlineDate, setDeadlineDate] = useState(occurrence.treatment?.deadlineDate || occurrence.deadlineDate || new Date(Date.now() + 3 * 86400000).toISOString().slice(0, 10));
  
  // Evidência de Conclusão da Tratativa
  const [evidenceDescription, setEvidenceDescription] = useState(occurrence.treatment?.evidenceDescription || '');
  const [evidencePhotoUrl, setEvidencePhotoUrl] = useState<string | undefined>(occurrence.treatment?.evidencePhotoUrl);
  
  // Validação de Eficácia
  const [validationNotes, setValidationNotes] = useState(occurrence.treatment?.validationNotes || '');
  const [isEffective, setIsEffective] = useState<boolean>(occurrence.treatment?.isEffective !== undefined ? occurrence.treatment?.isEffective : true);

  // Quick Action: Iniciar Análise
  const handleStartAnalysis = () => {
    const updated = updateOccurrenceWorkflow(
      occurrence.id,
      { status: 'EM_ANALISE' },
      actor,
      'Início de Análise Técnica',
      `Ocorrência colocada em análise técnica pelo avaliador ${actor.name}.`
    );
    if (updated) onOccurrenceUpdated(updated);
  };

  // Save Avaliação da Qualidade e Resolução
  const handleSaveEvaluation = (e: React.FormEvent) => {
    e.preventDefault();

    const nextStatus: OccurrenceStatus = 
      isResolved === 'SIM' 
        ? 'CONCLUIDA' 
        : isResolved === 'NAO_ATENDE' 
        ? 'NAO_PERTINENTE' 
        : isPertinent 
        ? 'EM_TRATATIVA' 
        : 'NAO_PERTINENTE';

    const updated = updateOccurrenceWorkflow(
      occurrence.id,
      {
        isPertinent: isResolved !== 'NAO_ATENDE' && isPertinent,
        isResolved,
        actionTaken: actionTaken.trim(),
        orientativeNotes: orientativeNotes.trim(),
        nonPertinentReason: (isResolved === 'NAO_ATENDE' || !isPertinent) ? nonPertinentReason.trim() : undefined,
        qualityFeedback: qualityFeedback.trim(),
        riskLevel,
        status: nextStatus
      },
      actor,
      `Avaliação da Qualidade • Resolução: ${isResolved}`,
      `Parecer registrado por ${actor.name}. Status de resolução: ${isResolved}. Ação tomada: ${actionTaken ? actionTaken.slice(0, 100) : 'Registrada no plano'}.`
    );

    if (updated) {
      onOccurrenceUpdated(updated);
      alert('Avaliação de qualidade e status de resolução salvos com sucesso!');
      if (isResolved === 'EM_ANDAMENTO' && isPertinent) {
        setActiveTab('tratativa');
      }
    }
  };

  // Save / Update Tratativa (CAPA)
  const handleSaveTreatmentPlan = (e: React.FormEvent) => {
    e.preventDefault();

    if (!actionDescription.trim() || !responsibleName.trim()) {
      alert('Preencha a descrição da ação e o responsável.');
      return;
    }

    const updatedTreatment: TreatmentPlan = {
      ...(occurrence.treatment || {}),
      rootCauseMethod,
      rootCauseDescription: rootCauseDescription.trim(),
      actionDescription: actionDescription.trim(),
      responsibleName: responsibleName.trim(),
      responsibleDepartment: responsibleDepartment.trim(),
      deadlineDate
    };

    const updated = updateOccurrenceWorkflow(
      occurrence.id,
      {
        treatment: updatedTreatment,
        deadlineDate,
        status: 'EM_TRATATIVA'
      },
      actor,
      'Definição de Plano de Ação (CAPA)',
      `Plano de ação estabelecido. Responsável: ${responsibleName} (${responsibleDepartment}). Prazo: ${new Date(deadlineDate).toLocaleDateString('pt-BR')}.`
    );

    if (updated) {
      onOccurrenceUpdated(updated);
      alert('Plano de ação corretiva atualizado!');
    }
  };

  // Enviar Tratativa para Validação
  const handleSendToValidation = () => {
    if (!evidenceDescription.trim()) {
      alert('Por favor informe a descrição das evidências de conclusão da ação.');
      return;
    }

    const updatedTreatment: TreatmentPlan = {
      ...(occurrence.treatment as TreatmentPlan),
      completedAt: new Date().toISOString(),
      evidenceDescription: evidenceDescription.trim(),
      evidencePhotoUrl
    };

    const updated = updateOccurrenceWorkflow(
      occurrence.id,
      {
        treatment: updatedTreatment,
        status: 'VALIDACAO'
      },
      actor,
      'Ação Executada - Aguardando Validação',
      `Evidências de resolução registradas por ${actor.name}. Aguardando validação de eficácia da Qualidade.`
    );

    if (updated) {
      onOccurrenceUpdated(updated);
      alert('Tratativa enviada para validação de eficácia da Qualidade!');
    }
  };

  // Validar Eficácia e Concluir
  const handleValidateAndComplete = () => {
    if (!validationNotes.trim()) {
      alert('Por favor preencha o parecer de validação de eficácia.');
      return;
    }

    const updatedTreatment: TreatmentPlan = {
      ...(occurrence.treatment as TreatmentPlan),
      isEffective,
      validationNotes: validationNotes.trim(),
      validatedBy: actor.name,
      validatedAt: new Date().toISOString()
    };

    const targetStatus: OccurrenceStatus = isEffective ? 'CONCLUIDA' : 'EM_TRATATIVA';

    const updated = updateOccurrenceWorkflow(
      occurrence.id,
      {
        treatment: updatedTreatment,
        status: targetStatus
      },
      actor,
      isEffective ? 'Validação de Eficácia Aprovada - Ocorrência Concluída' : 'Tratativa Ineficaz - Retornada para Ação',
      isEffective
        ? `Eficácia comprovada e validada por ${actor.name}. Ocorrência finalizada com êxito.`
        : `Tratativa considerada ineficaz por ${actor.name}. Ação corretiva reaberta.`
    );

    if (updated) {
      onOccurrenceUpdated(updated);
      alert(isEffective ? 'Ocorrência concluída com sucesso!' : 'Ocorrência retornada para nova tratativa.');
    }
  };

  // Arquivar Ocorrência
  const handleArchive = () => {
    if (window.confirm('Deseja realmente arquivar esta ocorrência?')) {
      const updated = updateOccurrenceWorkflow(
        occurrence.id,
        { status: 'ARQUIVADA' },
        actor,
        'Ocorrência Arquivada',
        `Ocorrência arquivada formalmente por ${actor.name}.`
      );
      if (updated) onOccurrenceUpdated(updated);
    }
  };

  const getStatusBadge = (status: OccurrenceStatus) => {
    switch (status) {
      case 'RECEBIDA': return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'EM_ANALISE': return 'bg-amber-100 text-amber-800 border-amber-200';
      case 'PERTINENTE': return 'bg-indigo-100 text-indigo-800 border-indigo-200';
      case 'NAO_PERTINENTE': return 'bg-zinc-100 text-zinc-700 border-zinc-300';
      case 'EM_TRATATIVA': return 'bg-orange-100 text-orange-800 border-orange-200';
      case 'VALIDACAO': return 'bg-purple-100 text-purple-800 border-purple-200';
      case 'CONCLUIDA': return 'bg-emerald-100 text-emerald-800 border-emerald-200';
      case 'ARQUIVADA': return 'bg-zinc-200 text-zinc-700 border-zinc-300';
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-zinc-950/70 backdrop-blur-xs overflow-y-auto animate-in fade-in duration-200" id="occurrence-detail-modal">
      <div 
        className="bg-white rounded-2xl shadow-2xl border border-zinc-200 w-full max-w-5xl my-auto overflow-hidden flex flex-col max-h-[92vh] animate-in zoom-in-95 duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        
        {/* Modal Header */}
        <div className="bg-zinc-900 text-white p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-zinc-800 shrink-0">
          <div>
            <div className="flex items-center gap-2 mb-1 flex-wrap">
              <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                Protocolo {occurrence.protocolNumber}
              </span>
              <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-950/80 text-emerald-200 border border-emerald-700/50">
                🏢 {occurrence.unit || 'Esmagadora'}
              </span>
              <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold border ${getStatusBadge(occurrence.status)}`}>
                {occurrence.status}
              </span>
              {isDelayed && (
                <span className="px-2 py-0.5 rounded-full text-xs font-bold bg-rose-500 text-white flex items-center gap-1 animate-pulse">
                  <Flame className="w-3 h-3" /> Atrasada
                </span>
              )}
            </div>
            <h2 className="text-lg sm:text-xl font-bold text-white font-display">
              {occurrence.sector}
            </h2>
            <p className="text-xs text-zinc-400">
              Registrado em {new Date(occurrence.date).toLocaleDateString('pt-BR')} às {occurrence.time} • Categoria: {occurrence.category}
            </p>
          </div>

          <div className="flex items-center gap-2 self-end sm:self-auto">
            {occurrence.status === 'RECEBIDA' && (
              <button
                type="button"
                onClick={handleStartAnalysis}
                className="px-3.5 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold flex items-center gap-1.5 shadow-xs transition-colors cursor-pointer"
              >
                <Clock className="w-3.5 h-3.5" />
                <span>Iniciar Análise</span>
              </button>
            )}

            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-xl text-zinc-400 hover:text-white hover:bg-zinc-800 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Workflow Progress Steps Bar */}
        <div className="bg-zinc-50 border-b border-zinc-200 px-4 sm:px-6 py-2.5 overflow-x-auto shrink-0 scrollbar-none">
          <div className="flex items-center gap-2 text-xs font-semibold whitespace-nowrap min-w-max">
            {[
              { id: 'RECEBIDA', label: '1. Recebida' },
              { id: 'EM_ANALISE', label: '2. Em Análise' },
              { id: occurrence.status === 'NAO_PERTINENTE' ? 'NAO_PERTINENTE' : 'PERTINENTE', label: occurrence.status === 'NAO_PERTINENTE' ? '2.1 Não Pertinente' : '3. Pertinente' },
              { id: 'EM_TRATATIVA', label: '4. Em Tratativa' },
              { id: 'VALIDACAO', label: '5. Validação' },
              { id: 'CONCLUIDA', label: '6. Concluída' }
            ].map((step, idx) => {
              const isCurrent = occurrence.status === step.id;
              return (
                <div key={step.id} className="flex items-center gap-2">
                  <span className={`px-2.5 py-1 rounded-lg transition-all ${
                    isCurrent
                      ? 'bg-emerald-600 text-white font-bold shadow-xs'
                      : 'bg-white text-zinc-600 border border-zinc-200'
                  }`}>
                    {step.label}
                  </span>
                  {idx < 5 && <ChevronRight className="w-3.5 h-3.5 text-zinc-400" />}
                </div>
              );
            })}
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex border-b border-zinc-200 px-4 sm:px-6 bg-white shrink-0 overflow-x-auto scrollbar-none">
          <button
            type="button"
            onClick={() => setActiveTab('relato')}
            className={`py-3 px-3.5 text-xs font-bold border-b-2 transition-all whitespace-nowrap ${
              activeTab === 'relato'
                ? 'border-emerald-600 text-emerald-700 bg-emerald-50/40'
                : 'border-transparent text-zinc-600 hover:text-zinc-900'
            }`}
          >
            1. Relato & Evidências
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('avaliacao')}
            className={`py-3 px-3.5 text-xs font-bold border-b-2 transition-all whitespace-nowrap ${
              activeTab === 'avaliacao'
                ? 'border-emerald-600 text-emerald-700 bg-emerald-50/40'
                : 'border-transparent text-zinc-600 hover:text-zinc-900'
            }`}
          >
            2. Avaliação da Qualidade (Parecer & Risco)
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('tratativa')}
            className={`py-3 px-3.5 text-xs font-bold border-b-2 transition-all whitespace-nowrap ${
              activeTab === 'tratativa'
                ? 'border-emerald-600 text-emerald-700 bg-emerald-50/40'
                : 'border-transparent text-zinc-600 hover:text-zinc-900'
            }`}
          >
            3. Tratativa & Ação Corretiva (CAPA)
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('historico')}
            className={`py-3 px-3.5 text-xs font-bold border-b-2 transition-all whitespace-nowrap ${
              activeTab === 'historico'
                ? 'border-emerald-600 text-emerald-700 bg-emerald-50/40'
                : 'border-transparent text-zinc-600 hover:text-zinc-900'
            }`}
          >
            4. Histórico Imutável ({occurrence.history.length})
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('notificacoes')}
            className={`py-3 px-3.5 text-xs font-bold border-b-2 transition-all whitespace-nowrap ${
              activeTab === 'notificacoes'
                ? 'border-emerald-600 text-emerald-700 bg-emerald-50/40'
                : 'border-transparent text-zinc-600 hover:text-zinc-900'
            }`}
          >
            5. Notificações & E-mail
          </button>
        </div>

        {/* Tab Content Body (Scrollable) */}
        <div className="p-4 sm:p-6 overflow-y-auto flex-1 bg-zinc-50/30">
          
          {/* TAB 1: RELATO & EVIDÊNCIAS */}
          {activeTab === 'relato' && (
            <div className="space-y-6 max-w-3xl">
              
              <div className="bg-white rounded-xl p-5 border border-zinc-200 shadow-xs space-y-4">
                <h3 className="text-sm font-bold text-zinc-900 flex items-center gap-2 pb-2 border-b border-zinc-100">
                  <FileText className="w-4 h-4 text-emerald-600" />
                  Dados do Relato do Colaborador
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                  <div>
                    <span className="text-zinc-500 font-semibold block mb-0.5">Unidade Operacional & Local</span>
                    <div className="p-2 rounded-lg bg-zinc-50 border border-zinc-200">
                      <p className="font-bold text-zinc-900 flex items-center gap-1.5">
                        <span className="px-1.5 py-0.2 rounded bg-emerald-100 text-emerald-800 text-[10px]">
                          {occurrence.unit || 'Esmagadora'}
                        </span>
                        <span>{occurrence.sector}</span>
                      </p>
                    </div>
                  </div>

                  <div>
                    <span className="text-zinc-500 font-semibold block mb-0.5">Identificação do Relator</span>
                    {occurrence.isAnonymous ? (
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-2 rounded-md bg-zinc-100 text-zinc-700 font-medium w-full">
                        <UserX className="w-3.5 h-3.5 text-zinc-500" />
                        Anônimo (Identidade Protegida)
                      </span>
                    ) : (
                      <div className="p-2 rounded-lg bg-emerald-50 border border-emerald-100 text-emerald-950 font-medium">
                        <p className="font-bold flex items-center gap-1.5">
                          <UserCheck className="w-3.5 h-3.5 text-emerald-600" />
                          {occurrence.reporterName}
                        </p>
                        {occurrence.reporterEmail && (
                          <p className="text-[11px] text-emerald-700 mt-0.5">
                            {occurrence.reporterEmail}
                          </p>
                        )}
                      </div>
                    )}
                  </div>

                  <div className="sm:col-span-2">
                    <span className="text-zinc-500 font-semibold block mb-0.5">Categoria & Perigo Sanitário</span>
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-bold text-zinc-900 bg-zinc-100 px-2.5 py-1 rounded-lg border border-zinc-200">
                        {occurrence.category}
                      </span>
                      {occurrence.contaminationType && (
                        <span className="px-2 py-1 rounded-lg bg-amber-100 text-amber-900 text-xs font-bold border border-amber-200">
                          Perigo de Contaminação: {occurrence.contaminationType}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <div>
                  <span className="text-xs text-zinc-500 font-semibold block mb-1">
                    Descrição Detalhada do Fato
                  </span>
                  <div className="p-4 rounded-xl bg-zinc-50 border border-zinc-200 text-zinc-800 text-xs sm:text-sm whitespace-pre-line leading-relaxed">
                    {occurrence.description}
                  </div>
                </div>

                {occurrence.photoUrl && (
                  <div>
                    <span className="text-xs text-zinc-500 font-semibold block mb-1">
                      Evidência Fotográfica Anexada
                    </span>
                    <div className="rounded-2xl border border-zinc-200 overflow-hidden max-w-md bg-zinc-900 shadow-xs relative">
                      <img
                        src={occurrence.photoUrl}
                        alt="Evidência fotográfica"
                        className="w-full h-56 object-cover opacity-95"
                      />
                      {/* Photo Timestamp & Source Tag */}
                      <div className="absolute top-2.5 left-2.5 right-2.5 flex items-center justify-between pointer-events-none">
                        <div className="bg-black/80 backdrop-blur-md px-2.5 py-1 rounded-lg text-[11px] font-medium text-emerald-300 border border-white/20 flex items-center gap-1.5 shadow-sm">
                          <Clock className="w-3 h-3 text-emerald-400" />
                          <span>{occurrence.photoCapturedAt || `${new Date(occurrence.date).toLocaleDateString('pt-BR')} às ${occurrence.time}`}</span>
                        </div>
                        {occurrence.photoSource && (
                          <div className="bg-black/80 backdrop-blur-md px-2.5 py-1 rounded-lg text-[10px] font-bold text-white border border-white/20">
                            {occurrence.photoSource === 'camera' ? '📷 Câmera' : '🖼️ Galeria'}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                )}
              </div>

              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => setActiveTab('avaliacao')}
                  className="px-5 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold flex items-center gap-2 shadow-xs transition-colors cursor-pointer"
                >
                  <span>Avançar para Avaliação & Resolução</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>

            </div>
          )}

          {/* TAB 2: AVALIAÇÃO DA QUALIDADE & RESOLUÇÃO (ORIENTATIVO) */}
          {activeTab === 'avaliacao' && (
            <form onSubmit={handleSaveEvaluation} className="space-y-6 max-w-3xl">
              
              {/* Orientative Culture Banner */}
              <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-950 flex items-start gap-3">
                <div className="p-2 rounded-xl bg-emerald-600 text-white shrink-0 shadow-xs">
                  <Sparkles className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-emerald-950">
                    Cultura de Segurança Alimentar Orientativa (Não Punitiva)
                  </h4>
                  <p className="text-[11px] text-emerald-800 mt-0.5 leading-relaxed">
                    Este canal tem como objetivo a melhoria contínua dos processos de BPF, GMP+ e ISO 17025. Os relatos são tratados com foco em solução e capacitação, sem penalização aos colaboradores. Mesmo que um relato não atenda aos critérios técnicos, fornecemos retorno orientativo e pedagógico.
                  </p>
                </div>
              </div>

              <div className="bg-white rounded-2xl p-5 sm:p-6 border border-zinc-200 shadow-xs space-y-6">
                <h3 className="text-sm font-bold text-zinc-900 flex items-center gap-2 pb-2 border-b border-zinc-100">
                  <ShieldCheck className="w-4 h-4 text-emerald-600" />
                  Triagem, Ação Tomada e Resolução da Qualidade
                </h3>

                {/* 1. Status de Resolução */}
                <div>
                  <label className="block text-xs font-bold text-zinc-900 mb-2">
                    1. Status de Resolução da Ocorrência *
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {[
                      { 
                        id: 'SIM' as const, 
                        title: 'Resolvida', 
                        desc: 'Ação tomada e o desvio foi sanado com sucesso',
                        badge: 'bg-emerald-600 text-white',
                        border: 'border-emerald-500 bg-emerald-50/50'
                      },
                      { 
                        id: 'EM_ANDAMENTO' as const, 
                        title: 'Em Andamento', 
                        desc: 'Em execução de plano corretivo ou inspeção',
                        badge: 'bg-amber-600 text-white',
                        border: 'border-amber-500 bg-amber-50/50'
                      },
                      { 
                        id: 'NAO' as const, 
                        title: 'Não Resolvida', 
                        desc: 'Pendente de tratativa ou aguardando recursos',
                        badge: 'bg-rose-600 text-white',
                        border: 'border-rose-500 bg-rose-50/50'
                      },
                      { 
                        id: 'NAO_ATENDE' as const, 
                        title: 'Não Atende / Fora de Escopo', 
                        desc: 'Relato não aplicável ao escopo de qualidade (Orientativo)',
                        badge: 'bg-zinc-700 text-white',
                        border: 'border-zinc-500 bg-zinc-100/70'
                      }
                    ].map((item) => (
                      <button
                        type="button"
                        key={item.id}
                        onClick={() => {
                          setIsResolved(item.id);
                          if (item.id === 'NAO_ATENDE') {
                            setIsPertinent(false);
                          } else {
                            setIsPertinent(true);
                          }
                        }}
                        className={`p-3.5 rounded-xl border text-left transition-all cursor-pointer ${
                          isResolved === item.id
                            ? `${item.border} ring-2 ring-emerald-500 font-bold shadow-xs`
                            : 'bg-white border-zinc-200 text-zinc-700 hover:bg-zinc-50'
                        }`}
                      >
                        <div className="flex items-center justify-between mb-1">
                          <span className="text-xs font-bold text-zinc-900">{item.title}</span>
                          <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${item.badge}`}>
                            {item.id}
                          </span>
                        </div>
                        <span className="text-[11px] text-zinc-500 block leading-tight">{item.desc}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* 2. Ação Tomada pela Qualidade */}
                <div>
                  <label className="block text-xs font-bold text-zinc-800 mb-1.5 flex items-center justify-between">
                    <span>2. Ação Tomada pela Equipe da Qualidade *</span>
                    <span className="text-[10px] text-zinc-500">O que foi executado na prática</span>
                  </label>
                  <textarea
                    rows={3}
                    value={actionTaken}
                    onChange={(e) => {
                      setActionTaken(e.target.value);
                      setActionDescription(e.target.value);
                    }}
                    placeholder="Ex: Realizada inspeção imediata na moega, acionada a manutenção para troca do componente danificado e sanitizada a área conforme POP-04..."
                    className="w-full px-3.5 py-2.5 rounded-xl border border-zinc-300 text-xs sm:text-sm text-zinc-900 bg-white focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
                  />
                </div>

                {/* 3. Postura Orientativa & Feedback Pedagógico (especialmente se Não Atende ou Para Aprendizado) */}
                <div>
                  <label className="block text-xs font-bold text-zinc-800 mb-1.5 flex items-center justify-between">
                    <span>3. Feedback Orientativo & Educativo (Não Punitivo)</span>
                    <span className="text-[10px] text-emerald-700 font-semibold">Instrução ao colaborador/área</span>
                  </label>
                  <textarea
                    rows={3}
                    value={orientativeNotes}
                    onChange={(e) => setOrientativeNotes(e.target.value)}
                    placeholder="Ex: Agradecemos a colaboração. Informamos que o desvio foi esclarecido durante o DDS de segurança alimentar, orientando a equipe sobre a correta calibração..."
                    className="w-full px-3.5 py-2.5 rounded-xl border border-zinc-300 text-xs sm:text-sm text-zinc-900 bg-white focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
                  />
                </div>

                {/* 4. Classificação de Risco (APPCC/HACCP) */}
                {isResolved !== 'NAO_ATENDE' && (
                  <div>
                    <label className="block text-xs font-bold text-zinc-800 mb-2">
                      4. Classificação do Nível de Severidade / Risco (APPCC/HACCP)
                    </label>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                      {[
                        { id: 'BAIXO' as RiskLevel, label: 'Baixo', desc: 'Desvio leve sem impacto direto no produto', bg: 'bg-emerald-50 border-emerald-300 text-emerald-900' },
                        { id: 'MEDIO' as RiskLevel, label: 'Médio', desc: 'Desvio moderado de BPF', bg: 'bg-amber-50 border-amber-300 text-amber-900' },
                        { id: 'ALTO' as RiskLevel, label: 'Alto', desc: 'Risco potencial à conformidade', bg: 'bg-orange-50 border-orange-300 text-orange-900' },
                        { id: 'CRITICO' as RiskLevel, label: 'Crítico', desc: 'Perigo direto à inocuidade', bg: 'bg-rose-50 border-rose-300 text-rose-900' }
                      ].map((item) => (
                        <button
                          type="button"
                          key={item.id}
                          onClick={() => setRiskLevel(item.id)}
                          className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                            riskLevel === item.id
                              ? `${item.bg} ring-2 ring-emerald-500 font-bold shadow-xs`
                              : 'bg-white border-zinc-200 text-zinc-600 hover:bg-zinc-50'
                          }`}
                        >
                          <span className="block text-xs font-bold">{item.label}</span>
                          <span className="block text-[10px] text-zinc-500 mt-0.5 leading-tight">{item.desc}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* 5. Parecer Técnico Complementar */}
                <div>
                  <label className="block text-xs font-bold text-zinc-800 mb-1.5 flex items-center justify-between">
                    <span>5. Parecer Técnico da Garantia da Qualidade</span>
                    <span className="text-[10px] text-zinc-500">Normas BPF / GMP+ / ISO 17025 aplicáveis</span>
                  </label>
                  <textarea
                    rows={3}
                    value={qualityFeedback}
                    onChange={(e) => setQualityFeedback(e.target.value)}
                    placeholder="Redija observações técnicas adicionais sobre padrões GMP+ FSA, requisitos ISO/IEC 17025 ou POPs aplicáveis..."
                    className="w-full px-3.5 py-2.5 rounded-xl border border-zinc-300 text-xs sm:text-sm text-zinc-900 bg-white focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
                  />
                </div>

              </div>

              <div className="flex justify-end gap-3">
                <button
                  type="submit"
                  className="px-6 py-3 rounded-2xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold flex items-center gap-2 shadow-md transition-colors cursor-pointer"
                >
                  <Save className="w-4 h-4" />
                  <span>Salvar Ação Tomada e Resolução</span>
                </button>
              </div>

            </form>
          )}

          {/* TAB 3: TRATATIVA & AÇÃO CORRETIVA (CAPA) */}
          {activeTab === 'tratativa' && (
            <div className="space-y-6 max-w-3xl">
              
              {/* Etapa A: Definição do Plano de Ação */}
              <form onSubmit={handleSaveTreatmentPlan} className="bg-white rounded-xl p-5 border border-zinc-200 shadow-xs space-y-4">
                <h3 className="text-sm font-bold text-zinc-900 flex items-center gap-2 pb-2 border-b border-zinc-100">
                  <Wrench className="w-4 h-4 text-emerald-600" />
                  Plano de Ação Corretiva & Preventiva (CAPA)
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-zinc-700 mb-1">Método de Causa Raiz</label>
                    <select
                      value={rootCauseMethod}
                      onChange={(e) => setRootCauseMethod(e.target.value as any)}
                      className="w-full text-xs font-medium px-3 py-2 rounded-lg border border-zinc-300 bg-white text-zinc-800"
                    >
                      <option value="5_porques">5 Porquês</option>
                      <option value="espinha_peixe">Diagrama de Ishikawa</option>
                      <option value="direto">Análise Direta</option>
                    </select>
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block text-xs font-bold text-zinc-700 mb-1">Diagnóstico da Causa Raiz</label>
                    <input
                      type="text"
                      value={rootCauseDescription}
                      onChange={(e) => setRootCauseDescription(e.target.value)}
                      placeholder="Ex: Fadiga mecânica na fixação por vibração contínua..."
                      className="w-full text-xs px-3 py-2 rounded-lg border border-zinc-300 bg-white text-zinc-800"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-zinc-700 mb-1">
                    Descrição da Ação Corretiva / Preventiva (O que será feito?) *
                  </label>
                  <textarea
                    required
                    rows={3}
                    value={actionDescription}
                    onChange={(e) => setActionDescription(e.target.value)}
                    placeholder="Ex: Realizar manutenção corretiva no cabeçote, trocar retentor e incluir no checklist de turno..."
                    className="w-full text-xs px-3 py-2 rounded-lg border border-zinc-300 bg-white text-zinc-800"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-zinc-700 mb-1">Responsável pela Execução *</label>
                    <input
                      type="text"
                      required
                      value={responsibleName}
                      onChange={(e) => setResponsibleName(e.target.value)}
                      placeholder="Ex: Marcos (Manutenção)"
                      className="w-full text-xs px-3 py-2 rounded-lg border border-zinc-300 bg-white text-zinc-800"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-zinc-700 mb-1">Departamento</label>
                    <input
                      type="text"
                      value={responsibleDepartment}
                      onChange={(e) => setResponsibleDepartment(e.target.value)}
                      placeholder="Ex: Manutenção Industrial"
                      className="w-full text-xs px-3 py-2 rounded-lg border border-zinc-300 bg-white text-zinc-800"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-zinc-700 mb-1">Prazo de Execução (SLA) *</label>
                    <input
                      type="date"
                      required
                      value={deadlineDate}
                      onChange={(e) => setDeadlineDate(e.target.value)}
                      className="w-full text-xs px-3 py-2 rounded-lg border border-zinc-300 bg-white text-zinc-800"
                    />
                  </div>
                </div>

                <div className="flex justify-end pt-2">
                  <button
                    type="submit"
                    className="px-5 py-2 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-white text-xs font-bold flex items-center gap-1.5 shadow-xs transition-colors cursor-pointer"
                  >
                    <Save className="w-3.5 h-3.5" />
                    <span>Salvar Plano de Ação</span>
                  </button>
                </div>
              </form>

              {/* Etapa B: Registro de Evidências de Execução */}
              <div className="bg-white rounded-xl p-5 border border-zinc-200 shadow-xs space-y-4">
                <h3 className="text-sm font-bold text-zinc-900 flex items-center gap-2 pb-2 border-b border-zinc-100">
                  <Camera className="w-4 h-4 text-emerald-600" />
                  Registro de Evidências da Ação Executada
                </h3>

                <div>
                  <label className="block text-xs font-bold text-zinc-700 mb-1">
                    Descrição da Execução e Evidências da Correção
                  </label>
                  <textarea
                    rows={3}
                    value={evidenceDescription}
                    onChange={(e) => setEvidenceDescription(e.target.value)}
                    placeholder="Ex: Peça substituída conforme O.S. nº 4091. Teste de vedação aprovado e área sanitizada..."
                    className="w-full text-xs px-3 py-2 rounded-lg border border-zinc-300 bg-white text-zinc-800"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-zinc-700 mb-1">
                    URL da Foto da Evidência (Antes/Depois)
                  </label>
                  <input
                    type="text"
                    value={evidencePhotoUrl || ''}
                    onChange={(e) => setEvidencePhotoUrl(e.target.value)}
                    placeholder="https://exemplo.com/foto_tratativa.jpg"
                    className="w-full text-xs px-3 py-2 rounded-lg border border-zinc-300 bg-white text-zinc-800"
                  />
                </div>

                <div className="flex justify-end pt-2">
                  <button
                    type="button"
                    onClick={handleSendToValidation}
                    className="px-5 py-2.5 rounded-xl bg-purple-700 hover:bg-purple-800 text-white text-xs font-bold flex items-center gap-1.5 shadow-xs transition-colors cursor-pointer"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>Encaminhar para Validação de Eficácia</span>
                  </button>
                </div>
              </div>

              {/* Etapa C: Validação de Eficácia e Conclusão */}
              <div className="bg-emerald-50/50 rounded-xl p-5 border border-emerald-200 shadow-xs space-y-4">
                <h3 className="text-sm font-bold text-emerald-950 flex items-center gap-2 pb-2 border-b border-emerald-200">
                  <CheckCircle2 className="w-4 h-4 text-emerald-700" />
                  Validação de Eficácia da Gestão de Qualidade
                </h3>

                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setIsEffective(true)}
                    className={`p-3 rounded-xl border text-xs font-bold flex items-center justify-center gap-2 transition-all ${
                      isEffective
                        ? 'bg-emerald-600 text-white shadow-xs'
                        : 'bg-white text-emerald-900 border-emerald-300'
                    }`}
                  >
                    <CheckCircle className="w-4 h-4" />
                    <span>Ação Eficaz (Concluir Ocorrência)</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setIsEffective(false)}
                    className={`p-3 rounded-xl border text-xs font-bold flex items-center justify-center gap-2 transition-all ${
                      !isEffective
                        ? 'bg-rose-600 text-white shadow-xs'
                        : 'bg-white text-rose-900 border-rose-300'
                    }`}
                  >
                    <X className="w-4 h-4" />
                    <span>Ação Ineficaz (Reabrir Tratativa)</span>
                  </button>
                </div>

                <div>
                  <label className="block text-xs font-bold text-emerald-950 mb-1">
                    Parecer de Validação de Eficácia (Auditoria In Loco) *
                  </label>
                  <textarea
                    rows={3}
                    value={validationNotes}
                    onChange={(e) => setValidationNotes(e.target.value)}
                    placeholder="Ex: Eficácia atestada através de inspeção física do equipamento e monitoramento de 3 lotes subsequentes sem reincidência..."
                    className="w-full text-xs px-3 py-2 rounded-lg border border-emerald-300 bg-white text-zinc-900"
                  />
                </div>

                <div className="flex items-center justify-between pt-2">
                  <button
                    type="button"
                    onClick={handleArchive}
                    className="px-4 py-2 rounded-xl bg-zinc-200 hover:bg-zinc-300 text-zinc-700 text-xs font-bold flex items-center gap-1.5 transition-colors"
                  >
                    <Archive className="w-3.5 h-3.5" />
                    <span>Arquivar Ocorrência</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleValidateAndComplete}
                    className="px-6 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold flex items-center gap-1.5 shadow-md transition-colors cursor-pointer"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Validar Eficácia e Finalizar Fluxo</span>
                  </button>
                </div>
              </div>

            </div>
          )}

          {/* TAB 4: HISTÓRICO IMUTÁVEL (AUDIT TRAIL) */}
          {activeTab === 'historico' && (
            <div className="space-y-4 max-w-3xl">
              
              <div className="bg-zinc-900 text-white p-4 rounded-xl flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <Lock className="w-5 h-5 text-emerald-400 shrink-0" />
                  <div>
                    <h4 className="text-xs font-bold">Trilha de Auditoria Imutável (Audit Trail)</h4>
                    <p className="text-[11px] text-zinc-400">
                      Todos os registros, datas, horários e atores são protegidos por conformidade BPF e não podem ser apagados.
                    </p>
                  </div>
                </div>
                <span className="text-xs font-mono font-bold text-emerald-400 bg-emerald-950 px-2.5 py-1 rounded-md border border-emerald-800">
                  {occurrence.history.length} Eventos
                </span>
              </div>

              <div className="bg-white rounded-xl p-5 border border-zinc-200 shadow-xs">
                <div className="relative pl-6 space-y-6 before:absolute before:left-2 before:top-2 before:bottom-2 before:w-0.5 before:bg-zinc-200">
                  {occurrence.history.map((entry, idx) => (
                    <div key={entry.id || idx} className="relative group">
                      {/* Node circle */}
                      <div className="absolute -left-6 top-1 w-4 h-4 rounded-full bg-white border-2 border-emerald-600 shadow-xs" />

                      <div className="bg-zinc-50/80 rounded-xl p-3.5 border border-zinc-200 space-y-1.5">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                          <span className="text-xs font-bold text-zinc-900">
                            {entry.action}
                          </span>
                          <span className="text-[11px] font-mono text-zinc-500">
                            {new Date(entry.timestamp).toLocaleString('pt-BR')}
                          </span>
                        </div>

                        <p className="text-xs text-zinc-700 whitespace-pre-line leading-relaxed">
                          {entry.details}
                        </p>

                        <div className="flex items-center justify-between text-[10px] text-zinc-500 pt-1 border-t border-zinc-200/60">
                          <span>Registrado por: <strong>{entry.user}</strong> {entry.role ? `(${entry.role})` : ''}</span>
                          {entry.newStatus && (
                            <span className="font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200">
                              Status: {entry.newStatus}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

            </div>
          )}

          {/* TAB 5: NOTIFICAÇÕES & E-MAIL */}
          {activeTab === 'notificacoes' && (
            <div className="space-y-6 max-w-3xl">
              
              <div className="bg-white rounded-xl p-5 border border-zinc-200 shadow-xs space-y-4">
                <h3 className="text-sm font-bold text-zinc-900 flex items-center gap-2 pb-2 border-b border-zinc-100">
                  <Mail className="w-4 h-4 text-emerald-600" />
                  Notificações Corporativas e Disparo de E-mail
                </h3>

                <p className="text-xs text-zinc-600 leading-relaxed">
                  A plataforma gera notificações automáticas para os seguintes gatilhos: 
                  <strong> Abertura de Nova Ocorrência</strong>, <strong>Mudança de Status</strong>, <strong>Prazo Próximo (SLA 48h)</strong>, 
                  <strong>Ação Atrasada</strong>, <strong>Aguardando Validação</strong> e <strong>Conclusão do Fluxo</strong>.
                </p>

                {/* Email Template Preview */}
                <div className="bg-zinc-100 rounded-xl p-4 border border-zinc-300 space-y-3 font-sans">
                  <div className="bg-white rounded-lg p-4 border border-zinc-200 shadow-xs space-y-3">
                    <div className="flex items-center justify-between border-b border-zinc-100 pb-2">
                      <div className="flex items-center gap-2">
                        <ShieldCheck className="w-5 h-5 text-emerald-600" />
                        <span className="font-bold text-xs text-zinc-900">QualiFood • Notificação de Segurança dos Alimentos</span>
                      </div>
                      <span className="text-[10px] text-zinc-400 font-mono">qualidade@qualifood.ind.br</span>
                    </div>

                    <div>
                      <h4 className="text-xs font-bold text-zinc-800">
                        [QualiFood] Atualização da Ocorrência {occurrence.protocolNumber} - {occurrence.status}
                      </h4>
                      <p className="text-[11px] text-zinc-500 mt-0.5">
                        Para: {occurrence.isAnonymous ? 'Equipe de Qualidade e Gestores de Setor' : `${occurrence.reporterEmail || occurrence.reporterName}, Gestores de Qualidade`}
                      </p>
                    </div>

                    <div className="text-xs text-zinc-700 bg-zinc-50 p-3 rounded-md border border-zinc-200 space-y-1.5">
                      <p>Prezados,</p>
                      <p>
                        A ocorrência registrada sob o protocolo <strong>{occurrence.protocolNumber}</strong> no setor <strong>{occurrence.sector}</strong> teve seu status atualizado para: <strong className="text-emerald-700">{occurrence.status}</strong>.
                      </p>
                      {occurrence.qualityFeedback && (
                        <p className="text-zinc-600 italic">
                          "Parecer Técnico: {occurrence.qualityFeedback}"
                        </p>
                      )}
                      <p className="pt-2 text-[11px] text-zinc-500">
                        Para acompanhar o histórico completo, acerte o link interno com seu número de protocolo.
                      </p>
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-2">
                  <span className="text-xs text-emerald-700 font-semibold flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4" />
                    Web Push & E-mail configurados para este protocolo.
                  </span>
                  <button
                    type="button"
                    onClick={() => alert(`Notificação de teste disparada para ${occurrence.protocolNumber}`)}
                    className="px-4 py-2 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-white text-xs font-bold flex items-center gap-1.5 shadow-xs transition-colors"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>Testar Disparo de Alerta</span>
                  </button>
                </div>

              </div>

            </div>
          )}

        </div>

      </div>
    </div>
  );
};
