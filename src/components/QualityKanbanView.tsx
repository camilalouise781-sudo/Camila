import React, { useState } from 'react';
import { 
  Occurrence, 
  OccurrenceStatus, 
  RiskLevel, 
  PlantUnit, 
  UserSession 
} from '../types';
import { 
  CheckCircle2, 
  Clock, 
  AlertTriangle, 
  ShieldCheck, 
  Search, 
  Filter, 
  ArrowRight, 
  Copy, 
  Share2, 
  ExternalLink, 
  Building2, 
  Zap, 
  Factory,
  Sparkles,
  MessageCircle,
  HelpCircle,
  TrendingUp,
  LayoutGrid,
  List
} from 'lucide-react';
import { updateOccurrenceWorkflow } from '../services/storageService';

interface QualityKanbanViewProps {
  occurrences: Occurrence[];
  userSession: UserSession;
  onSelectOccurrence: (occ: Occurrence) => void;
  onOccurrenceUpdated: (occ: Occurrence) => void;
}

const KANBAN_COLUMNS: { id: OccurrenceStatus; title: string; desc: string; badgeColor: string; bgCol: string }[] = [
  {
    id: 'RECEBIDA',
    title: '1. Triagem / Recebidas',
    desc: 'Aguardando avaliação técnica e classificação de risco',
    badgeColor: 'bg-blue-600 text-white',
    bgCol: 'bg-blue-50/40 border-blue-200'
  },
  {
    id: 'EM_TRATATIVA',
    title: '2. Em Tratativa / Ação',
    desc: 'Plano corretivo ou ação imediata em execução',
    badgeColor: 'bg-amber-600 text-white',
    bgCol: 'bg-amber-50/40 border-amber-200'
  },
  {
    id: 'VALIDACAO',
    title: '3. Validação de Eficácia',
    desc: 'Ação executada, em conferência in loco da BPF',
    badgeColor: 'bg-purple-600 text-white',
    bgCol: 'bg-purple-50/40 border-purple-200'
  },
  {
    id: 'CONCLUIDA',
    title: '4. Resolvidas & Concluídas',
    desc: 'Desvio sanado com evidência e parecer validado',
    badgeColor: 'bg-emerald-600 text-white',
    bgCol: 'bg-emerald-50/40 border-emerald-200'
  },
  {
    id: 'NAO_PERTINENTE',
    title: '5. Orientativas / Não Atende',
    desc: 'Fora de escopo com feedback educativo prestado',
    badgeColor: 'bg-zinc-700 text-white',
    bgCol: 'bg-zinc-100/60 border-zinc-300'
  }
];

