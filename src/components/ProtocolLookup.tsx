import React, { useState, useEffect } from 'react';
import { 
  Search, 
  ShieldCheck, 
  Calendar, 
  Clock, 
  MapPin, 
  Tag, 
  CheckCircle2, 
  AlertCircle, 
  HelpCircle, 
  ArrowRight, 
  RotateCcw,
  CheckCircle,
  FileText,
  Clock3,
  UserCheck,
  UserX,
  Sparkles,
  ExternalLink
} from 'lucide-react';
import { Occurrence, OccurrenceStatus } from '../types';

interface ProtocolLookupProps {
  occurrences: Occurrence[];
  initialProtocol?: string;
  onClearInitialProtocol?: () => void;
}

export const ProtocolLookup: React.FC<ProtocolLookupProps> = ({
  occurrences,
  initialProtocol = '',
  onClearInitialProtocol
}) => {
  const [searchQuery, setSearchQuery] = useState(initialProtocol);
  const [searchedOccurrence, setSearchedOccurrence] = useState<Occurrence | null>(null);
  const [hasSearched, setHasSearched] = useState(false);

  useEffect(() => {
    if (initialProtocol) {
      setSearchQuery(initialProtocol);
      const found = occurrences.find(
        (o) => o.protocolNumber.toLowerCase().trim() === initialProtocol.toLowerCase().trim()
      );
      if (found) {
        setSearchedOccurrence(found);
        setHasSearched(true);
      }
    }
  }, [initialProtocol, occurrences]);

  const handleSearch = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!searchQuery.trim()) return;

    setHasSearched(true);
    const query = searchQuery.trim().toLowerCase();
    const found = occurrences.find(
      (o) => o.protocolNumber.toLowerCase() === query || o.id.toLowerCase() === query
    );
    setSearchedOccurrence(found || null);
  };

  const getStatusStepIndex = (status: OccurrenceStatus): number => {
    switch (status) {
      case 'RECEBIDA':
        return 0;
      case 'EM_ANALISE':
        return 1;
      case 'PERTINENTE':
      case 'NAO_PERTINENTE':
        return 2;
      case 'EM_TRATATIVA':
        return 3;
      case 'VALIDACAO':
        return 4;
      case 'CONCLUIDA':
      case 'ARQUIVADA':
        return 5;
      default:
        return 0;
    }
  };

  const getStatusBadge = (status: OccurrenceStatus) => {
    switch (status) {
      case 'RECEBIDA':
        return { label: 'Recebida', bg: 'bg-blue-100 text-blue-800 border-blue-200' };
      case 'EM_ANALISE':
        return { label: 'Em Análise', bg: 'bg-amber-100 text-amber-800 border-amber-200' };
      case 'PERTINENTE':
        return { label: 'Pertinente', bg: 'bg-indigo-100 text-indigo-800 border-indigo-200' };
      case 'NAO_PERTINENTE':
        return { label: 'Não Pertinente', bg: 'bg-zinc-100 text-zinc-700 border-zinc-300' };
      case 'EM_TRATATIVA':
        return { label: 'Em Tratativa', bg: 'bg-orange-100 text-orange-800 border-orange-200' };
      case 'VALIDACAO':
        return { label: 'Em Validação', bg: 'bg-purple-100 text-purple-800 border-purple-200' };
      case 'CONCLUIDA':
        return { label: 'Concluída', bg: 'bg-emerald-100 text-emerald-800 border-emerald-200' };
      case 'ARQUIVADA':
        return { label: 'Arquivada', bg: 'bg-zinc-200 text-zinc-700 border-zinc-300' };
    }
  };

  const currentStep = searchedOccurrence ? getStatusStepIndex(searchedOccurrence.status) : 0;
  const isRejected = searchedOccurrence?.status === 'NAO_PERTINENTE';

  return (
    <div className="max-w-4xl mx-auto py-4 sm:py-8 px-4" id="protocol-lookup-container">
      
      {/* Search Header */}
      <div className="bg-white rounded-2xl p-6 sm:p-8 shadow-xs border border-zinc-200 mb-6 text-center">
        <div className="w-12 h-12 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto mb-3">
          <Search className="w-6 h-6" />
        </div>

        <h1 className="text-xl sm:text-2xl font-bold text-zinc-900 mb-1 font-display">
          Consultar Status da Ocorrência
        </h1>
        <p className="text-xs sm:text-sm text-zinc-600 max-w-md mx-auto mb-6">
          Digite o número de protocolo (ex: <strong>OC-2026-0812</strong>) para visualizar a evolução, tratativas e parecer da Qualidade.
        </p>

        <form onSubmit={handleSearch} className="max-w-lg mx-auto flex gap-2">
          <div className="relative flex-1">
            <input
              type="text"
              id="protocol-search-input"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Digite o número de protocolo (ex: OC-2026-0812)"
              className="w-full pl-4 pr-10 py-3 rounded-xl border border-zinc-300 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 text-sm uppercase font-mono font-bold text-zinc-900 bg-white"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setSearchedOccurrence(null);
                  setHasSearched(false);
                }}
                className="absolute right-3 top-3.5 text-zinc-400 hover:text-zinc-600"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            )}
          </div>
          <button
            type="submit"
            id="protocol-search-btn"
            className="px-6 py-3 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-semibold text-sm shadow-xs transition-colors cursor-pointer shrink-0"
          >
            Consultar
          </button>
        </form>

        {/* Quick sample chips */}
        <div className="mt-4 flex flex-wrap items-center justify-center gap-1.5 text-xs text-zinc-500">
          <span>Exemplos rápidos:</span>
          {occurrences.slice(0, 4).map((occ) => (
            <button
              key={occ.protocolNumber}
              type="button"
              onClick={() => {
                setSearchQuery(occ.protocolNumber);
                setSearchedOccurrence(occ);
                setHasSearched(true);
              }}
              className="px-2.5 py-1 rounded-md bg-zinc-100 hover:bg-emerald-50 hover:text-emerald-700 font-mono text-[11px] font-semibold text-zinc-700 transition-colors"
            >
              {occ.protocolNumber}
            </button>
          ))}
        </div>
      </div>

      {/* Result Display */}
      {hasSearched && !searchedOccurrence && (
        <div className="bg-white rounded-2xl p-8 border border-zinc-200 text-center shadow-xs">
          <div className="w-12 h-12 rounded-full bg-amber-100 text-amber-600 flex items-center justify-center mx-auto mb-3">
            <AlertCircle className="w-6 h-6" />
          </div>
          <h3 className="text-base font-bold text-zinc-900 mb-1">
            Nenhuma ocorrência encontrada
          </h3>
          <p className="text-xs text-zinc-500 max-w-sm mx-auto">
            Verifique se o número de protocolo <strong>"{searchQuery}"</strong> foi digitado corretamente.
          </p>
        </div>
      )}

      {searchedOccurrence && (
        <div className="space-y-6 animate-in fade-in duration-300" id="lookup-result-card">
          
          {/* Card Principal */}
          <div className="bg-white rounded-2xl p-6 sm:p-8 border border-zinc-200 shadow-sm space-y-6">
            
            {/* Header info */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-6 border-b border-zinc-100 gap-4">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-xs font-bold uppercase tracking-wider text-emerald-800 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200">
                    Protocolo
                  </span>
                  <span className="text-xl sm:text-2xl font-black text-zinc-900 font-mono">
                    {searchedOccurrence.protocolNumber}
                  </span>
                </div>
                <p className="text-xs text-zinc-500 flex items-center gap-2 flex-wrap">
                  <span className="px-2 py-0.5 rounded-md bg-emerald-100 text-emerald-800 font-bold text-[11px]">
                    🏢 {searchedOccurrence.unit || 'Esmagadora'}
                  </span>
                  <span className="flex items-center gap-1 font-semibold text-zinc-700">
                    <MapPin className="w-3.5 h-3.5 text-zinc-400" />
                    {searchedOccurrence.sector}
                  </span>
                  <span>•</span>
                  <span className="flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5" />
                    {new Date(searchedOccurrence.date).toLocaleDateString('pt-BR')} às {searchedOccurrence.time}
                  </span>
                </p>
              </div>

              <div className="flex items-center gap-2">
                <span className={`px-3 py-1 rounded-full text-xs font-bold border ${getStatusBadge(searchedOccurrence.status).bg}`}>
                  {getStatusBadge(searchedOccurrence.status).label}
                </span>

                {searchedOccurrence.riskLevel && (
                  <span className={`px-2.5 py-1 rounded-full text-xs font-bold border ${
                    searchedOccurrence.riskLevel === 'CRITICO' ? 'bg-rose-100 text-rose-800 border-rose-200' :
                    searchedOccurrence.riskLevel === 'ALTO' ? 'bg-orange-100 text-orange-800 border-orange-200' :
                    searchedOccurrence.riskLevel === 'MEDIO' ? 'bg-amber-100 text-amber-800 border-amber-200' :
                    'bg-emerald-100 text-emerald-800 border-emerald-200'
                  }`}>
                    Risco {searchedOccurrence.riskLevel}
                  </span>
                )}
              </div>
            </div>

            {/* Workflow Timeline Indicator */}
            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-zinc-500 mb-4">
                Fluxo de Evolução da Ocorrência
              </h4>

              <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                {[
                  { label: '1. Recebida', idx: 0 },
                  { label: '2. Em Análise', idx: 1 },
                  { label: isRejected ? '2.1 Não Pertinente' : '3. Pertinente', idx: 2 },
                  { label: '4. Em Tratativa', idx: 3 },
                  { label: '5. Validação', idx: 4 },
                  { label: '6. Concluída', idx: 5 }
                ].map((step) => {
                  const isDone = currentStep > step.idx || (currentStep === step.idx && searchedOccurrence.status === 'CONCLUIDA');
                  const isCurrent = currentStep === step.idx && searchedOccurrence.status !== 'CONCLUIDA';
                  
                  return (
                    <div
                      key={step.label}
                      className={`p-2.5 rounded-xl border text-center transition-all ${
                        isDone
                          ? 'bg-emerald-50 border-emerald-300 text-emerald-900'
                          : isCurrent
                          ? isRejected
                            ? 'bg-zinc-100 border-zinc-400 text-zinc-800 ring-2 ring-zinc-300'
                            : 'bg-emerald-600 border-emerald-700 text-white font-bold shadow-xs'
                          : 'bg-zinc-50/70 border-zinc-200 text-zinc-600'
                      }`}
                    >
                      <span className="text-[11px] font-semibold block leading-tight">
                        {step.label}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Detalhes do Relato (Público) */}
            <div className="bg-zinc-50 rounded-xl p-4 sm:p-5 border border-zinc-200 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-zinc-200">
                <span className="text-xs font-bold text-zinc-700 flex items-center gap-1.5">
                  <Tag className="w-3.5 h-3.5 text-emerald-600" />
                  Categoria: <span className="text-zinc-900 font-semibold">{searchedOccurrence.category}</span>
                  {searchedOccurrence.contaminationType && (
                    <span className="ml-1 text-[11px] bg-amber-100 text-amber-800 px-2 py-0.5 rounded-md font-medium">
                      Perigo {searchedOccurrence.contaminationType}
                    </span>
                  )}
                </span>

                <span className="text-xs text-zinc-500 flex items-center gap-1">
                  {searchedOccurrence.isAnonymous ? (
                    <>
                      <UserX className="w-3.5 h-3.5 text-zinc-400" />
                      <span>Relato Anônimo</span>
                    </>
                  ) : (
                    <>
                      <UserCheck className="w-3.5 h-3.5 text-emerald-600" />
                      <span>Relator: {searchedOccurrence.reporterName}</span>
                    </>
                  )}
                </span>
              </div>

              <div>
                <p className="text-xs font-bold text-zinc-500 uppercase tracking-wider mb-1">
                  Descrição do Relato
                </p>
                <p className="text-sm text-zinc-800 whitespace-pre-line leading-relaxed">
                  {searchedOccurrence.description}
                </p>
              </div>

              {searchedOccurrence.photoUrl && (
                <div className="pt-2">
                  <p className="text-xs font-bold text-zinc-500 uppercase tracking-wider mb-1">
                    Foto Anexada pelo Relator
                  </p>
                  <div className="relative max-w-xs rounded-xl overflow-hidden border border-zinc-200 bg-zinc-900">
                    <img
                      src={searchedOccurrence.photoUrl}
                      alt="Evidência do relato"
                      className="w-full h-44 object-cover"
                    />
                    <div className="absolute bottom-2 left-2 right-2 bg-black/80 backdrop-blur-md px-2 py-1 rounded-md text-[10px] text-emerald-300 flex items-center justify-between border border-white/20">
                      <span>{searchedOccurrence.photoCapturedAt || `${new Date(searchedOccurrence.date).toLocaleDateString('pt-BR')} ${searchedOccurrence.time}`}</span>
                      <span>{searchedOccurrence.photoSource === 'camera' ? '📷 Câmera' : '🖼️ Galeria'}</span>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Ação Tomada e Resolução pela Qualidade */}
            {(searchedOccurrence.actionTaken || searchedOccurrence.orientativeNotes || searchedOccurrence.isResolved) && (
              <div className="bg-emerald-50/90 border border-emerald-300 rounded-2xl p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-bold text-emerald-950 flex items-center gap-1.5 uppercase tracking-wide">
                    <ShieldCheck className="w-4 h-4 text-emerald-700" />
                    Parecer e Ação da Qualidade
                  </h4>
                  {searchedOccurrence.isResolved && (
                    <span className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full ${
                      searchedOccurrence.isResolved === 'SIM'
                        ? 'bg-emerald-700 text-white'
                        : searchedOccurrence.isResolved === 'EM_ANDAMENTO'
                        ? 'bg-amber-600 text-white'
                        : searchedOccurrence.isResolved === 'NAO_ATENDE'
                        ? 'bg-zinc-700 text-white'
                        : 'bg-rose-600 text-white'
                    }`}>
                      {searchedOccurrence.isResolved === 'SIM'
                        ? '✅ Resolvida'
                        : searchedOccurrence.isResolved === 'EM_ANDAMENTO'
                        ? '⏳ Em Andamento'
                        : searchedOccurrence.isResolved === 'NAO_ATENDE'
                        ? 'ℹ️ Não Atende (Orientativo)'
                        : '❌ Não Resolvida'}
                    </span>
                  )}
                </div>

                {searchedOccurrence.actionTaken && (
                  <div>
                    <span className="text-[11px] font-bold text-emerald-900 block mb-0.5">Ação Tomada pela Equipe:</span>
                    <p className="text-xs text-emerald-950 bg-white/80 p-3 rounded-xl border border-emerald-200">
                      {searchedOccurrence.actionTaken}
                    </p>
                  </div>
                )}

                {searchedOccurrence.orientativeNotes && (
                  <div>
                    <span className="text-[11px] font-bold text-emerald-900 block mb-0.5">Orientação & Aprendizado Contínuo:</span>
                    <p className="text-xs text-emerald-900 bg-white/80 p-3 rounded-xl border border-emerald-200 leading-relaxed">
                      {searchedOccurrence.orientativeNotes}
                    </p>
                  </div>
                )}
              </div>
            )}

            {/* Mensagem Pública de Status */}
            <div className="bg-zinc-50 border border-zinc-200 rounded-xl p-4 flex items-start gap-3">
              <Sparkles className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
              <div className="text-xs sm:text-sm text-zinc-800 space-y-1">
                <p className="font-bold">
                  {searchedOccurrence.status === 'CONCLUIDA'
                    ? 'Ocorrência finalizada e tratativa validada pela equipe de Qualidade.'
                    : searchedOccurrence.status === 'NAO_PERTINENTE'
                    ? 'Esta ocorrência foi analisada e classificada com orientação pedagógica.'
                    : searchedOccurrence.status === 'VALIDACAO'
                    ? 'Ação corretiva executada. Em processo de validação de eficácia in loco.'
                    : searchedOccurrence.status === 'EM_TRATATIVA'
                    ? 'Plano de ação corretiva em andamento junto às áreas operacionais.'
                    : searchedOccurrence.status === 'EM_ANALISE'
                    ? 'Ocorrência em processo de triagem e análise técnica pela Qualidade.'
                    : 'Ocorrência recebida no sistema e aguardando início de triagem.'}
                </p>
                <p className="text-xs text-zinc-600 font-normal">
                  Todas as etapas de investigação, ações corretivas e monitoramento seguem os padrões de Boas Práticas de Fabricação (BPF), GMP+ FSA e ISO 17025 com cultura orientativa e não punitiva.
                </p>
              </div>
            </div>

            {/* Linha do Tempo Pública de Mudanças de Status (Esconde dados internos confidenciais) */}
            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-zinc-500 mb-3 flex items-center gap-1.5">
                <Clock3 className="w-4 h-4 text-zinc-400" />
                Linha do Tempo de Status (Pública)
              </h4>

              <div className="space-y-3 pl-2">
                {searchedOccurrence.history.map((entry, index) => (
                  <div key={entry.id || index} className="flex gap-3 text-xs">
                    <div className="flex flex-col items-center">
                      <div className="w-2.5 h-2.5 rounded-full bg-emerald-600 mt-1" />
                      {index < searchedOccurrence.history.length - 1 && (
                        <div className="w-0.5 flex-1 bg-zinc-200 my-0.5" />
                      )}
                    </div>
                    <div className="flex-1 pb-2">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-zinc-900">{entry.action}</span>
                        <span className="text-[10px] text-zinc-600">
                          {new Date(entry.timestamp).toLocaleString('pt-BR')}
                        </span>
                      </div>
                      {entry.newStatus && (
                        <span className="inline-block mt-0.5 text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200">
                          Status: {getStatusBadge(entry.newStatus).label}
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>

          </div>
        </div>
      )}

    </div>
  );
};
