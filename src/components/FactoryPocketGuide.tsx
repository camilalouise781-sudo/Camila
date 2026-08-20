import React, { useState } from 'react';
import { 
  CheckCircle2, 
  XCircle, 
  Sparkles, 
  ShieldCheck, 
  Search, 
  BookOpen, 
  Droplets, 
  Layers, 
  AlertTriangle,
  Factory,
  FlaskConical,
  Wheat,
  Flame
} from 'lucide-react';
import { PlantUnit } from '../types';

interface FactoryPocketGuideProps {
  onOpenReport: () => void;
}

interface PocketRule {
  category: string;
  title: string;
  unitScope: 'Geral' | 'Esmagadora' | 'Biodiesel' | 'Glicerina';
  can: string;
  cannot: string;
  tag: string;
  criticality: 'Média' | 'Alta' | 'Crítica';
}

const POCKET_RULES: PocketRule[] = [
  {
    category: 'Vestimenta & Adornos',
    title: 'Uso de Jóias, Alianças e Adornos',
    unitScope: 'Geral',
    can: 'Usar apenas uniforme limpo e EPIs fornecidos pela empresa, com cabelos totalmente presos dentro da touca protetora.',
    cannot: 'Entrar na área fabril com anéis, alianças, brincos, piercings, relógios, correntes ou unhas com esmalte.',
    tag: 'BPF / GMP+ FSA',
    criticality: 'Alta'
  },
  {
    category: 'Esmagadora de Soja',
    title: 'Integridade de Telas, Grelhas e Peneiras de Farelo',
    unitScope: 'Esmagadora',
    can: 'Inspecionar grelhas de moega e peneiras de farelo em cada turno, reportando imediatamente qualquer fissura ou furação.',
    cannot: 'Operar moegas ou moinhos com telas rompidas ou grelhas removidas sem barreira magnética ativa.',
    tag: 'Controle de Corpos Estranhos',
    criticality: 'Crítica'
  },
  {
    category: 'Esmagadora de Soja',
    title: 'Checagem e Limpeza dos Ímãs de Retenção (PCC)',
    unitScope: 'Esmagadora',
    can: 'Realizar limpeza periódica dos ímãs de descarregamento e ensaque registrando a intensidade Gauss no formulário de turno.',
    cannot: 'Deixar acumular partículas ferrosas no ímã além do nível de saturação ou desviar o fluxo sem passar pelo ímã.',
    tag: 'Ponto Crítico de Controle (PCC)',
    criticality: 'Crítica'
  },
  {
    category: 'Vidros & Materiais Quebráveis',
    title: 'Controle de Vidros, Acrílicos e Cerâmica',
    unitScope: 'Geral',
    can: 'Usar garrafas térmicas e copos de aço inox ou plástico rígido identificados e aprovados pela Qualidade.',
    cannot: 'Levar garrafas, potes ou recipientes de vidro, espelhos soltos ou lâmpadas sem proteção na área de processo.',
    tag: 'Perigo Físico Crítico',
    criticality: 'Crítica'
  },
  {
    category: 'Biodiesel & Glicerina',
    title: 'Prevenção de Contaminação Cruzada de Metanol & Químicos',
    unitScope: 'Biodiesel',
    can: 'Manter linhas de reagentes (metanol/metilato) estritamente segregadas e com flanges e válvulas etiquetadas e inspecionadas.',
    cannot: 'Utilizar mangueiras flexíveis não identificadas ou permitir retorno de linha sem válvula de retenção testada.',
    tag: 'Segurança Química ANP & BPF',
    criticality: 'Crítica'
  },
  {
    category: 'Refino de Glicerina',
    title: 'Padrão Sanitário para Glicerina Refinada USP',
    unitScope: 'Glicerina',
    can: 'Assegurar vedação hermética dos tanques de armazenamento e amostragem asséptica com frascos secos e descontaminados.',
    cannot: 'Deixar bocais de tanques abertos expostos à umidade atmosférica ou utilizar bombas sem certificação sanitária.',
    tag: 'Grau Farmacêutico / Inocuidade',
    criticality: 'Crítica'
  },
  {
    category: 'Higiene & Lavagem de Mãos',
    title: 'Antissepsia Obrigatória das Mãos',
    unitScope: 'Geral',
    can: 'Lavar as mãos com sabonete bactericida e álcool 70% antes de entrar na planta, após pausas e ao trocar de atividade.',
    cannot: 'Tocar em corrimões, pisos ou lixeiras e voltar a manusear equipamentos ou amostras sem higienizar as mãos.',
    tag: 'BPF / Microbiologia',
    criticality: 'Alta'
  },
  {
    category: 'Alimentos & Fumo',
    title: 'Consumo de Alimentos e Cigarro',
    unitScope: 'Geral',
    can: 'Alimentar-se, tomar café e fumar exclusivamente nas áreas designadas (Refeitório e Fumódromo oficial).',
    cannot: 'Comer balas, mascar chicletes, consumir lanches ou fumar no pátio, moega, esmagadora, biodiesel ou laboratório.',
    tag: 'Contaminação Cruzada',
    criticality: 'Crítica'
  },
  {
    category: 'Silos & Moegas',
    title: 'Fechamento de Portas e Prevenção de Pragas e Pombos',
    unitScope: 'Esmagadora',
    can: 'Manter portões, portas corta-fogo, tampas de silos e telas de ventilação sempre fechadas após a passagem.',
    cannot: 'Travar portões abertos com calços ou deixar aberturas que permitam entrada de pombos, insetos ou roedores.',
    tag: 'Controle de Pragas & Aves',
    criticality: 'Alta'
  },
  {
    category: 'Lubrificantes Industriais',
    title: 'Uso Exclusivo de Graxas e Óleos Food Grade H1',
    unitScope: 'Geral',
    can: 'Utilizar apenas graxas e lubrificantes de Grau Alimentício (Food Grade H1) com registro e bicos engraxadores identificados.',
    cannot: 'Usar óleos industriais automotivos ou comuns em esteiras, roscas ou rolamentos com risco de gotejamento.',
    tag: 'Perigo Químico GMP+',
    criticality: 'Crítica'
  }
];