export const QualityKanbanView: React.FC<QualityKanbanViewProps> = ({
  occurrences,
  userSession,
  onSelectOccurrence,
  onOccurrenceUpdated
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedUnit, setSelectedUnit] = useState<PlantUnit | 'ALL'>('ALL');
  const [selectedRisk, setSelectedRisk] = useState<RiskLevel | 'ALL'>('ALL');
  const [copiedProtocol, setCopiedProtocol] = useState<string | null>(null);
  const [whatsAppModalOcc, setWhatsAppModalOcc] = useState<Occurrence | null>(null);

  const filteredOccurrences = occurrences.filter((occ) => {
    const matchesSearch =
      occ.protocolNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
      occ.sector.toLowerCase().includes(searchTerm.toLowerCase()) ||
      occ.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (occ.reporterName && occ.reporterName.toLowerCase().includes(searchTerm.toLowerCase()));

    const matchesUnit = selectedUnit === 'ALL' || occ.unit === selectedUnit;
    const matchesRisk = selectedRisk === 'ALL' || occ.riskLevel === selectedRisk;

    return matchesSearch && matchesUnit && matchesRisk;
  });

  const getOccurrencesForColumn = (status: OccurrenceStatus) => {
    return filteredOccurrences.filter((occ) => occ.status === status);
  };

  const handleQuickMove = (occ: Occurrence, nextStatus: OccurrenceStatus, e: React.MouseEvent) => {
    e.stopPropagation();
    const updated = updateOccurrenceWorkflow(
      occ.id,
      {
        status: nextStatus,
        isResolved: nextStatus === 'CONCLUIDA' ? 'SIM' : nextStatus === 'NAO_PERTINENTE' ? 'NAO_ATENDE' : 'EM_ANDAMENTO'
      },
      {
        name: userSession.name,
        role: userSession.role
      },
      `Status atualizado para ${nextStatus}`,
      `Ocorrência movida no Quadro Kanban por ${userSession.name}.`
    );
    if (updated) {
      onOccurrenceUpdated(updated);
    }
  };

  const generateWhatsAppMessage = (occ: Occurrence) => {
    const riskEmoji = occ.riskLevel === 'CRITICO' ? '🚨' : occ.riskLevel === 'ALTO' ? '⚠️' : 'ℹ️';
    return `*${riskEmoji} ALERTA DA QUALIDADE - POTENCIAL AGRO*\n\n` +
      `*Protocolo:* #${occ.protocolNumber}\n` +
      `*Unidade:* ${occ.unit || 'Esmagadora'}\n` +
      `*Setor / Local:* ${occ.sector}\n` +
      `*Categoria:* ${occ.category} ${occ.contaminationType ? `(${occ.contaminationType})` : ''}\n` +
      `*Risco:* ${occ.riskLevel || 'EM AVALIAÇÃO'}\n` +
      `*Status Atual:* ${occ.status}\n\n` +
      `*Descrição do Fato:*\n"${occ.description}"\n\n` +
      (occ.actionTaken ? `*Ação Tomada pela Qualidade:*\n${occ.actionTaken}\n\n` : '') +
      `_Notificação emitida via Sistema de Gestão de Qualidade & Inocuidade._`;
  };

  const copyWhatsAppText = (occ: Occurrence) => {
    const text = generateWhatsAppMessage(occ);
    navigator.clipboard.writeText(text);
    setCopiedProtocol(occ.protocolNumber);
    setTimeout(() => setCopiedProtocol(null), 2500);
  };

  return (
    <div className="space-y-6" id="quality-kanban-board">
      
      {/* Top Filter & Tools Bar */}
      <div className="bg-white rounded-3xl p-5 border border-zinc-200 shadow-sm space-y-4">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-bold border border-emerald-200">
              <LayoutGrid className="w-3.5 h-3.5 text-emerald-700" />
              <span>Quadro Kanban Ágil de Tratativas (CAPA)</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-black text-zinc-900 font-display">
              Fluxo Operacional de Não-Conformidades
            </h2>
            <p className="text-xs text-zinc-500">
              Arraste ou avance as ocorrências de forma visual, gere alertas para o WhatsApp dos encarregados e monitore a resolução em tempo real.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-bold text-zinc-700 bg-zinc-100 px-3 py-1.5 rounded-xl">
              Total: <strong>{filteredOccurrences.length}</strong> registros
            </span>
          </div>
        </div>

        {/* Filters Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 border-t border-zinc-100">
          <div className="relative">
            <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 top-3" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Buscar por protocolo, setor, descrição..."
              className="w-full pl-10 pr-3 py-2 rounded-xl border border-zinc-300 text-xs text-zinc-900 bg-white focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
            />
          </div>

          <select
            value={selectedUnit}
            onChange={(e) => setSelectedUnit(e.target.value as any)}
            className="w-full px-3 py-2 rounded-xl border border-zinc-300 text-xs text-zinc-900 bg-white focus:ring-2 focus:ring-emerald-500 focus:outline-hidden font-semibold"
          >
            <option value="ALL">🏢 Todas as Unidades (Esmagadora, Biodiesel, Outro)</option>
            <option value="Esmagadora">🏭 Esmagadora de Soja</option>
            <option value="Biodiesel">⚡ Usina de Biodiesel</option>
            <option value="Outro">🌾 Outras Áreas / Armazenagem</option>
          </select>

          <select
            value={selectedRisk}
            onChange={(e) => setSelectedRisk(e.target.value as any)}
            className="w-full px-3 py-2 rounded-xl border border-zinc-300 text-xs text-zinc-900 bg-white focus:ring-2 focus:ring-emerald-500 focus:outline-hidden font-semibold"
          >
            <option value="ALL">🎯 Todos os Níveis de Severidade / Risco</option>
            <option value="CRITICO">🚨 Crítico (Perigo Imediato APPCC)</option>
            <option value="ALTO">⚠️ Alto Risco</option>
            <option value="MEDIO">🟡 Médio Risco BPF</option>
            <option value="BAIXO">🟢 Baixo Risco</option>
          </select>
        </div>
      </div>

      {/* Kanban 5 Columns Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 xl:grid-cols-5 gap-4 items-start overflow-x-auto pb-4">
        {KANBAN_COLUMNS.map((col) => {
          const colOccurrences = getOccurrencesForColumn(col.id);

          return (
            <div
              key={col.id}
              className={`rounded-3xl border ${col.bgCol} p-3.5 flex flex-col min-h-[500px] shadow-xs`}
            >
              {/* Column Header */}
              <div className="flex items-center justify-between pb-2 mb-3 border-b border-black/10">
                <div className="min-w-0 pr-1">
                  <h3 className="text-xs font-black text-zinc-900 truncate">
                    {col.title}
                  </h3>
                  <span className="text-[10px] text-zinc-500 block leading-tight truncate">
                    {col.desc}
                  </span>
                </div>
                <span className={`text-[11px] font-black px-2 py-0.5 rounded-full ${col.badgeColor} shrink-0`}>
                  {colOccurrences.length}
                </span>
              </div>

              {/* Cards List */}
              <div className="space-y-3 flex-1 overflow-y-auto max-h-[700px] pr-0.5">
                {colOccurrences.length === 0 ? (
                  <div className="py-8 text-center text-zinc-400 text-xs font-medium border-2 border-dashed border-black/10 rounded-2xl">
                    Nenhuma ocorrência
                  </div>
                ) : (
                  colOccurrences.map((occ) => {
                    const isCrit = occ.riskLevel === 'CRITICO';
                    const isHigh = occ.riskLevel === 'ALTO';

                    return (
                      <div
                        key={occ.id}
                        onClick={() => onSelectOccurrence(occ)}
                        className="bg-white rounded-2xl p-3.5 border border-zinc-200/90 shadow-xs hover:shadow-md hover:border-emerald-500 transition-all cursor-pointer space-y-2.5 group relative"
                      >
                        {/* Top Protocol & Unit */}
                        <div className="flex items-center justify-between gap-1">
                          <span className="text-[10px] font-mono font-bold text-zinc-600 bg-zinc-100 px-2 py-0.5 rounded-md">
                            #{occ.protocolNumber}
                          </span>

                          <span className={`text-[10px] font-bold px-2 py-0.5 rounded-md ${
                            occ.unit === 'Esmagadora'
                              ? 'bg-emerald-100 text-emerald-800'
                              : occ.unit === 'Biodiesel'
                              ? 'bg-amber-100 text-amber-800'
                              : 'bg-blue-100 text-blue-800'
                          }`}>
                            {occ.unit || 'Esmagadora'}
                          </span>
                        </div>

                        {/* Location / Sector */}
                        <div className="space-y-0.5">
                          <span className="text-xs font-bold text-zinc-900 block group-hover:text-emerald-700 transition-colors">
                            {occ.sector}
                          </span>
                          <span className="text-[11px] font-semibold text-zinc-500 block truncate">
                            {occ.category} {occ.contaminationType ? `• ${occ.contaminationType}` : ''}
                          </span>
                        </div>

                        {/* Description snippet */}
                        <p className="text-xs text-zinc-600 line-clamp-2 leading-relaxed bg-zinc-50/70 p-2 rounded-xl border border-zinc-100">
                          {occ.description}
                        </p>

                        {/* Photo Thumbnail if exists */}
                        {occ.photoUrl && (
                          <div className="relative rounded-xl overflow-hidden h-20 bg-zinc-900 border border-zinc-200">
                            <img src={occ.photoUrl} alt="Evidência" className="w-full h-full object-cover" />
                            <div className="absolute bottom-1 right-1 bg-black/80 backdrop-blur-xs px-1.5 py-0.5 rounded text-[9px] text-emerald-300 font-bold">
                              📷 Foto anexada
                            </div>
                          </div>
                        )}

                        {/* Action Taken Badge if recorded */}
                        {occ.actionTaken && (
                          <div className="text-[10px] text-emerald-900 bg-emerald-50 px-2 py-1 rounded-lg font-medium border border-emerald-200 truncate">
                            ⚡ <strong>Ação:</strong> {occ.actionTaken}
                          </div>
                        )}

                        {/* Bottom Status & Quick Action Buttons */}
                        <div className="pt-2 border-t border-zinc-100 flex items-center justify-between gap-1">
                          {/* Risk Badge */}
                          <span className={`text-[10px] font-extrabold px-2 py-0.5 rounded-md ${
                            isCrit
                              ? 'bg-rose-100 text-rose-800 border border-rose-300'
                              : isHigh
                              ? 'bg-orange-100 text-orange-800'
                              : occ.riskLevel === 'MEDIO'
                              ? 'bg-amber-100 text-amber-800'
                              : 'bg-emerald-100 text-emerald-800'
                          }`}>
                            {occ.riskLevel || 'Pendente'}
                          </span>

                          {/* Quick WhatsApp / Quick Action */}
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                copyWhatsAppText(occ);
                              }}
                              className="p-1 rounded-lg text-zinc-500 hover:text-emerald-700 hover:bg-emerald-50 transition-colors"
                              title="Copiar texto para WhatsApp da Manutenção/Turno"
                            >
                              {copiedProtocol === occ.protocolNumber ? (
                                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                              ) : (
                                <MessageCircle className="w-4 h-4 text-emerald-600" />
                              )}
                            </button>

                            {/* Quick Next Stage Advance */}
                            {col.id === 'RECEBIDA' && (
                              <button
                                type="button"
                                onClick={(e) => handleQuickMove(occ, 'EM_TRATATIVA', e)}
                                className="px-2 py-1 rounded-lg bg-amber-500 hover:bg-amber-600 text-white text-[10px] font-bold flex items-center gap-0.5"
                                title="Mover para Em Tratativa"
                              >
                                <span>Tratar</span>
                                <ArrowRight className="w-3 h-3" />
                              </button>
                            )}

                            {col.id === 'EM_TRATATIVA' && (
                              <button
                                type="button"
                                onClick={(e) => handleQuickMove(occ, 'VALIDACAO', e)}
                                className="px-2 py-1 rounded-lg bg-purple-600 hover:bg-purple-700 text-white text-[10px] font-bold flex items-center gap-0.5"
                                title="Mover para Validação"
                              >
                                <span>Validar</span>
                                <ArrowRight className="w-3 h-3" />
                              </button>
                            )}

                            {col.id === 'VALIDACAO' && (
                              <button
                                type="button"
                                onClick={(e) => handleQuickMove(occ, 'CONCLUIDA', e)}
                                className="px-2 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-[10px] font-bold flex items-center gap-0.5"
                                title="Finalizar e Concluir"
                              >
                                <span>Concluir</span>
                                <CheckCircle2 className="w-3 h-3" />
                              </button>
                            )}
                          </div>
                        </div>

                      </div>
                    );
                  })
                )}
              </div>
            </div>
          );
        })}
      </div>

    </div>
  );
};
