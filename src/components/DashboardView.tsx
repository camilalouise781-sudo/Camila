import React, { useState, useMemo } from 'react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  PieChart, 
  Pie, 
  Cell, 
  Legend, 
  LineChart, 
  Line 
} from 'recharts';
import { 
  TrendingUp, 
  AlertTriangle, 
  CheckCircle2, 
  Clock, 
  Archive, 
  FileSpreadsheet, 
  Printer, 
  Filter, 
  RotateCcw,
  ShieldAlert,
  Flame,
  ShieldCheck,
  AlertCircle,
  Calendar,
  Layers,
  Building2,
  Zap,
  Factory
} from 'lucide-react';
import { Occurrence, OccurrenceStatus, RiskLevel, PlantUnit } from '../types';
import { isOccurrenceDelayed } from '../services/storageService';
import { CATEGORIES_LIST, PLANT_UNITS } from '../mockData';

interface DashboardViewProps {
  occurrences: Occurrence[];
  onSelectOccurrence: (occurrence: Occurrence) => void;
  onFilterByStatus: (status: OccurrenceStatus | 'ATRASADAS') => void;
  onNavigateToArchive?: () => void;
}

const RISK_COLORS: Record<RiskLevel, string> = {
  CRITICO: '#e11d48', // rose-600
  ALTO: '#ea580c',    // orange-600
  MEDIO: '#eab308',   // yellow-500
  BAIXO: '#10b981'    // emerald-500
};

const UNIT_COLORS: Record<PlantUnit, string> = {
  'Esmagadora': '#059669', // emerald-600
  'Biodiesel': '#d97706',  // amber-600
  'Glicerina': '#2563eb',  // blue-600
  'Outro': '#7c3aed'       // purple-600
};

