import React, { useState, useMemo } from 'react';
import { 
  Search, 
  Filter, 
  Calendar, 
  Clock, 
  MapPin, 
  Tag, 
  AlertCircle, 
  Flame, 
  CheckCircle2, 
  ArrowRight, 
  RotateCcw,
  UserCheck,
  UserX,
  FileText,
  Eye,
  Plus,
  Building2,
  Zap,
  Factory
} from 'lucide-react';
import { Occurrence, OccurrenceStatus, RiskLevel, PlantUnit } from '../types';
import { isOccurrenceDelayed } from '../services/storageService';
import { CATEGORIES_LIST, PLANT_UNITS } from '../mockData';

interface OccurrenceListProps {
  occurrences: Occurrence[];
  onSelectOccurrence: (occurrence: Occurrence) => void;
  onNewOccurrence: () => void;
  initialStatusFilter?: OccurrenceStatus | 'ALL' | 'ATRASADAS';
}

export const OccurrenceList: React.FC<OccurrenceListProps> = ({
  occurrences,
  onSelectOccurrence,
  onNewOccurrence,
  initialStatusFilter = 'ALL'
}) => {
  const [selectedStatusTab, setSelectedStatusTab] = useState<OccurrenceStatus | 'ALL' | 'ATRASADAS'>(initialStatusFilter);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterUnit, setFilterUnit] = useState<string>('ALL');
  const [filterCategory, setFilterCategory] = useState('ALL');
  const [filterRisk, setFilterRisk] = useState('ALL');

  // Filtered dataset
  const filteredList = useMemo(() => {
    return occurrences.filter((occ) => {
      // Tab status filter
      if (selectedStatusTab === 'ATRASADAS') {
        if (!isOccurrenceDelayed(occ)) return false;
      } else if (selectedStatusTab !== 'ALL') {
        if (occ.status !== selectedStatusTab) return false;
      }

      // Unit filter (Esmagadora, Biodiesel, Outro)
      if (filterUnit !== 'ALL' && occ.unit !== filterUnit) {
        return false;
      }

      // Category filter
      if (filterCategory !== 'ALL' && occ.category !== filterCategory) {
        return false;
      }

      // Risk filter
      if (filterRisk !== 'ALL' && occ.riskLevel !== filterRisk) {
        return false;
      }

      // Search term matches protocol, sector (free text), description, reporter, or category
      if (searchTerm.trim()) {
        const q = searchTerm.toLowerCase().trim();
        const matchesProtocol = occ.protocolNumber.toLowerCase().includes(q);
        const matchesDesc = occ.description.toLowerCase().includes(q);
        const matchesSector = occ.sector ? occ.sector.toLowerCase().includes(q) : false;
        const matchesUnit = occ.unit ? occ.unit.toLowerCase().includes(q) : false;
        const matchesReporter = occ.reporterName ? occ.reporterName.toLowerCase().includes(q) : false;
        const matchesCat = occ.category.toLowerCase().includes(q);

        if (!matchesProtocol && !matchesDesc && !matchesSector && !matchesUnit && !matchesReporter && !matchesCat) {
          return false;
        }
      }

      return true;
    });
  }, [occurrences, selectedStatusTab, filterUnit, filterCategory, filterRisk, searchTerm]);

  // Delayed count
  const delayedCount = useMemo(() => {
    return occurrences.filter((o) => isOccurrenceDelayed(o)).length;
  }, [occurrences]);

  const getStatusBadge = (status: OccurrenceStatus) => {
    switch (status) {
      case 'RECEBIDA':
        return { label: 'Recebida', class: 'bg-blue-100 text-blue-800 border-blue-200' };
      case 'EM_ANALISE':
        return { label: 'Em Análise', class: 'bg-amber-100 text-amber-800 border-amber-200' };
      case 'PERTINENTE':
        return { label: 'Pertinente', class: 'bg-indigo-100 text-indigo-800 border-indigo-200' };
      case 'NAO_PERTINENTE':
        return { label: 'Não Pertinente', class: 'bg-zinc-100 text-zinc-700 border-zinc-300' };
      case 'EM_TRATATIVA':
        return { label: 'Em Tratativa', class: 'bg-orange-100 text-orange-800 border-orange-200' };
      case 'VALIDACAO':
        return { label: 'Em Validação', class: 'bg-purple-100 text-purple-800 border-purple-200' };
      case 'CONCLUIDA':
        return { label: 'Concluída', class: 'bg-emerald-100 text-emerald-800 border-emerald-200' };
      case 'ARQUIVADA':
        return { label: 'Arquivada', class: 'bg-zinc-200 text-zinc-700 border-zinc-300' };
    }
  };

  const getUnitBadge = (unit?: PlantUnit) => {
    switch (unit) {
      case 'Esmagadora':
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-200">
            <Building2 className="w-3 h-3 text-emerald-600" />
            Esmagadora
          </span>
        );
      case 'Biodiesel':
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-bold bg-amber-100 text-amber-800 border border-amber-200">
            <Zap className="w-3 h-3 text-amber-600" />
            Biodiesel
          </span>
        );
      case 'Outro':
      default:
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-bold bg-blue-100 text-blue-800 border border-blue-200">
            <Factory className="w-3 h-3 text-blue-600" />
            {unit || 'Outro'}
          </span>
        );
    }
  };

  const getRiskBadge = (risk?: RiskLevel) => {
    if (!risk) return <span className="text-zinc-400 text-xs">-</span>;
    switch (risk) {
      case 'CRITICO':
        return <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-rose-100 text-rose-800 border border-rose-200">Crítico</span>;
      case 'ALTO':
        return <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-orange-100 text-orange-800 border border-orange-200">Alto</span>;
      case 'MEDIO':
        return <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-amber-100 text-amber-800 border border-amber-200">Médio</span>;
      case 'BAIXO':
        return <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-200">Baixo</span>;
    }
  };

  const handleResetFilters = () => {
    setSearchTerm('');
    setFilterUnit('ALL');
    setFilterCategory('ALL');
    setFilterRisk('ALL');
    setSelectedStatusTab('ALL');
  };

  const hasActiveFilters = searchTerm !== '' || filterUnit !== 'ALL' || filterCategory !== 'ALL' || filterRisk !== 'ALL' || selectedStatusTab !== 'ALL';

  return (
    <div className="max-w-7xl mx-auto py-4 sm:py-8 px-4 sm:px-6 lg:px-8 space-y-6" id="occurrences-management-list">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-zinc-900 font-display">
            Gestão de Ocorrências • BPF & Qualidade
          </h1>
          <p className="text-xs text-zinc-500 mt-0.5">
            Triagem técnica, avaliação de risco de contaminação e planos de ação corretiva/preventiva (CAPA).
          </p>
        </div>

        <button
          type="button"
          id="btn-add-occurrence-admin"
          onClick={onNewOccurrence}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold shadow-xs transition-colors cursor-pointer self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>Nova Ocorrência</span>
        </button>
      </div>

      {/* Status Filter Tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-2 border-b border-zinc-200 scrollbar-none" id="status-filter-tabs">
        {[
          { id: 'ALL', label: 'Todas', count: occurrences.length },
          { id: 'RECEBIDA', label: 'Recebidas', count: occurrences.filter((o) => o.status === 'RECEBIDA').length },
          { id: 'EM_ANALISE', label: 'Em Análise', count: occurrences.filter((o) => o.status === 'EM_ANALISE').length },
          { id: 'PERTINENTE', label: 'Pertinentes', count: occurrences.filter((o) => o.status === 'PERTINENTE').length },
          { id: 'EM_TRATATIVA', label: 'Em Tratativa', count: occurrences.filter((o) => o.status === 'EM_TRATATIVA').length },
          { id: 'VALIDACAO', label: 'Validação', count: occurrences.filter((o) => o.status === 'VALIDACAO').length },
          { id: 'CONCLUIDA', label: 'Concluídas', count: occurrences.filter((o) => o.status === 'CONCLUIDA').length },
          { id: 'ARQUIVADA', label: 'Arquivadas', count: occurrences.filter((o) => o.status === 'ARQUIVADA').length },
          { id: 'ATRASADAS', label: 'Atrasadas', count: delayedCount, isAlert: true }
        ].map((tab) => {
          const isActive = selectedStatusTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              id={`tab-status-${tab.id.toLowerCase()}`}
              onClick={() => setSelectedStatusTab(tab.id as any)}
              className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all cursor-pointer ${
                isActive
                  ? tab.isAlert
                    ? 'bg-rose-600 text-white shadow-xs'
                    : 'bg-zinc-900 text-white shadow-xs'
                  : tab.isAlert && tab.count > 0
                  ? 'bg-rose-50 text-rose-700 hover:bg-rose-100 border border-rose-200'
                  : 'bg-white text-zinc-600 hover:bg-zinc-100 border border-zinc-200'
              }`}
            >
              <span>{tab.label}</span>
              <span className={`px-1.5 py-0.2 rounded-full text-[10px] font-bold ${
                isActive ? 'bg-white/20 text-white' : 'bg-zinc-100 text-zinc-700'
              }`}>
                {tab.count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Search & Filter Toolbar */}
      <div className="bg-white rounded-xl p-4 border border-zinc-200 shadow-xs space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
          
          {/* Search Box (busca livre por protocolo, setor digitado pelo usuário, descrição, relator) */}
          <div className="sm:col-span-5 relative">
            <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 top-3" />
            <input
              type="text"
              id="admin-search-occurrences"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Buscar por local/setor (ex: Moega, Farelo), protocolo..."
              className="w-full pl-9 pr-4 py-2 rounded-lg border border-zinc-300 text-xs text-zinc-900 bg-zinc-50/50 focus:bg-white focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
            />
          </div>

          {/* Filtro por Unidade: Esmagadora, Biodiesel, Outro */}
          <div className="sm:col-span-3">
            <select
              id="filter-unit-select"
              value={filterUnit}
              onChange={(e) => setFilterUnit(e.target.value)}
              className="w-full text-xs font-medium px-2.5 py-2 rounded-lg border border-zinc-300 bg-white text-zinc-800 focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
            >
              <option value="ALL">🏢 Todas as Unidades</option>
              <option value="Esmagadora">🌾 Esmagadora</option>
              <option value="Biodiesel">⚡ Biodiesel</option>
              <option value="Outro">🏭 Outro</option>
            </select>
          </div>

          {/* Categoria */}
          <div className="sm:col-span-2">
            <select
              id="filter-category-select"
              value={filterCategory}
              onChange={(e) => setFilterCategory(e.target.value)}
              className="w-full text-xs font-medium px-2.5 py-2 rounded-lg border border-zinc-300 bg-white text-zinc-800 focus:ring-2 focus:ring-emerald-500 focus:outline-hidden truncate"
            >
              <option value="ALL">Todas as Categorias</option>
              {CATEGORIES_LIST.map((c) => (
                <option key={c.id} value={c.id}>{c.label}</option>
              ))}
            </select>
          </div>

          {/* Risco */}
          <div className="sm:col-span-2 flex items-center gap-2">
            <select
              id="filter-risk-select"
              value={filterRisk}
              onChange={(e) => setFilterRisk(e.target.value)}
              className="w-full text-xs font-medium px-2.5 py-2 rounded-lg border border-zinc-300 bg-white text-zinc-800 focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
            >
              <option value="ALL">Todos os Riscos</option>
              <option value="CRITICO">Crítico</option>
              <option value="ALTO">Alto</option>
              <option value="MEDIO">Médio</option>
              <option value="BAIXO">Baixo</option>
            </select>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={handleResetFilters}
                className="p-2 rounded-lg bg-zinc-100 hover:bg-zinc-200 text-zinc-600 transition-colors shrink-0 cursor-pointer"
                title="Limpar filtros"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

        </div>
      </div>

      {/* Occurrences Data Table (Desktop) & Cards (Mobile) */}
      <div className="bg-white rounded-2xl border border-zinc-200 shadow-xs overflow-hidden" id="occurrences-table-container">
        
        {filteredList.length === 0 ? (
          <div className="p-12 text-center">
            <AlertCircle className="w-10 h-10 text-zinc-300 mx-auto mb-2" />
            <h3 className="text-sm font-bold text-zinc-800">Nenhuma ocorrência encontrada</h3>
            <p className="text-xs text-zinc-500 mt-0.5">Tente ajustar a unidade, filtros ou termo de busca.</p>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={handleResetFilters}
                className="mt-3 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-zinc-100 text-xs font-bold text-zinc-700 hover:bg-zinc-200 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Limpar Todos os Filtros</span>
              </button>
            )}
          </div>
        ) : (
          <>
            {/* Desktop Table */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="bg-zinc-50 border-b border-zinc-200 text-zinc-600 font-bold uppercase tracking-wider text-[10px]">
                    <th className="py-3 px-4">Protocolo</th>
                    <th className="py-3 px-4">Data/Hora</th>
                    <th className="py-3 px-4">Unidade</th>
                    <th className="py-3 px-4">Local / Setor</th>
                    <th className="py-3 px-4">Categoria BPF</th>
                    <th className="py-3 px-4">Risco</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4">Relator</th>
                    <th className="py-3 px-4">Prazo</th>
                    <th className="py-3 px-4 text-right">Ação</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-100">
                  {filteredList.map((occ) => {
                    const isDelayed = isOccurrenceDelayed(occ);
                    const statusBadge = getStatusBadge(occ.status);

                    return (
                      <tr 
                        key={occ.id} 
                        onClick={() => onSelectOccurrence(occ)}
                        className="hover:bg-emerald-50/40 cursor-pointer transition-colors group"
                      >
                        {/* Protocolo */}
                        <td className="py-3 px-4 font-mono font-bold text-zinc-900 group-hover:text-emerald-700">
                          {occ.protocolNumber}
                        </td>

                        {/* Data/Hora */}
                        <td className="py-3 px-4 text-zinc-600 whitespace-nowrap">
                          {new Date(occ.date).toLocaleDateString('pt-BR')} <span className="text-zinc-400">{occ.time}</span>
                        </td>

                        {/* Unidade */}
                        <td className="py-3 px-4 whitespace-nowrap">
                          {getUnitBadge(occ.unit)}
                        </td>

                        {/* Local / Setor livre */}
                        <td className="py-3 px-4 text-zinc-800 font-medium max-w-[200px] truncate" title={occ.sector}>
                          {occ.sector}
                        </td>

                        {/* Categoria */}
                        <td className="py-3 px-4">
                          <span className="font-semibold text-zinc-800">{occ.category}</span>
                          {occ.contaminationType && (
                            <span className="block text-[10px] text-amber-700 font-medium">
                              Perigo: {occ.contaminationType}
                            </span>
                          )}
                        </td>

                        {/* Risco */}
                        <td className="py-3 px-4">
                          {getRiskBadge(occ.riskLevel)}
                        </td>

                        {/* Status */}
                        <td className="py-3 px-4">
                          <span className={`px-2 py-0.5 rounded-full text-[11px] font-bold border ${statusBadge.class}`}>
                            {statusBadge.label}
                          </span>
                        </td>

                        {/* Relator */}
                        <td className="py-3 px-4 text-zinc-600">
                          {occ.isAnonymous ? (
                            <span className="text-zinc-400 italic">Anônimo</span>
                          ) : (
                            <span className="font-medium text-zinc-800">{occ.reporterName || 'Identificado'}</span>
                          )}
                        </td>

                        {/* Prazo / SLA */}
                        <td className="py-3 px-4 whitespace-nowrap">
                          {isDelayed ? (
                            <span className="inline-flex items-center gap-1 text-rose-700 font-bold bg-rose-50 px-2 py-0.5 rounded-md border border-rose-200 text-[10px]">
                              <Flame className="w-3 h-3 text-rose-600" />
                              Atrasada
                            </span>
                          ) : occ.treatment?.deadlineDate || occ.deadlineDate ? (
                            <span className="text-zinc-600 text-[11px]">
                              {new Date(occ.treatment?.deadlineDate || occ.deadlineDate!).toLocaleDateString('pt-BR')}
                            </span>
                          ) : (
                            <span className="text-zinc-400 text-[11px]">-</span>
                          )}
                        </td>

                        {/* Ação */}
                        <td className="py-3 px-4 text-right">
                          <button
                            type="button"
                            className="p-1.5 rounded-lg bg-zinc-100 hover:bg-emerald-600 hover:text-white text-zinc-600 transition-colors cursor-pointer"
                            title="Abrir detalhes e fluxo de tratativa"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Mobile Cards View */}
            <div className="md:hidden divide-y divide-zinc-200">
              {filteredList.map((occ) => {
                const isDelayed = isOccurrenceDelayed(occ);
                const statusBadge = getStatusBadge(occ.status);

                return (
                  <div
                    key={occ.id}
                    onClick={() => onSelectOccurrence(occ)}
                    className="p-4 space-y-2.5 hover:bg-zinc-50 transition-colors cursor-pointer"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-bold text-sm text-zinc-900">
                          {occ.protocolNumber}
                        </span>
                        {isDelayed && (
                          <span className="px-1.5 py-0.2 rounded-md bg-rose-100 text-rose-800 text-[10px] font-bold">
                            Atrasada
                          </span>
                        )}
                      </div>
                      <span className={`px-2 py-0.5 rounded-full text-[11px] font-bold border ${statusBadge.class}`}>
                        {statusBadge.label}
                      </span>
                    </div>

                    <div className="flex items-center gap-2 flex-wrap">
                      {getUnitBadge(occ.unit)}
                      <span className="text-xs font-semibold text-zinc-800">{occ.sector}</span>
                    </div>

                    <p className="text-xs text-zinc-700 line-clamp-2">
                      {occ.description}
                    </p>

                    <div className="flex items-center justify-between text-[11px] text-zinc-500 pt-1 border-t border-zinc-100">
                      <span className="font-medium text-emerald-800">{occ.category}</span>
                      <div className="flex items-center gap-2">
                        {getRiskBadge(occ.riskLevel)}
                        <span>{new Date(occ.date).toLocaleDateString('pt-BR')}</span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )}

      </div>

    </div>
  );
};