export const FactoryPocketGuide: React.FC<FactoryPocketGuideProps> = ({ onOpenReport }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedScope, setSelectedScope] = useState<'TODOS' | 'Esmagadora' | 'Biodiesel' | 'Glicerina' | 'Geral'>('TODOS');

  const filteredRules = POCKET_RULES.filter((r) => {
    const matchesSearch =
      r.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      r.category.toLowerCase().includes(searchTerm.toLowerCase()) ||
      r.can.toLowerCase().includes(searchTerm.toLowerCase()) ||
      r.cannot.toLowerCase().includes(searchTerm.toLowerCase()) ||
      r.tag.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesScope = selectedScope === 'TODOS' || r.unitScope === selectedScope || (selectedScope !== 'Geral' && r.unitScope === 'Geral');

    return matchesSearch && matchesScope;
  });

  return (
    <div className="max-w-5xl mx-auto space-y-6" id="factory-pocket-guide">
      
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-emerald-950 via-zinc-900 to-emerald-900 rounded-3xl p-6 sm:p-8 text-white shadow-xl border border-emerald-800/40">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 text-xs font-bold border border-emerald-400/30">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
              <span>Guia Prático Operacional de Fábrica</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black font-display text-white">
              Guia de Boas Práticas de Fabricação (BPF)
            </h1>
            <p className="text-xs sm:text-sm text-zinc-300 max-w-2xl leading-relaxed">
              Consulte rapidamente as regras e padrões de inocuidade para a <strong>Esmagadora de Soja</strong>, <strong>Planta de Biodiesel</strong> e <strong>Refino de Glicerina</strong> da Potencial Agro.
            </p>
          </div>

          <button
            type="button"
            onClick={onOpenReport}
            className="px-5 py-2.5 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs sm:text-sm shadow-md transition-all inline-flex items-center gap-2 cursor-pointer shrink-0"
          >
            <Sparkles className="w-4 h-4" />
            <span>Relatar Desvio / Sugestão</span>
          </button>
        </div>
      </div>

      {/* Scope Filter Tabs & Search Bar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        {/* Scope Tabs */}
        <div className="flex flex-wrap items-center gap-1.5 p-1 bg-zinc-200/80 rounded-2xl">
          <button
            type="button"
            onClick={() => setSelectedScope('TODOS')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              selectedScope === 'TODOS'
                ? 'bg-white text-zinc-900 shadow-xs'
                : 'text-zinc-600 hover:text-zinc-900'
            }`}
          >
            Todas as Áreas
          </button>
          <button
            type="button"
            onClick={() => setSelectedScope('Esmagadora')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all inline-flex items-center gap-1 cursor-pointer ${
              selectedScope === 'Esmagadora'
                ? 'bg-emerald-800 text-white shadow-xs'
                : 'text-zinc-600 hover:text-zinc-900'
            }`}
          >
            <Wheat className="w-3.5 h-3.5" />
            <span>Esmagadora de Soja</span>
          </button>
          <button
            type="button"
            onClick={() => setSelectedScope('Biodiesel')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all inline-flex items-center gap-1 cursor-pointer ${
              selectedScope === 'Biodiesel'
                ? 'bg-amber-700 text-white shadow-xs'
                : 'text-zinc-600 hover:text-zinc-900'
            }`}
          >
            <Flame className="w-3.5 h-3.5" />
            <span>Biodiesel</span>
          </button>
          <button
            type="button"
            onClick={() => setSelectedScope('Glicerina')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all inline-flex items-center gap-1 cursor-pointer ${
              selectedScope === 'Glicerina'
                ? 'bg-blue-800 text-white shadow-xs'
                : 'text-zinc-600 hover:text-zinc-900'
            }`}
          >
            <Droplets className="w-3.5 h-3.5" />
            <span>Refino de Glicerina</span>
          </button>
        </div>

        {/* Search Input */}
        <div className="relative min-w-[240px] sm:min-w-[280px]">
          <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 top-3" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Buscar regra de BPF..."
            className="w-full pl-10 pr-4 py-2 rounded-2xl border border-zinc-200 bg-white text-xs sm:text-sm shadow-xs focus:ring-2 focus:ring-emerald-500 focus:outline-hidden text-zinc-900"
          />
        </div>
      </div>

      {/* Rules Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filteredRules.map((rule, idx) => (
          <div
            key={idx}
            className="bg-white rounded-3xl border border-zinc-200 shadow-xs hover:shadow-md transition-all overflow-hidden flex flex-col justify-between"
          >
            <div className="p-5 space-y-4">
              <div className="flex items-center justify-between gap-2 border-b border-zinc-100 pb-3">
                <div>
                  <span className="text-[10px] font-extrabold uppercase tracking-wider text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded-md">
                    {rule.category}
                  </span>
                  <h3 className="text-sm font-bold text-zinc-900 mt-1">{rule.title}</h3>
                </div>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-zinc-100 text-zinc-700 border border-zinc-200 shrink-0">
                  {rule.tag}
                </span>
              </div>

              {/* Pode */}
              <div className="p-3 rounded-2xl bg-emerald-50/70 border border-emerald-200 flex items-start gap-2.5">
                <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5" />
                <div>
                  <span className="text-xs font-bold text-emerald-950 block">PODE / PRÁTICA CORRETA:</span>
                  <p className="text-xs text-emerald-900 mt-0.5 leading-relaxed">{rule.can}</p>
                </div>
              </div>

              {/* Não Pode */}
              <div className="p-3 rounded-2xl bg-rose-50/70 border border-rose-200 flex items-start gap-2.5">
                <XCircle className="w-5 h-5 text-rose-700 shrink-0 mt-0.5" />
                <div>
                  <span className="text-xs font-bold text-rose-950 block">NÃO PODE / CONDUTA PROIBIDA:</span>
                  <p className="text-xs text-rose-900 mt-0.5 leading-relaxed">{rule.cannot}</p>
                </div>
              </div>
            </div>

            <div className="bg-zinc-50 px-5 py-2.5 border-t border-zinc-100 flex items-center justify-between text-[11px] text-zinc-500">
              <span>Criticidade: <strong className="text-zinc-800">{rule.criticality}</strong></span>
              <button
                type="button"
                onClick={onOpenReport}
                className="text-emerald-700 hover:text-emerald-800 font-bold hover:underline cursor-pointer"
              >
                Observou desvio? Relatar ➔
              </button>
            </div>
          </div>
        ))}
      </div>

      {filteredRules.length === 0 && (
        <div className="text-center p-8 bg-white rounded-3xl border border-zinc-200 text-zinc-500">
          <BookOpen className="w-8 h-8 text-zinc-300 mx-auto mb-2" />
          <p className="text-sm font-medium">Nenhuma regra encontrada com os filtros selecionados.</p>
        </div>
      )}

    </div>
  );
};