export const DashboardView: React.FC<DashboardViewProps> = ({
  occurrences,
  onSelectOccurrence,
  onFilterByStatus,
  onNavigateToArchive
}) => {
  // Filter states
  const [filterPeriod, setFilterPeriod] = useState<'all' | '7d' | '30d' | 'this_month'>('all');
  const [filterUnit, setFilterUnit] = useState<string>('ALL');
  const [filterCategory, setFilterCategory] = useState<string>('ALL');
  const [filterRisk, setFilterRisk] = useState<string>('ALL');
  const [filterSectorSearch, setFilterSectorSearch] = useState<string>('');

  // Filter occurrences based on dynamic controls
  const filteredOccurrences = useMemo(() => {
    return occurrences.filter((occ) => {
      // Period filter
      if (filterPeriod !== 'all') {
        const occDate = new Date(occ.date).getTime();
        const now = new Date().getTime();
        const daysDiff = (now - occDate) / (1000 * 3600 * 24);

        if (filterPeriod === '7d' && daysDiff > 7) return false;
        if (filterPeriod === '30d' && daysDiff > 30) return false;
        if (filterPeriod === 'this_month') {
          const occMonth = new Date(occ.date).getMonth();
          const currentMonth = new Date().getMonth();
          if (occMonth !== currentMonth) return false;
        }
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

      // Sector / Local keyword search
      if (filterSectorSearch.trim()) {
        const term = filterSectorSearch.toLowerCase().trim();
        if (!occ.sector.toLowerCase().includes(term)) {
          return false;
        }
      }

      return true;
    });
  }, [occurrences, filterPeriod, filterUnit, filterCategory, filterRisk, filterSectorSearch]);

  // Totalizers / KPI Calculations
  const stats = useMemo(() => {
    const total = filteredOccurrences.length;
    const novas = filteredOccurrences.filter((o) => o.status === 'RECEBIDA').length;
    const emAnalise = filteredOccurrences.filter((o) => o.status === 'EM_ANALISE').length;
    const pertinentes = filteredOccurrences.filter((o) => o.isPertinent === true || o.status === 'PERTINENTE').length;
    const naoPertinentes = filteredOccurrences.filter((o) => o.status === 'NAO_PERTINENTE').length;
    const emTratativa = filteredOccurrences.filter((o) => o.status === 'EM_TRATATIVA').length;
    const validacao = filteredOccurrences.filter((o) => o.status === 'VALIDACAO').length;
    const concluidas = filteredOccurrences.filter((o) => o.status === 'CONCLUIDA').length;
    const arquivadas = filteredOccurrences.filter((o) => o.status === 'ARQUIVADA').length;
    const atrasadas = filteredOccurrences.filter((o) => isOccurrenceDelayed(o)).length;
    const criticas = filteredOccurrences.filter((o) => o.riskLevel === 'CRITICO' && o.status !== 'CONCLUIDA' && o.status !== 'ARQUIVADA').length;

    // Taxa de resolução
    const resolutionRate = total > 0 ? Math.round((concluidas / total) * 100) : 0;

    return {
      total,
      novas,
      emAnalise,
      pertinentes,
      naoPertinentes,
      emTratativa,
      validacao,
      concluidas,
      arquivadas,
      atrasadas,
      criticas,
      resolutionRate
    };
  }, [filteredOccurrences]);

  // Chart Data 1: By Unit (Esmagadora vs Biodiesel vs Glicerina vs Outro)
  const unitData = useMemo(() => {
    const map: Record<string, number> = {
      'Esmagadora': 0,
      'Biodiesel': 0,
      'Glicerina': 0,
      'Outro': 0
    };
    filteredOccurrences.forEach((o) => {
      const u = o.unit || 'Esmagadora';
      map[u] = (map[u] || 0) + 1;
    });
    return [
      { name: 'Esmagadora de Soja', count: map['Esmagadora'], color: UNIT_COLORS['Esmagadora'] },
      { name: 'Biodiesel', count: map['Biodiesel'], color: UNIT_COLORS['Biodiesel'] },
      { name: 'Glicerina', count: map['Glicerina'], color: UNIT_COLORS['Glicerina'] },
      { name: 'Outro / Lab', count: map['Outro'], color: UNIT_COLORS['Outro'] }
    ];
  }, [filteredOccurrences]);

  // Chart Data 2: Top Sectors / Locais Reportados
  const sectorData = useMemo(() => {
    const map: Record<string, number> = {};
    filteredOccurrences.forEach((o) => {
      const shortSector = o.sector.length > 25 ? o.sector.slice(0, 23) + '...' : o.sector;
      map[shortSector] = (map[shortSector] || 0) + 1;
    });
    return Object.entries(map)
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 6);
  }, [filteredOccurrences]);

  // Chart Data 3: By Category (Pareto)
  const categoryData = useMemo(() => {
    const map: Record<string, number> = {};
    filteredOccurrences.forEach((o) => {
      map[o.category] = (map[o.category] || 0) + 1;
    });
    return Object.entries(map)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value);
  }, [filteredOccurrences]);

  // Chart Data 4: Risk Level Distribution
  const riskData = useMemo(() => {
    const map: Record<RiskLevel, number> = {
      CRITICO: 0,
      ALTO: 0,
      MEDIO: 0,
      BAIXO: 0
    };
    filteredOccurrences.forEach((o) => {
      if (o.riskLevel) {
        map[o.riskLevel] = (map[o.riskLevel] || 0) + 1;
      }
    });
    return [
      { name: 'Crítico', value: map.CRITICO, level: 'CRITICO' as RiskLevel, color: RISK_COLORS.CRITICO },
      { name: 'Alto', value: map.ALTO, level: 'ALTO' as RiskLevel, color: RISK_COLORS.ALTO },
      { name: 'Médio', value: map.MEDIO, level: 'MEDIO' as RiskLevel, color: RISK_COLORS.MEDIO },
      { name: 'Baixo', value: map.BAIXO, level: 'BAIXO' as RiskLevel, color: RISK_COLORS.BAIXO }
    ].filter((item) => item.value > 0);
  }, [filteredOccurrences]);

  // Chart Data 5: Monthly Timeline / Trend
  const timelineData = useMemo(() => {
    const map: Record<string, { month: string; total: number; resolved: number }> = {};
    
    // Group by month
    const months = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'];
    
    // Seed with last 4 months
    const now = new Date();
    for (let i = 3; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const key = `${months[d.getMonth()]}/${d.getFullYear().toString().slice(2)}`;
      map[key] = { month: key, total: 0, resolved: 0 };
    }

    filteredOccurrences.forEach((o) => {
      const d = new Date(o.date);
      const key = `${months[d.getMonth()]}/${d.getFullYear().toString().slice(2)}`;
      if (!map[key]) {
        map[key] = { month: key, total: 0, resolved: 0 };
      }
      map[key].total += 1;
      if (o.status === 'CONCLUIDA') {
        map[key].resolved += 1;
      }
    });

    return Object.values(map);
  }, [filteredOccurrences]);

  // Export to CSV
  const handleExportCSV = () => {
    const headers = [
      'Protocolo',
      'Data',
      'Hora',
      'Unidade',
      'Local_Setor',
      'Categoria',
      'Status',
      'Risco',
      'Pertinente',
      'Relator',
      'Prazo_Tratativa',
      'Descrição'
    ];

    const rows = filteredOccurrences.map((o) => [
      o.protocolNumber,
      o.date,
      o.time,
      `"${o.unit || 'Esmagadora'}"`,
      `"${o.sector.replace(/"/g, '""')}"`,
      o.category,
      o.status,
      o.riskLevel || 'N/A',
      o.isPertinent !== undefined ? (o.isPertinent ? 'Sim' : 'Não') : 'Pendente',
      o.isAnonymous ? 'Anônimo' : `"${(o.reporterName || '').replace(/"/g, '""')}"`,
      o.treatment?.deadlineDate || o.deadlineDate || 'N/A',
      `"${o.description.replace(/"/g, '""')}"`
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `potencial_agro_relatorio_qualidade_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handlePrint = () => {
    window.print();
  };

  const resetFilters = () => {
    setFilterPeriod('all');
    setFilterUnit('ALL');
    setFilterCategory('ALL');
    setFilterRisk('ALL');
    setFilterSectorSearch('');
  };

  const hasActiveFilters = filterPeriod !== 'all' || filterUnit !== 'ALL' || filterCategory !== 'ALL' || filterRisk !== 'ALL' || filterSectorSearch !== '';

  return (
    <div className="max-w-7xl mx-auto py-4 sm:py-8 px-4 sm:px-6 lg:px-8 space-y-6" id="dashboard-view">
      
      {/* Top Banner with Actions */}
      <div className="bg-white rounded-2xl p-6 border border-zinc-200 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-black text-zinc-900 font-display">
              Dashboard de Garantia da Qualidade & Inocuidade
            </h1>
            <span className="flex h-2.5 w-2.5 relative">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500"></span>
            </span>
          </div>
          <p className="text-xs text-zinc-500 mt-0.5">
            Monitoramento analítico de desvios de BPF, perigos de contaminação e planos de ação corretiva (CAPA).
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            id="export-csv-btn"
            onClick={handleExportCSV}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-zinc-100 hover:bg-zinc-200 text-zinc-700 text-xs font-bold transition-colors shadow-xs cursor-pointer"
            title="Exportar dados para Excel / CSV"
          >
            <FileSpreadsheet className="w-4 h-4 text-emerald-600" />
            <span>Exportar CSV</span>
          </button>

          <button
            type="button"
            id="print-report-btn"
            onClick={handlePrint}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold transition-colors shadow-xs cursor-pointer"
            title="Imprimir / Salvar PDF"
          >
            <Printer className="w-4 h-4" />
            <span>Imprimir Relatório</span>
          </button>
        </div>
      </div>

      {/* Filter Toolbar */}
      <div className="bg-white rounded-xl p-4 border border-zinc-200 shadow-xs space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold uppercase tracking-wider text-zinc-600 flex items-center gap-1.5">
            <Filter className="w-3.5 h-3.5 text-emerald-600" />
            Filtros do Painel
          </span>
          
          {hasActiveFilters && (
            <button
              type="button"
              onClick={resetFilters}
              className="text-xs font-semibold text-emerald-700 hover:text-emerald-800 flex items-center gap-1 cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Limpar filtros</span>
            </button>
          )}
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
          
          {/* Período */}
          <div>
            <label className="block text-[11px] font-semibold text-zinc-500 mb-1">Período</label>
            <select
              id="dash-filter-period"
              value={filterPeriod}
              onChange={(e) => setFilterPeriod(e.target.value as any)}
              className="w-full text-xs font-medium px-2.5 py-1.5 rounded-lg border border-zinc-300 bg-zinc-50 text-zinc-800 focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
            >
              <option value="all">Todo o Histórico</option>
              <option value="this_month">Mês Atual</option>
              <option value="30d">Últimos 30 dias</option>
              <option value="7d">Últimos 7 dias</option>
            </select>
          </div>

          {/* Unidade: Esmagadora / Biodiesel / Glicerina / Outro */}
          <div>
            <label className="block text-[11px] font-semibold text-zinc-500 mb-1">Unidade</label>
            <select
              id="dash-filter-unit"
              value={filterUnit}
              onChange={(e) => setFilterUnit(e.target.value)}
              className="w-full text-xs font-medium px-2.5 py-1.5 rounded-lg border border-zinc-300 bg-zinc-50 text-zinc-800 focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
            >
              <option value="ALL">🏢 Todas as Unidades</option>
              <option value="Esmagadora">🌾 Esmagadora de Soja</option>
              <option value="Biodiesel">⚡ Biodiesel</option>
              <option value="Glicerina">💧 Refino de Glicerina</option>
              <option value="Outro">🏭 Outro / Lab</option>
            </select>
          </div>

          {/* Buscar Local/Setor digitado */}
          <div>
            <label className="block text-[11px] font-semibold text-zinc-500 mb-1">Local / Setor</label>
            <input
              type="text"
              id="dash-filter-sector-search"
              value={filterSectorSearch}
              onChange={(e) => setFilterSectorSearch(e.target.value)}
              placeholder="Ex: Moega, Silo, Farelo..."
              className="w-full text-xs font-medium px-2.5 py-1.5 rounded-lg border border-zinc-300 bg-zinc-50 text-zinc-800 focus:ring-2 focus:ring-emerald-500 focus:outline-hidden placeholder:text-zinc-400"
            />
          </div>

          {/* Categoria */}
          <div>
            <label className="block text-[11px] font-semibold text-zinc-500 mb-1">Categoria BPF</label>
            <select
              id="dash-filter-category"
              value={filterCategory}
              onChange={(e) => setFilterCategory(e.target.value)}
              className="w-full text-xs font-medium px-2.5 py-1.5 rounded-lg border border-zinc-300 bg-zinc-50 text-zinc-800 focus:ring-2 focus:ring-emerald-500 focus:outline-hidden truncate"
            >
              <option value="ALL">Todas ({CATEGORIES_LIST.length})</option>
              {CATEGORIES_LIST.map((c) => (
                <option key={c.id} value={c.id}>{c.label}</option>
              ))}
            </select>
          </div>

          {/* Risco */}
          <div>
            <label className="block text-[11px] font-semibold text-zinc-500 mb-1">Nível de Risco</label>
            <select
              id="dash-filter-risk"
              value={filterRisk}
              onChange={(e) => setFilterRisk(e.target.value)}
              className="w-full text-xs font-medium px-2.5 py-1.5 rounded-lg border border-zinc-300 bg-zinc-50 text-zinc-800 focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
            >
              <option value="ALL">Todos os Riscos</option>
              <option value="CRITICO">Crítico</option>
              <option value="ALTO">Alto</option>
              <option value="MEDIO">Médio</option>
              <option value="BAIXO">Baixo</option>
            </select>
          </div>

        </div>
      </div>

      {/* KPI Real-Time Cards Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3" id="kpi-metrics-grid">
        
        {/* Total */}
        <div className="bg-white rounded-xl p-3.5 border border-zinc-200 shadow-xs flex flex-col justify-between">
          <span className="text-[11px] font-bold text-zinc-500 uppercase tracking-tight">Total</span>
          <div className="flex items-baseline justify-between mt-2">
            <span className="text-2xl font-black text-zinc-900">{stats.total}</span>
            <span className="text-[10px] text-zinc-400 font-medium">ocorrências</span>
          </div>
        </div>

        {/* Novas / Recebidas */}
        <div 
          onClick={() => onFilterByStatus('RECEBIDA')}
          className="bg-blue-50/70 hover:bg-blue-100/70 border border-blue-200 rounded-xl p-3.5 shadow-xs cursor-pointer transition-all flex flex-col justify-between group"
        >
          <span className="text-[11px] font-bold text-blue-800 uppercase tracking-tight">Novas (Recebidas)</span>
          <div className="flex items-baseline justify-between mt-2">
            <span className="text-2xl font-black text-blue-950 group-hover:scale-105 transition-transform">{stats.novas}</span>
            <span className="text-[10px] text-blue-700 font-semibold">triagem</span>
          </div>
        </div>

        {/* Em Análise */}
        <div 
          onClick={() => onFilterByStatus('EM_ANALISE')}
          className="bg-amber-50/70 hover:bg-amber-100/70 border border-amber-200 rounded-xl p-3.5 shadow-xs cursor-pointer transition-all flex flex-col justify-between group"
        >
          <span className="text-[11px] font-bold text-amber-800 uppercase tracking-tight">Em Análise</span>
          <div className="flex items-baseline justify-between mt-2">
            <span className="text-2xl font-black text-amber-950 group-hover:scale-105 transition-transform">{stats.emAnalise}</span>
            <span className="text-[10px] text-amber-700 font-semibold">parecer</span>
          </div>
        </div>

        {/* Pertinentes */}
        <div 
          onClick={() => onFilterByStatus('PERTINENTE')}
          className="bg-indigo-50/70 hover:bg-indigo-100/70 border border-indigo-200 rounded-xl p-3.5 shadow-xs cursor-pointer transition-all flex flex-col justify-between group"
        >
          <span className="text-[11px] font-bold text-indigo-800 uppercase tracking-tight">Pertinentes</span>
          <div className="flex items-baseline justify-between mt-2">
            <span className="text-2xl font-black text-indigo-950 group-hover:scale-105 transition-transform">{stats.pertinentes}</span>
            <span className="text-[10px] text-indigo-700 font-semibold">procedentes</span>
          </div>
        </div>

        {/* Em Tratativa */}
        <div 
          onClick={() => onFilterByStatus('EM_TRATATIVA')}
          className="bg-orange-50/70 hover:bg-orange-100/70 border border-orange-200 rounded-xl p-3.5 shadow-xs cursor-pointer transition-all flex flex-col justify-between group"
        >
          <span className="text-[11px] font-bold text-orange-800 uppercase tracking-tight">Em Tratativa</span>
          <div className="flex items-baseline justify-between mt-2">
            <span className="text-2xl font-black text-orange-950 group-hover:scale-105 transition-transform">{stats.emTratativa}</span>
            <span className="text-[10px] text-orange-700 font-semibold">ações CAPA</span>
          </div>
        </div>

        {/* Validação */}
        <div 
          onClick={() => onFilterByStatus('VALIDACAO')}
          className="bg-purple-50/70 hover:bg-purple-100/70 border border-purple-200 rounded-xl p-3.5 shadow-xs cursor-pointer transition-all flex flex-col justify-between group"
        >
          <span className="text-[11px] font-bold text-purple-800 uppercase tracking-tight">Validação</span>
          <div className="flex items-baseline justify-between mt-2">
            <span className="text-2xl font-black text-purple-950 group-hover:scale-105 transition-transform">{stats.validacao}</span>
            <span className="text-[10px] text-purple-700 font-semibold">eficácia</span>
          </div>
        </div>

        {/* Concluídas */}
        <div 
          onClick={() => onFilterByStatus('CONCLUIDA')}
          className="bg-emerald-50/70 hover:bg-emerald-100/70 border border-emerald-200 rounded-xl p-3.5 shadow-xs cursor-pointer transition-all flex flex-col justify-between group"
        >
          <span className="text-[11px] font-bold text-emerald-800 uppercase tracking-tight">Concluídas</span>
          <div className="flex items-baseline justify-between mt-2">
            <span className="text-2xl font-black text-emerald-950 group-hover:scale-105 transition-transform">{stats.concluidas}</span>
            <span className="text-[10px] text-emerald-700 font-semibold">{stats.resolutionRate}%</span>
          </div>
        </div>

        {/* Atrasadas / Críticas */}
        <div 
          onClick={() => onFilterByStatus('ATRASADAS')}
          className={`border rounded-xl p-3.5 shadow-xs cursor-pointer transition-all flex flex-col justify-between group ${
            stats.atrasadas > 0
              ? 'bg-rose-50 border-rose-300 text-rose-900 ring-2 ring-rose-200'
              : 'bg-zinc-50 border-zinc-200 text-zinc-600'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-tight">Atrasadas</span>
            {stats.atrasadas > 0 && <Flame className="w-3.5 h-3.5 text-rose-600 animate-bounce" />}
          </div>
          <div className="flex items-baseline justify-between mt-2">
            <span className="text-2xl font-black text-rose-700 group-hover:scale-105 transition-transform">{stats.atrasadas}</span>
            <span className="text-[10px] font-semibold text-rose-600">SLA vencido</span>
          </div>
        </div>

      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Chart 1: Ocorrências por Unidade Operacional */}
        <div className="bg-white rounded-2xl p-6 border border-zinc-200 shadow-xs space-y-4">
          <div className="flex items-center justify-between pb-2 border-b border-zinc-100">
            <div>
              <h3 className="text-sm font-bold text-zinc-900">Distribuição por Unidade Operacional</h3>
              <p className="text-xs text-zinc-500">Volume de ocorrências na Esmagadora, Biodiesel e Outras áreas</p>
            </div>
            <span className="text-xs font-semibold px-2 py-0.5 rounded-md bg-zinc-100 text-zinc-700">
              Unidades
            </span>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={unitData} margin={{ top: 10, right: 30, left: 10, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e4e4e7" />
                <XAxis dataKey="name" stroke="#71717a" fontSize={12} />
                <YAxis allowDecimals={false} stroke="#71717a" fontSize={11} />
                <Tooltip 
                  formatter={(value: any) => [`${value} ocorrência(s)`, 'Total']}
                  contentStyle={{ backgroundColor: '#18181b', color: '#fff', borderRadius: '8px', border: 'none' }}
                />
                <Bar dataKey="count" radius={[6, 6, 0, 0]}>
                  {unitData.map((entry, index) => (
                    <Cell key={`cell-unit-${index}`} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 2: Pareto por Categoria de BPF */}
        <div className="bg-white rounded-2xl p-6 border border-zinc-200 shadow-xs space-y-4">
          <div className="flex items-center justify-between pb-2 border-b border-zinc-100">
            <div>
              <h3 className="text-sm font-bold text-zinc-900">Categorias de BPF & Segurança Alimentar</h3>
              <p className="text-xs text-zinc-500">Frequência por tipo de desvio (Contaminação, Higiene, etc.)</p>
            </div>
            <span className="text-xs font-semibold px-2 py-0.5 rounded-md bg-zinc-100 text-zinc-700">
              Categorias
            </span>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={categoryData.slice(0, 7)} margin={{ top: 5, right: 10, left: 0, bottom: 25 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e4e4e7" />
                <XAxis dataKey="name" stroke="#71717a" fontSize={10} interval={0} angle={-20} textAnchor="end" />
                <YAxis stroke="#71717a" fontSize={11} allowDecimals={false} />
                <Tooltip 
                  formatter={(value: any) => [`${value} ocorrência(s)`, 'Frequência']}
                  contentStyle={{ backgroundColor: '#18181b', color: '#fff', borderRadius: '8px', border: 'none' }}
                />
                <Bar dataKey="value" fill="#4f46e5" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 3: Matriz de Risco & Severidade */}
        <div className="bg-white rounded-2xl p-6 border border-zinc-200 shadow-xs space-y-4">
          <div className="flex items-center justify-between pb-2 border-b border-zinc-100">
            <div>
              <h3 className="text-sm font-bold text-zinc-900">Matriz de Risco & Severidade</h3>
              <p className="text-xs text-zinc-500">Classificação da Qualidade quanto à criticidade sanitária</p>
            </div>
            <span className="text-xs font-semibold px-2 py-0.5 rounded-md bg-zinc-100 text-zinc-700">
              APPCC / HACCP
            </span>
          </div>

          <div className="h-64 w-full flex items-center justify-center">
            {riskData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={riskData}
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={80}
                    paddingAngle={4}
                    dataKey="value"
                    label={({ name, percent }: any) => `${name} ${(percent * 100).toFixed(0)}%`}
                  >
                    {riskData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip 
                    formatter={(value: any, name: any) => [`${value} ocorrência(s)`, name]}
                    contentStyle={{ backgroundColor: '#18181b', color: '#fff', borderRadius: '8px', border: 'none' }}
                  />
                  <Legend verticalAlign="bottom" height={36} />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="text-center text-xs text-zinc-400">
                Nenhum risco classificado no filtro atual.
              </div>
            )}
          </div>
        </div>

        {/* Chart 4: Evolução Mensal / Linha do Tempo */}
        <div className="bg-white rounded-2xl p-6 border border-zinc-200 shadow-xs space-y-4">
          <div className="flex items-center justify-between pb-2 border-b border-zinc-100">
            <div>
              <h3 className="text-sm font-bold text-zinc-900">Tendência Histórica de Ocorrências</h3>
              <p className="text-xs text-zinc-500">Volume registrado vs tratativas concluídas no período</p>
            </div>
            <span className="text-xs font-semibold px-2 py-0.5 rounded-md bg-zinc-100 text-zinc-700">
              Mensal
            </span>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={timelineData} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e4e4e7" />
                <XAxis dataKey="month" stroke="#71717a" fontSize={11} />
                <YAxis stroke="#71717a" fontSize={11} allowDecimals={false} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#18181b', color: '#fff', borderRadius: '8px', border: 'none' }}
                />
                <Legend />
                <Line type="monotone" dataKey="total" name="Registradas" stroke="#3b82f6" strokeWidth={2.5} dot={{ r: 4 }} />
                <Line type="monotone" dataKey="resolved" name="Concluídas" stroke="#10b981" strokeWidth={2.5} dot={{ r: 4 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

      </div>

    </div>
  );
};
