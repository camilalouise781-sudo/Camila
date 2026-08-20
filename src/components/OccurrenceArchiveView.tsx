import React, { useState, useMemo } from 'react';
import { Occurrence, OccurrenceStatus, PlantUnit, UserSession } from '../types';
import { updateOccurrenceWorkflow } from '../services/storageService';
import { 
  Archive, 
  CheckCircle2, 
  Search, 
  Filter, 
  Download, 
  FileText, 
  Printer, 
  Eye, 
  Calendar, 
  Building2, 
  ShieldCheck, 
  Sparkles, 
  CheckSquare, 
  AlertCircle,
  Tag,
  Clock,
  UserCheck,
  Wheat,
  Flame,
  Droplets,
  FolderCheck,
  ChevronRight
} from 'lucide-react';

interface OccurrenceArchiveViewProps {
  occurrences: Occurrence[];
  userSession: UserSession | null;
  onSelectOccurrence: (occ: Occurrence) => void;
  onOccurrenceUpdated: (occ: Occurrence) => void;
}

export const OccurrenceArchiveView: React.FC<OccurrenceArchiveViewProps> = ({
  occurrences,
  userSession,
  onSelectOccurrence,
  onOccurrenceUpdated
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedUnit, setSelectedUnit] = useState<PlantUnit | 'TODAS'>('TODAS');
  const [selectedCategory, setSelectedCategory] = useState<string>('TODAS');
  const [selectedStatus, setSelectedStatus] = useState<'TODOS' | 'CONCLUIDA' | 'ARQUIVADA'>('TODOS');
  
  // Quick finalize modal
  const [isFinalizeModalOpen, setIsFinalizeModalOpen] = useState(false);
  const [finalizeTargetId, setFinalizeTargetId] = useState<string>('');
  const [finalizeNotes, setFinalizeNotes] = useState('');
  const [finalizeEvidence, setFinalizeEvidence] = useState('');

  // Pending occurrences that can be finalized
  const pendingOccurrences = occurrences.filter(
    (o) => o.status !== 'CONCLUIDA' && o.status !== 'ARQUIVADA' && o.status !== 'NAO_PERTINENTE'
  );

  // Archived & Concluded occurrences
  const archivedOccurrences = useMemo(() => {
    return occurrences.filter((o) => {
      const isConcludedOrArchived = o.status === 'CONCLUIDA' || o.status === 'ARQUIVADA';
      if (!isConcludedOrArchived) return false;

      const matchesSearch = 
        o.protocolNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
        o.sector.toLowerCase().includes(searchTerm.toLowerCase()) ||
        o.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (o.treatment?.actionDescription && o.treatment.actionDescription.toLowerCase().includes(searchTerm.toLowerCase())) ||
        (o.resolvedBy && o.resolvedBy.toLowerCase().includes(searchTerm.toLowerCase())) ||
        (o.treatment?.validationNotes && o.treatment.validationNotes.toLowerCase().includes(searchTerm.toLowerCase()));

      const matchesUnit = selectedUnit === 'TODAS' || o.unit === selectedUnit;
      const matchesCategory = selectedCategory === 'TODAS' || o.category === selectedCategory;
      const matchesStatus = selectedStatus === 'TODOS' || o.status === selectedStatus;

      return matchesSearch && matchesUnit && matchesCategory && matchesStatus;
    });
  }, [occurrences, searchTerm, selectedUnit, selectedCategory, selectedStatus]);

  // Handle Quick Finalization
  const handleQuickFinalize = (e: React.FormEvent) => {
    e.preventDefault();
    if (!finalizeTargetId) {
      alert('Selecione uma ocorrência para finalizar.');
      return;
    }
    if (!finalizeNotes.trim()) {
      alert('Informe o parecer final de conclusão da ocorrência.');
      return;
    }

    const targetOcc = occurrences.find((o) => o.id === finalizeTargetId);
    if (!targetOcc) return;

    const actor = {
      name: userSession ? userSession.name : 'Camila Louise',
      role: userSession ? userSession.role : 'Diretor'
    };

    const updatedTreatment = {
      ...(targetOcc.treatment || { actionDescription: targetOcc.actionTaken || 'Ação Corretiva Concluída', responsibleName: 'Equipe de Qualidade', responsibleDepartment: 'Garantia da Qualidade', deadlineDate: targetOcc.date }),
      completedAt: new Date().toISOString(),
      isEffective: true,
      validationNotes: finalizeNotes.trim(),
      evidenceDescription: finalizeEvidence.trim() || targetOcc.treatment?.evidenceDescription || 'Ação validada e arquivada formalmente.',
      validatedBy: actor.name,
      validatedAt: new Date().toISOString()
    };

    const updated = updateOccurrenceWorkflow(
      targetOcc.id,
      {
        status: 'CONCLUIDA',
        isResolved: 'SIM',
        resolvedAt: new Date().toISOString(),
        resolvedBy: actor.name,
        qualityFeedback: finalizeNotes.trim(),
        treatment: updatedTreatment
      },
      actor,
      'Finalização e Arquivamento de Ocorrência',
      `Ocorrência finalizada e arquivada por ${actor.name}. Parecer de conclusão: "${finalizeNotes.trim()}". Salvo no Arquivo Histórico.`
    );

    if (updated) {
      onOccurrenceUpdated(updated);
      setIsFinalizeModalOpen(false);
      setFinalizeTargetId('');
      setFinalizeNotes('');
      setFinalizeEvidence('');
      alert(`Ocorrência ${updated.protocolNumber} finalizada com êxito e gravada no Arquivo Histórico!`);
    }
  };

  // Export to CSV
  const handleExportCSV = () => {
    const headers = [
      'Protocolo',
      'Data Relato',
      'Unidade',
      'Setor/Equipamento',
      'Categoria',
      'Status',
      'Risco',
      'Responsavel Validacao',
      'Data Conclusao',
      'Parecer da Qualidade / Eficacia'
    ];

    const rows = archivedOccurrences.map((o) => [
      `"${o.protocolNumber}"`,
      `"${o.date}"`,
      `"${o.unit || 'Esmagadora'}"`,
      `"${o.sector.replace(/"/g, '""')}"`,
      `"${o.category}"`,
      `"${o.status}"`,
      `"${o.riskLevel || 'MEDIO'}"`,
      `"${o.resolvedBy || o.treatment?.validatedBy || 'Camila Louise'}"`,
      `"${o.resolvedAt || o.treatment?.validatedAt || o.updatedAt}"`,
      `"${(o.qualityFeedback || o.treatment?.validationNotes || o.actionTaken || '').replace(/"/g, '""')}"`
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,\uFEFF' + [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `Arquivo_Ocorrencias_Concluidas_PotencialAgro_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Print summary dossier
  const handlePrintDossier = () => {
    window.print();
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto" id="occurrence-archive-view">
      
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-zinc-900 via-slate-900 to-emerald-950 rounded-3xl p-6 sm:p-8 text-white shadow-xl border border-zinc-700/50">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 text-xs font-bold border border-emerald-400/30">
              <FolderCheck className="w-3.5 h-3.5 text-emerald-400" />
              <span>Repositório Oficial & Auditoria</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black font-display text-white">
              Arquivo de Ocorrências Concluídas & Finalizadas
            </h1>
            <p className="text-xs sm:text-sm text-zinc-300 max-w-2xl leading-relaxed">
              Consulte todo o histórico de não conformidades tratadas, com laudos de eficácia, evidências fotográficas e assinaturas técnicas da <strong>Potencial Agro</strong> (Esmagadora de Soja, Biodiesel e Glicerina).
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setIsFinalizeModalOpen(true)}
              className="px-4 py-2.5 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs sm:text-sm shadow-md transition-all inline-flex items-center gap-2 cursor-pointer"
            >
              <CheckSquare className="w-4 h-4" />
              <span>Finalizar Ocorrência</span>
            </button>
            <button
              type="button"
              onClick={handleExportCSV}
              className="px-3.5 py-2.5 rounded-2xl bg-zinc-800 hover:bg-zinc-700 text-zinc-200 font-bold text-xs sm:text-sm border border-zinc-700 shadow-xs transition-all inline-flex items-center gap-1.5 cursor-pointer"
              title="Exportar dados para Excel / CSV"
            >
              <Download className="w-4 h-4 text-emerald-400" />
              <span>Planilha CSV</span>
            </button>
            <button
              type="button"
              onClick={handlePrintDossier}
              className="px-3.5 py-2.5 rounded-2xl bg-zinc-800 hover:bg-zinc-700 text-zinc-200 font-bold text-xs sm:text-sm border border-zinc-700 shadow-xs transition-all inline-flex items-center gap-1.5 cursor-pointer"
              title="Imprimir relatório do arquivo"
            >
              <Printer className="w-4 h-4 text-emerald-400" />
              <span>Imprimir</span>
            </button>
          </div>
        </div>
      </div>

      {/* KPI Stats Bar */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-3xl border border-zinc-200 shadow-xs flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-emerald-100 text-emerald-800 flex items-center justify-center font-black">
            <CheckCircle2 className="w-6 h-6" />
          </div>
          <div>
            <span className="text-xs font-bold text-zinc-500 uppercase tracking-wider block">Total no Arquivo</span>
            <span className="text-2xl font-black text-zinc-900">{archivedOccurrences.length}</span>
            <span className="text-[11px] text-emerald-700 font-semibold block">100% Auditáveis</span>
          </div>
        </div>

        <div className="bg-white p-5 rounded-3xl border border-zinc-200 shadow-xs flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-800 flex items-center justify-center font-black">
            <Wheat className="w-6 h-6" />
          </div>
          <div>
            <span className="text-xs font-bold text-zinc-500 uppercase tracking-wider block">Esmagadora de Soja</span>
            <span className="text-2xl font-black text-zinc-900">
              {archivedOccurrences.filter(o => o.unit === 'Esmagadora' || !o.unit).length}
            </span>
            <span className="text-[11px] text-zinc-500 block">Grãos, Óleo & Farelo</span>
          </div>
        </div>

        <div className="bg-white p-5 rounded-3xl border border-zinc-200 shadow-xs flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-800 flex items-center justify-center font-black">
            <Flame className="w-6 h-6" />
          </div>
          <div>
            <span className="text-xs font-bold text-zinc-500 uppercase tracking-wider block">Biodiesel</span>
            <span className="text-2xl font-black text-zinc-900">
              {archivedOccurrences.filter(o => o.unit === 'Biodiesel').length}
            </span>
            <span className="text-[11px] text-zinc-500 block">Transesterificação B100</span>
          </div>
        </div>

        <div className="bg-white p-5 rounded-3xl border border-zinc-200 shadow-xs flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-800 flex items-center justify-center font-black">
            <Droplets className="w-6 h-6" />
          </div>
          <div>
            <span className="text-xs font-bold text-zinc-500 uppercase tracking-wider block">Refino de Glicerina</span>
            <span className="text-2xl font-black text-zinc-900">
              {archivedOccurrences.filter(o => o.unit === 'Glicerina').length}
            </span>
            <span className="text-[11px] text-zinc-500 block">Glicerina USP & Loura</span>
          </div>
        </div>
      </div>

      {/* Filters & Search Control Bar */}
      <div className="bg-white p-4 sm:p-5 rounded-3xl border border-zinc-200 shadow-xs space-y-4">
        <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
          
          {/* Search bar */}
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 top-3.5" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Buscar por protocolo, setor, descrição, validação ou responsável..."
              className="w-full pl-10 pr-4 py-2.5 rounded-2xl border border-zinc-200 bg-zinc-50/50 text-xs sm:text-sm focus:ring-2 focus:ring-emerald-500 focus:outline-hidden text-zinc-900"
            />
          </div>

          {/* Unit Switcher */}
          <div className="flex flex-wrap items-center gap-1.5 p-1 bg-zinc-100 rounded-2xl">
            <button
              type="button"
              onClick={() => setSelectedUnit('TODAS')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                selectedUnit === 'TODAS' ? 'bg-white text-zinc-900 shadow-xs' : 'text-zinc-600 hover:text-zinc-900'
              }`}
            >
              Todas Unidades
            </button>
            <button
              type="button"
              onClick={() => setSelectedUnit('Esmagadora')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all inline-flex items-center gap-1 cursor-pointer ${
                selectedUnit === 'Esmagadora' ? 'bg-emerald-800 text-white shadow-xs' : 'text-zinc-600 hover:text-zinc-900'
              }`}
            >
              <Wheat className="w-3.5 h-3.5" />
              <span>Esmagadora</span>
            </button>
            <button
              type="button"
              onClick={() => setSelectedUnit('Biodiesel')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all inline-flex items-center gap-1 cursor-pointer ${
                selectedUnit === 'Biodiesel' ? 'bg-amber-700 text-white shadow-xs' : 'text-zinc-600 hover:text-zinc-900'
              }`}
            >
              <Flame className="w-3.5 h-3.5" />
              <span>Biodiesel</span>
            </button>
            <button
              type="button"
              onClick={() => setSelectedUnit('Glicerina')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all inline-flex items-center gap-1 cursor-pointer ${
                selectedUnit === 'Glicerina' ? 'bg-blue-800 text-white shadow-xs' : 'text-zinc-600 hover:text-zinc-900'
              }`}
            >
              <Droplets className="w-3.5 h-3.5" />
              <span>Glicerina</span>
            </button>
          </div>

        </div>
      </div>

      {/* Archived Cards List */}
      <div className="space-y-4">
        {archivedOccurrences.map((occ) => (
          <div
            key={occ.id}
            className="bg-white rounded-3xl border border-zinc-200 shadow-xs hover:shadow-md transition-all overflow-hidden p-5 sm:p-6 space-y-4"
          >
            {/* Top Row: Badges & Protocol */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-zinc-100 pb-3">
              <div className="flex flex-wrap items-center gap-2">
                <span className="px-3 py-1 rounded-full text-xs font-black bg-zinc-900 text-emerald-400 font-mono">
                  {occ.protocolNumber}
                </span>
                <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-50 text-emerald-800 border border-emerald-200 flex items-center gap-1">
                  <Building2 className="w-3 h-3 text-emerald-600" />
                  {occ.unit || 'Esmagadora'}
                </span>
                <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-zinc-100 text-zinc-700 border border-zinc-200">
                  {occ.category}
                </span>
                <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800 border border-emerald-200 flex items-center gap-1">
                  <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                  Finalizada / Concluída
                </span>
              </div>

              <div className="text-xs text-zinc-500 flex items-center gap-2">
                <Calendar className="w-3.5 h-3.5 text-zinc-400" />
                <span>Registrado em: <strong>{new Date(occ.createdAt).toLocaleDateString('pt-BR')}</strong></span>
              </div>
            </div>

            {/* Middle Row: Sector, Description, Quality Resolution */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
              
              {/* Col 1: Setor e Desvio Original */}
              <div className="space-y-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-500 block">
                  Local / Setor Fabril:
                </span>
                <h3 className="text-sm font-bold text-zinc-900 leading-snug">
                  {occ.sector}
                </h3>
                <p className="text-xs text-zinc-600 leading-relaxed bg-zinc-50 p-3 rounded-2xl border border-zinc-100">
                  {occ.description}
                </p>
                {occ.photoUrl && (
                  <div className="flex items-center gap-2 pt-1">
                    <img 
                      src={occ.photoUrl} 
                      alt="Evidência" 
                      className="w-12 h-12 rounded-xl object-cover border border-zinc-200 shadow-xs" 
                    />
                    <span className="text-[11px] text-zinc-500 font-medium">
                      Foto anexada ao processo ({occ.photoSource === 'camera' ? 'Câmera' : 'Galeria'})
                    </span>
                  </div>
                )}
              </div>

              {/* Col 2: Tratativa & Causa Raiz */}
              <div className="space-y-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-500 block">
                  Ação Corretiva Executada (CAPA):
                </span>
                <div className="bg-emerald-50/50 p-3 rounded-2xl border border-emerald-100 text-xs text-zinc-800 space-y-2 leading-relaxed">
                  <p>
                    <strong>Ação:</strong> {occ.treatment?.actionDescription || occ.actionTaken || 'Ação corretiva implementada.'}
                  </p>
                  {occ.treatment?.rootCauseDescription && (
                    <p className="text-zinc-600 text-[11px]">
                      <strong>Causa Raiz:</strong> {occ.treatment.rootCauseDescription}
                    </p>
                  )}
                  {occ.treatment?.responsibleName && (
                    <p className="text-zinc-600 text-[11px]">
                      <strong>Responsável:</strong> {occ.treatment.responsibleName} ({occ.treatment.responsibleDepartment})
                    </p>
                  )}
                </div>
              </div>

              {/* Col 3: Parecer Técnico e Validação da Garantia da Qualidade */}
              <div className="space-y-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-800 flex items-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                  Validação da Garantia da Qualidade:
                </span>
                <div className="bg-zinc-900 text-zinc-200 p-3.5 rounded-2xl border border-zinc-800 text-xs space-y-2 leading-relaxed shadow-xs">
                  <p className="text-zinc-300">
                    "{occ.treatment?.validationNotes || occ.qualityFeedback || 'Eficácia validada in loco. Não conformidade corrigida conforme padrões BPF e GMP+.'}"
                  </p>
                  <div className="pt-2 border-t border-zinc-800 flex items-center justify-between text-[11px]">
                    <span className="text-emerald-400 font-bold flex items-center gap-1">
                      <UserCheck className="w-3.5 h-3.5" />
                      Validado por: {occ.resolvedBy || occ.treatment?.validatedBy || 'Camila Louise'}
                    </span>
                    <span className="text-zinc-400">
                      {occ.resolvedAt ? new Date(occ.resolvedAt).toLocaleDateString('pt-BR') : 'Concluído'}
                    </span>
                  </div>
                </div>
              </div>

            </div>

            {/* Bottom Row: Actions */}
            <div className="pt-3 border-t border-zinc-100 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs">
              <span className="text-zinc-500 font-medium">
                Histórico com <strong>{occ.history.length}</strong> etapas registradas de forma imutável.
              </span>
              
              <button
                type="button"
                onClick={() => onSelectOccurrence(occ)}
                className="px-4 py-2 rounded-xl bg-zinc-100 hover:bg-zinc-200 text-zinc-900 font-bold transition-all inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Eye className="w-4 h-4 text-emerald-700" />
                <span>Ver Dossiê e Histórico Completo</span>
                <ChevronRight className="w-3.5 h-3.5 text-zinc-400" />
              </button>
            </div>

          </div>
        ))}

        {archivedOccurrences.length === 0 && (
          <div className="bg-white rounded-3xl p-12 text-center border border-zinc-200 shadow-xs space-y-3">
            <Archive className="w-12 h-12 text-zinc-300 mx-auto" />
            <h3 className="text-base font-bold text-zinc-800">Nenhuma ocorrência encontrada no arquivo</h3>
            <p className="text-xs text-zinc-500 max-w-md mx-auto">
              Utilize o botão <strong>"Finalizar Ocorrência"</strong> acima para concluir qualquer ocorrência pendente e salvá-la permanentemente neste repositório.
            </p>
          </div>
        )}
      </div>

      {/* QUICK FINALIZE MODAL */}
      {isFinalizeModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-zinc-950/70 backdrop-blur-xs overflow-y-auto">
          <div 
            className="bg-white rounded-3xl shadow-2xl border border-zinc-200 w-full max-w-xl p-6 sm:p-8 space-y-5 animate-in zoom-in-95 duration-150"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-zinc-100 pb-3">
              <div className="flex items-center gap-2">
                <div className="p-2 rounded-xl bg-emerald-100 text-emerald-800">
                  <CheckSquare className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-zinc-900">Finalizar e Arquivar Ocorrência</h3>
                  <p className="text-xs text-zinc-500">Grave a resolução definitiva no Arquivo Histórico</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsFinalizeModalOpen(false)}
                className="text-zinc-400 hover:text-zinc-700 text-xl font-bold p-1"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleQuickFinalize} className="space-y-4">
              
              {/* Select Occurrence */}
              <div>
                <label className="block text-xs font-bold text-zinc-700 mb-1.5">
                  1. Selecione a Ocorrência a ser Finalizada: <span className="text-rose-500">*</span>
                </label>
                {pendingOccurrences.length > 0 ? (
                  <select
                    value={finalizeTargetId}
                    onChange={(e) => setFinalizeTargetId(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-2xl border border-zinc-300 bg-white text-xs sm:text-sm font-medium focus:ring-2 focus:ring-emerald-500 focus:outline-hidden text-zinc-900"
                    required
                  >
                    <option value="">-- Escolha uma ocorrência aberta --</option>
                    {pendingOccurrences.map((occ) => (
                      <option key={occ.id} value={occ.id}>
                        {occ.protocolNumber} - [{occ.unit || 'Esmagadora'}] {occ.sector} ({occ.status})
                      </option>
                    ))}
                  </select>
                ) : (
                  <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-2xl text-xs text-emerald-900">
                    Todas as ocorrências ativas já estão finalizadas no arquivo!
                  </div>
                )}
              </div>

              {/* Resolution / Validation Notes */}
              <div>
                <label className="block text-xs font-bold text-zinc-700 mb-1.5">
                  2. Parecer Técnico de Conclusão e Eficácia (Qualidade): <span className="text-rose-500">*</span>
                </label>
                <textarea
                  rows={3}
                  value={finalizeNotes}
                  onChange={(e) => setFinalizeNotes(e.target.value)}
                  placeholder="Ex: Ação corretiva inspecionada in loco. Tela substituída com laudo de malha aprovado e teste de hermeticidade 100% conforme BPF."
                  className="w-full px-3.5 py-2.5 rounded-2xl border border-zinc-300 bg-white text-xs sm:text-sm focus:ring-2 focus:ring-emerald-500 focus:outline-hidden text-zinc-900"
                  required
                />
              </div>

              {/* Evidence description */}
              <div>
                <label className="block text-xs font-bold text-zinc-700 mb-1.5">
                  3. Descrição das Evidências / Documentos Comprobatórios:
                </label>
                <input
                  type="text"
                  value={finalizeEvidence}
                  onChange={(e) => setFinalizeEvidence(e.target.value)}
                  placeholder="Ex: Ordem de Manutenção OM-4089 anexada e laudo de calibração metrológica."
                  className="w-full px-3.5 py-2.5 rounded-2xl border border-zinc-300 bg-white text-xs sm:text-sm focus:ring-2 focus:ring-emerald-500 focus:outline-hidden text-zinc-900"
                />
              </div>

              <div className="p-3 bg-zinc-50 rounded-2xl border border-zinc-200 text-[11px] text-zinc-600 flex items-center gap-2">
                <UserCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>
                  Esta finalização será assinada tecnicamente por <strong>{userSession ? userSession.name : 'Camila Louise'}</strong>.
                </span>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-zinc-100">
                <button
                  type="button"
                  onClick={() => setIsFinalizeModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-xs font-bold text-zinc-600 hover:text-zinc-900 cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={pendingOccurrences.length === 0}
                  className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow-md transition-all inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Concluir e Salvar no Arquivo</span>
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

    </div>
  );
};
