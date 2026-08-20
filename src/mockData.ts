import { Occurrence, AppNotification, UserSession, StandardPillar, InteractiveChecklistQuestion, QuizQuestion, QualityTip, CategoryDetail, PlantUnit } from './types';

export const PLANT_UNITS: PlantUnit[] = ['Esmagadora', 'Biodiesel', 'Glicerina', 'Outro'];

// Setores industriais específicos da Potencial Agro (Esmagadora de Soja e Planta de Biodiesel & Glicerina)
export const COMMON_SECTOR_SUGGESTIONS = [
  // Esmagadora de Soja (Grãos, Farelo, Óleo)
  'Esmagadora - Moega 01 (Recepção de Soja)',
  'Esmagadora - Moega 02 (Descarga Rápida)',
  'Esmagadora - Silos de Armazenamento de Grãos',
  'Esmagadora - Limpeza & Peneiramento de Soja',
  'Esmagadora - Secador de Grãos 01',
  'Esmagadora - Quebra & Descascamento de Soja',
  'Esmagadora - Condicionamento Térmico & Laminação',
  'Esmagadora - Extração por Solvente (Hexano)',
  'Esmagadora - Desolventizador / Toastizador (DTDC)',
  'Esmagadora - Moinho de Farelo & Peneiras de Segurança',
  'Esmagadora - Linha de Farelo High-Pro & Ensaque',
  'Esmagadora - Peletização de Casquinha de Soja',
  'Esmagadora - Tanques de Óleo Bruto Degomado',
  'Esmagadora - Expedição de Farelo a Granel',
  // Planta de Biodiesel
  'Biodiesel - Reatores de Transesterificação Metílica',
  'Biodiesel - Decantadores & Separação de Fases (Éster x Glicerina)',
  'Biodiesel - Coluna de Lavagem & Secagem de Biodiesel',
  'Biodiesel - Tancagem de Metanol & Metilato de Sódio',
  'Biodiesel - Filtração & Tancagem de Biodiesel B100',
  'Biodiesel - Carregamento de Caminhões de Biodiesel',
  // Planta de Glicerina
  'Glicerina - Linha de Glicerina Bruta & Acidificação',
  'Glicerina - Recuperação de Metanol da Glicerina',
  'Glicerina - Coluna de Destilação de Glicerina Loura',
  'Glicerina - Refinaria de Glicerina Bidestilada USP',
  'Glicerina - Tanques de Armazenamento de Glicerina Refinada',
  'Glicerina - Carregamento de Caminhão-Tanque de Glicerina',
  // Laboratório e Áreas de Apoio
  'Laboratório de Controle de Qualidade (ISO 17025)',
  'Barreira Sanitária Principal & Vestiários',
  'Balança Rodoviária & Classificação de Entrada'
];

export const CATEGORIES_LIST: CategoryDetail[] = [
  { id: 'BPF', label: 'BPF (Boas Práticas de Fabricação)', description: 'Procedimentos higiênico-sanitários, vestimentas, assepsia e barreiras sanitárias' },
  { id: 'Segurança Alimentar', label: 'Segurança Alimentar & Inocuidade', description: 'Perigos que possam afetar a inocuidade do alimento, óleo vegetal ou farelo' },
  { id: 'Higiene', label: 'Higiene Pessoal & Paramentação', description: 'Uso de adornos, lavagem de mãos, unhas, barba, touca e uniformes limpos' },
  { id: 'Limpeza', label: 'Limpeza & Sanitização Industrial', description: 'Resíduos em esteiras, tanques, moegas, pisos e procedimentos de CIP' },
  { id: 'Organização', label: 'Organização & 5S Sanitário', description: 'Identificação de áreas, materiais fora de lugar e prevenção de contaminação cruzada' },
  { id: 'Comportamento', label: 'Conduta Sanitária & Hábitos', description: 'Consumo de alimentos em área proibida, práticas inadequadas em área de processo' },
  { id: 'Contaminação', label: 'Controle de Contaminação (Física/Química/Bio)', description: 'Corpos estranhos, graxas alimentícias, pragas, pesticidas ou umidade' },
  { id: 'Produto', label: 'Qualidade do Produto & Grãos', description: 'Grãos ardidos, mofo, acidez fora de padrão, impurezas ou teor de óleo' },
  { id: 'Armazenamento', label: 'Armazenamento, Silos & Moegas', description: 'Aeração, termometria em silos, empilhamento e umidade crítica' },
  { id: 'Rastreabilidade', label: 'Rastreabilidade de Lotes & GMP+', description: 'Identificação de lotes, etiquetas, histórico de cargas e rastreabilidade IDTF' },
  { id: 'Equipamentos', label: 'Integridade de Equipamentos & Linhas', description: 'Peneiras rasgadas, ímãs descalibrados, detectores de metais, vazamentos' },
  { id: 'Documentação', label: 'Garantia da Qualidade & Registros', description: 'Planilhas de monitoramento, registros de POP/APPCC e controle metrológico' },
  { id: 'Outros', label: 'Outros Desvios de Qualidade', description: 'Qualquer outra anomalia relevante para a Garantia da Qualidade' }
];

export const PLAIN_CATEGORIES_LIST = CATEGORIES_LIST.map((c) => c.id);

export const DEMO_ADMIN_USERS: (UserSession & { password?: string; title: string; color: string })[] = [
  {
    name: 'Camila Louise',
    email: 'camilalouise781@gmail.com',
    role: 'Diretor',
    department: 'Diretoria de Qualidade & Segurança Alimentar',
    title: 'Diretora de Qualidade e Segurança Alimentar',
    badgeCode: 'POT-DIR-001',
    canManageUsers: true,
    canValidateEffectiveness: true,
    canArchiveOccurrences: true,
    canExportReports: true,
    color: 'emerald'
  }
];

export const INITIAL_OCCURRENCES: Occurrence[] = [
  {
    id: 'occ-1',
    protocolNumber: 'OC-2026-0842',
    date: '2026-08-19',
    time: '09:30',
    unit: 'Esmagadora',
    sector: 'Silo 04 - Bica de Descarga e Armazenamento',
    category: 'Contaminação',
    contaminationType: 'Física',
    description: 'Identificada presença de tela de proteção perfurada na bica de descarga do Silo 04, com risco de queda de fragmentos metálicos e entrada de pragas no fluxo de soja em grãos.',
    photoUrl: 'https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?auto=format&fit=crop&w=800&q=80',
    photoCapturedAt: '19/08/2026 às 09:28:45',
    photoSource: 'camera',
    isAnonymous: false,
    reporterName: 'João Silveira',
    reporterEmail: 'joao.silveira@potencialagro.com.br',
    status: 'EM_TRATATIVA',
    riskLevel: 'ALTO',
    isPertinent: true,
    actionTaken: 'Isolamento da bica de descarga para troca imediata da tela em aço inox 304 com malha calibrada e inspeção em todos os silos adjacentes.',
    isResolved: 'EM_ANDAMENTO',
    resolvedBy: 'Camila Louise',
    qualityFeedback: 'Ocorrência procedente com risco direto ao padrão de BPF e GMP+ FSA. A integridade física das grelhas e telas de proteção é barreira sanitária mandatória contra corpos estranhos.',
    treatment: {
      rootCauseMethod: '5_porques',
      rootCauseDescription: 'Atrito contínuo de fluxo de grãos sem inspeção no checklist preventivo semanal de silos.',
      actionDescription: 'Substituição imediata da tela em aço inox 304 com malha calibrada e inclusão do ponto na rotina quinzenal de manutenção preventiva.',
      responsibleName: 'Marcos Almeida',
      responsibleDepartment: 'Manutenção Mecânica',
      deadlineDate: '2026-08-22'
    },
    deadlineDate: '2026-08-22',
    createdAt: '2026-08-19T09:35:00.000Z',
    updatedAt: '2026-08-19T14:20:00.000Z',
    history: [
      {
        id: 'hist-1',
        timestamp: '2026-08-19T09:35:00.000Z',
        user: 'João Silveira (Operação de Silos)',
        role: 'Colaborador',
        action: 'Abertura de Ocorrência',
        details: 'Ocorrência registrada com foto capturada diretamente via câmera do celular.',
        newStatus: 'RECEBIDA'
      },
      {
        id: 'hist-2',
        timestamp: '2026-08-19T11:00:00.000Z',
        user: 'Camila Louise',
        role: 'Diretor',
        action: 'Início da Análise Técnica',
        details: 'Triagem técnica iniciada para avaliação de impacto em BPF e conformidade de segurança alimentar.',
        previousStatus: 'RECEBIDA',
        newStatus: 'EM_ANALISE'
      },
      {
        id: 'hist-3',
        timestamp: '2026-08-19T14:20:00.000Z',
        user: 'Camila Louise',
        role: 'Diretor',
        action: 'Definição de Ação Tomada & Plano Corretivo',
        details: 'Classificada como Atende / Pertinente. Ação tomada registrada: isolamento e troca de tela.',
        previousStatus: 'EM_ANALISE',
        newStatus: 'EM_TRATATIVA'
      }
    ]
  },
  {
    id: 'occ-2',
    protocolNumber: 'OC-2026-0839',
    date: '2026-08-18',
    time: '14:15',
    unit: 'Outro',
    sector: 'Laboratório Físico-Químico (Controle de Qualidade ISO 17025)',
    category: 'Documentação',
    description: 'Frasco de padrão analítico secundário de calibração para determinação de teor de acidez e umidade em óleo bruto sem registro de data de abertura na etiqueta metrológica.',
    photoUrl: 'https://images.unsplash.com/photo-1532187863486-abf9dbad1b69?auto=format&fit=crop&w=800&q=80',
    photoCapturedAt: '18/08/2026 às 14:10:12',
    photoSource: 'galeria',
    isAnonymous: true,
    status: 'VALIDACAO',
    riskLevel: 'MEDIO',
    isPertinent: true,
    actionTaken: 'Descarte seguro do frasco sem rastreabilidade, abertura e etiquetagem metrológica de novo padrão certificado e realização de alinhamento com a equipe.',
    isResolved: 'SIM',
    resolvedAt: '2026-08-20T08:00:00.000Z',
    resolvedBy: 'Camila Louise',
    qualityFeedback: 'Desvio em relação ao controle de reagentes, padrões e rastreabilidade metrológica ISO 17025. Tratativa rápida e eficaz.',
    treatment: {
      rootCauseMethod: 'direto',
      rootCauseDescription: 'Desatenção pontual durante a abertura de novo lote do padrão para titulação.',
      actionDescription: 'Descarte do frasco sem rastreabilidade, abertura de novo padrão certificado com registro no LIMS e treinamento de 15 minutos com os químicos e analistas de turno.',
      responsibleName: 'Camila Louise',
      responsibleDepartment: 'Laboratório de Qualidade',
      deadlineDate: '2026-08-20',
      completedAt: '2026-08-20T08:00:00.000Z',
      evidenceDescription: 'Novo padrão codificado no software LIMS, lote etiquetado com validade calculada e lista de presença do DDS anexada.',
      evidencePhotoUrl: 'https://images.unsplash.com/photo-1532187863486-abf9dbad1b69?auto=format&fit=crop&w=800&q=80'
    },
    deadlineDate: '2026-08-20',
    createdAt: '2026-08-18T14:20:00.000Z',
    updatedAt: '2026-08-20T08:30:00.000Z',
    history: [
      {
        id: 'hist-201',
        timestamp: '2026-08-18T14:20:00.000Z',
        user: 'Relato Anônimo (Identidade Protegida)',
        role: 'Colaborador',
        action: 'Abertura de Ocorrência',
        details: 'Registro anônimo de não conformidade no controle de padrões analíticos.',
        newStatus: 'RECEBIDA'
      },
      {
        id: 'hist-202',
        timestamp: '2026-08-18T16:00:00.000Z',
        user: 'Camila Louise',
        role: 'Diretor',
        action: 'Ação Tomada & Tratativa Imediata',
        details: 'Ação corretiva registrada com descarte e preparo de novo padrão.',
        previousStatus: 'RECEBIDA',
        newStatus: 'EM_TRATATIVA'
      },
      {
        id: 'hist-203',
        timestamp: '2026-08-20T08:30:00.000Z',
        user: 'Camila Louise',
        role: 'Diretor',
        action: 'Envio de Evidências & Resolução',
        details: 'Ação executada com sucesso e atestada como resolvida.',
        previousStatus: 'EM_TRATATIVA',
        newStatus: 'VALIDACAO'
      }
    ]
  },
  {
    id: 'occ-3',
    protocolNumber: 'OC-2026-0831',
    date: '2026-08-16',
    time: '08:10',
    unit: 'Esmagadora',
    sector: 'Linha de Peletização & Ensaque de Farelo',
    category: 'Equipamentos',
    description: 'Imã permanente de captura de contaminantes ferrosos na linha de ensaque de farelo de soja apresentou acúmulo de partículas metálicas finas além do limite de tolerância do turno.',
    photoUrl: 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=800&q=80',
    photoCapturedAt: '16/08/2026 às 08:05:30',
    photoSource: 'camera',
    isAnonymous: false,
    reporterName: 'Carlos Eduardo',
    reporterEmail: 'carlos.eduardo@potencialagro.com.br',
    status: 'CONCLUIDA',
    riskLevel: 'CRITICO',
    isPertinent: true,
    actionTaken: 'Parada preventiva da linha, limpeza do ímã, segregação de 40 toneladas para repasse magnético, substituição das canecas desgastadas e medição com Gaussímetro (11.200 Gauss aprovado).',
    isResolved: 'SIM',
    resolvedAt: '2026-08-18T10:00:00.000Z',
    resolvedBy: 'Camila Louise',
    qualityFeedback: 'Ponto Crítico de Controle (PCC) de BPF e GMP+. Excelente proatividade do operador em reportar imediatamente.',
    treatment: {
      rootCauseMethod: '5_porques',
      rootCauseDescription: 'Desgaste prematuro de parafuso guia do elevador de canecas anterior ao resfriador.',
      actionDescription: 'Substituição das canecas desgastadas, calibração do campo magnético com Gaussímetro (mínimo 10.000 Gauss) e bloqueio do lote para repasse magnético.',
      responsibleName: 'Equipe de Manutenção',
      responsibleDepartment: 'Manutenção / Qualidade',
      deadlineDate: '2026-08-17',
      completedAt: '2026-08-17T16:00:00.000Z',
      isEffective: true,
      validationNotes: 'Eficácia validada in loco. Laudo de força magnética aprovado com 11.200 Gauss e 3 lotes subsequentes com teste de bastão de teste 100% conformes.',
      validatedBy: 'Camila Louise',
      validatedAt: '2026-08-18T10:00:00.000Z'
    },
    deadlineDate: '2026-08-17',
    createdAt: '2026-08-16T08:15:00.000Z',
    updatedAt: '2026-08-18T10:00:00.000Z',
    history: [
      {
        id: 'hist-301',
        timestamp: '2026-08-16T08:15:00.000Z',
        user: 'Carlos Eduardo (Operador)',
        role: 'Colaborador',
        action: 'Abertura de Ocorrência',
        details: 'Acúmulo metálico detectado na checagem de PCC.',
        newStatus: 'RECEBIDA'
      },
      {
        id: 'hist-302',
        timestamp: '2026-08-16T09:00:00.000Z',
        user: 'Camila Louise',
        role: 'Diretor',
        action: 'Ação Imediata & Bloqueio Cautelar',
        details: 'Ação tomada: Bloqueio preventivo e ordem de manutenção imediata.',
        previousStatus: 'RECEBIDA',
        newStatus: 'EM_TRATATIVA'
      },
      {
        id: 'hist-303',
        timestamp: '2026-08-18T10:00:00.000Z',
        user: 'Camila Louise',
        role: 'Diretor',
        action: 'Validação de Eficácia & Resolução',
        details: 'Ação 100% eficaz. Ocorrência resolvida e concluída.',
        previousStatus: 'VALIDACAO',
        newStatus: 'CONCLUIDA'
      }
    ]
  },
  {
    id: 'occ-4',
    protocolNumber: 'OC-2026-0824',
    date: '2026-08-14',
    time: '11:40',
    unit: 'Biodiesel',
    sector: 'Área Externa - Próximo ao Estacionamento de Visitantes',
    category: 'Outros',
    description: 'A lâmpada do poste do estacionamento de carros de visitantes está piscando durante a noite.',
    isAnonymous: false,
    reporterName: 'Marcelo Ribeiro',
    reporterEmail: 'marcelo.ribeiro@potencialagro.com.br',
    status: 'NAO_PERTINENTE',
    riskLevel: 'BAIXO',
    isPertinent: false,
    nonPertinentReason: '🌱 Orientação Construtiva & Educativa: Agradecemos muito a sua colaboração e atenção com a fábrica! Este canal é focado especificamente em Boas Práticas de Fabricação (BPF), Inocuidade dos Alimentos, Higiene Industrial e Qualidade de Produtos/Processos (soja, farelo, biodiesel). Como a lâmpada do estacionamento é uma demanda de infraestrutura predial geral, já encaminhamos a sua sugestão carinhosamente para o setor de Facilities/Manutenção Predial para providenciarem a troca. Continue sempre participando!',
    actionTaken: 'Demanda orientada pedagogicamente e encaminhada para a ordem de serviço de manutenção predial / facilities.',
    isResolved: 'NAO_SE_APLICA',
    resolvedAt: '2026-08-14T14:00:00.000Z',
    resolvedBy: 'Camila Louise',
    qualityFeedback: 'Relato Não Pertinente ao escopo de BPF. Tratado com feedback orientativo, positivo e pedagógico, incentivando a cultura de comunicação aberta.',
    deadlineDate: '2026-08-14',
    createdAt: '2026-08-14T11:45:00.000Z',
    updatedAt: '2026-08-14T14:00:00.000Z',
    history: [
      {
        id: 'hist-401',
        timestamp: '2026-08-14T11:45:00.000Z',
        user: 'Marcelo Ribeiro',
        role: 'Colaborador',
        action: 'Abertura de Ocorrência',
        details: 'Registro recebido no canal.',
        newStatus: 'RECEBIDA'
      },
      {
        id: 'hist-402',
        timestamp: '2026-08-14T14:00:00.000Z',
        user: 'Camila Louise',
        role: 'Diretor',
        action: 'Avaliação: Não Atende (Orientativa / Não Punitiva)',
        details: 'Emitido feedback orientativo e educativo ao colaborador, explicando gentilmente o escopo de BPF e encaminhando o item para Facilities.',
        previousStatus: 'RECEBIDA',
        newStatus: 'NAO_PERTINENTE'
      }
    ]
  },
  {
    id: 'occ-5',
    protocolNumber: 'OC-2026-0819',
    date: '2026-08-11',
    time: '16:50',
    unit: 'Esmagadora',
    sector: 'Moega 01 - Recepção de Grãos',
    category: 'Rastreabilidade',
    description: 'Caminhão de matéria-prima (soja em grãos) com laudo de classificação divergente na umidade entre o laboratório de entrada e a nota fiscal do produtor rural.',
    isAnonymous: false,
    reporterName: 'Felipe Ramos',
    reporterEmail: 'felipe.ramos@potencialagro.com.br',
    status: 'EM_ANALISE',
    riskLevel: 'MEDIO',
    isPertinent: true,
    actionTaken: 'Coleta de amostra em duplicata e encaminhamento para análise metrológica e calibração dielétrica.',
    isResolved: 'EM_ANDAMENTO',
    resolvedBy: 'Camila Louise',
    qualityFeedback: 'Necessário reteste analítico duplo conforme procedimento PO-LAB-012 sob acreditação ISO 17025 e verificação de calibração do medidor de umidade dielétrico.',
    createdAt: '2026-08-11T17:00:00.000Z',
    updatedAt: '2026-08-12T09:30:00.000Z',
    deadlineDate: '2026-08-15',
    history: [
      {
        id: 'hist-501',
        timestamp: '2026-08-11T17:00:00.000Z',
        user: 'Felipe Ramos (Classificador de Grãos)',
        role: 'Colaborador',
        action: 'Abertura de Ocorrência',
        details: 'Divergência analítica de 1.8% na umidade da carga.',
        newStatus: 'RECEBIDA'
      },
      {
        id: 'hist-502',
        timestamp: '2026-08-12T09:30:00.000Z',
        user: 'Camila Louise',
        role: 'Diretor',
        action: 'Início de Análise Metrológica',
        details: 'Coleta de contraprova e verificação de curva de calibração do equipamento.',
        previousStatus: 'RECEBIDA',
        newStatus: 'EM_ANALISE'
      }
    ]
  },
  {
    id: 'occ-6',
    protocolNumber: 'OC-2026-0808',
    date: '2026-08-08',
    time: '10:20',
    unit: 'Glicerina',
    sector: 'Glicerina - Tanques de Armazenamento de Glicerina Refinada',
    category: 'Produto',
    description: 'Ensaio Karl Fischer de rotina indicou teor de umidade residual de 0,55% no lote GL-2026-88 de Glicerina Bidestilada USP (especificação máxima: 0,50%).',
    photoUrl: 'https://images.unsplash.com/photo-1532187863486-abf9dbad1b69?auto=format&fit=crop&w=800&q=80',
    photoCapturedAt: '08/08/2026 às 10:15:00',
    photoSource: 'galeria',
    isAnonymous: false,
    reporterName: 'Renata Vasconcelos',
    reporterEmail: 'renata.vasconcelos@potencialagro.com.br',
    status: 'CONCLUIDA',
    riskLevel: 'ALTO',
    isPertinent: true,
    actionTaken: 'Bloqueio preventivo do tanque T-402, reciclo do lote na coluna de desidratação a vácuo da refinaria e reteste triplo aprovado com 0,38% de umidade e 99,7% de pureza.',
    isResolved: 'SIM',
    resolvedAt: '2026-08-10T15:30:00.000Z',
    resolvedBy: 'Camila Louise',
    qualityFeedback: 'Tratativa de conformidade físico-química executada com excelência. Lote de glicerina refinada USP reprocessado e liberado com laudo analítico certificado.',
    treatment: {
      rootCauseMethod: '5_porques',
      rootCauseDescription: 'Flutuação na pressão de vácuo do ejetor secundário da coluna de desidratação da glicerina loura.',
      actionDescription: 'Revisão e limpeza dos bicos ejetores de vácuo, reciclo do lote T-402 e calibração dos transmissores de vácuo da refinaria de glicerina.',
      responsibleName: 'Engenharia de Processos & Qualidade',
      responsibleDepartment: 'Refinaria de Glicerina',
      deadlineDate: '2026-08-10',
      completedAt: '2026-08-10T14:00:00.000Z',
      isEffective: true,
      validationNotes: 'Eficácia validada com 3 bateladas consecutivas com umidade < 0,40% e índice de refração 100% conforme Farmacopeia USP.',
      validatedBy: 'Camila Louise',
      validatedAt: '2026-08-10T15:30:00.000Z'
    },
    deadlineDate: '2026-08-10',
    createdAt: '2026-08-08T10:25:00.000Z',
    updatedAt: '2026-08-10T15:30:00.000Z',
    history: [
      {
        id: 'hist-601',
        timestamp: '2026-08-08T10:25:00.000Z',
        user: 'Renata Vasconcelos (Analista de Qualidade)',
        role: 'Colaborador',
        action: 'Abertura de Ocorrência',
        details: 'Desvio de especificação analítica detectado no ensaio de umidade Karl Fischer.',
        newStatus: 'RECEBIDA'
      },
      {
        id: 'hist-602',
        timestamp: '2026-08-08T11:00:00.000Z',
        user: 'Camila Louise',
        role: 'Diretor',
        action: 'Bloqueio Cautelar do Tanque',
        details: 'Tanque T-402 bloqueado no sistema e emitida ordem de reciclo térmico.',
        previousStatus: 'RECEBIDA',
        newStatus: 'EM_TRATATIVA'
      },
      {
        id: 'hist-603',
        timestamp: '2026-08-10T15:30:00.000Z',
        user: 'Camila Louise',
        role: 'Diretor',
        action: 'Validação de Eficácia e Arquivamento',
        details: 'Lote liberado após reteste analítico triplo. Ocorrência salva no Arquivo Histórico de Concluídas.',
        previousStatus: 'VALIDACAO',
        newStatus: 'CONCLUIDA'
      }
    ]
  }
];

export const INITIAL_NOTIFICATIONS: AppNotification[] = [
  {
    id: 'notif-1',
    occurrenceId: 'occ-1',
    protocolNumber: 'OC-2026-0842',
    title: 'Nova Ocorrência Risco Alto (BPF)',
    message: 'Tela perfurada identificada na bica de descarga do Silo 04 na Esmagadora. Requer tratativa com urgência.',
    type: 'critical',
    timestamp: '2026-08-19T09:35:00.000Z',
    read: false,
    trigger: 'NOVA_OCORRENCIA'
  },
  {
    id: 'notif-2',
    occurrenceId: 'occ-2',
    protocolNumber: 'OC-2026-0839',
    title: 'Aguardando Validação de Eficácia',
    message: 'Tratativa de padrão analítico ISO 17025 concluída. Aguarda validação da coordenação.',
    type: 'info',
    timestamp: '2026-08-20T08:30:00.000Z',
    read: false,
    trigger: 'AGUARDANDO_VALIDACAO'
  },
  {
    id: 'notif-3',
    occurrenceId: 'occ-5',
    protocolNumber: 'OC-2026-0819',
    title: 'Atraso de SLA na Análise',
    message: 'Ocorrência OC-2026-0819 na Moega 01 excedeu o prazo de resposta estabelecido no fluxo de Garantia da Qualidade.',
    type: 'warning',
    timestamp: '2026-08-16T00:00:00.000Z',
    read: false,
    trigger: 'ATRASADA'
  }
];

export const STANDARDS_PILLARS: StandardPillar[] = [
  {
    id: 'bpf-1',
    standard: 'BPF',
    title: 'Higiene Pessoal & Conduta Operacional (BPF)',
    code: 'BPF-01',
    iconName: 'Sparkles',
    summary: 'Conjunto de procedimentos higiênico-sanitários que todo colaborador deve seguir para evitar a contaminação direta ou indireta de matérias-primas e produtos agroindustriais.',
    keyRequirements: [
      'Uniforme limpo, completo e de cor clara, exclusivo para o turno produtivo',
      'Uso obrigatório de touca cobrindo totalmente os cabelos e orelhas',
      'Proibição estrita de adornos (relógios, brincos, alianças, correntes, piercings)',
      'Unhas curtas, limpas e sem esmalte; barba feita ou uso de protetor facial',
      'Higienização das mãos na entrada das áreas e após qualquer atividade contaminante'
    ],
    auditFocus: 'Lavatórios de barreira sanitária com sabonete bactericida, papel não reciclado e lixeira com acionamento por pedal.',
    practicalExample: 'Ao sair do setor para almoçar, o colaborador troca de calçado ou passa pelo pedilúvio sanitizante antes de retornar à linha de processo.'
  },
  {
    id: 'bpf-2',
    standard: 'BPF',
    title: 'Limpeza, Higienização & Sanificação (POP / SSOP)',
    code: 'BPF-02',
    iconName: 'Droplets',
    summary: 'Procedimentos Operacionais Padronizados de higienização de instalações, tanques, tubulações, esteiras e utensílios para eliminar sujidades e microrganismos.',
    keyRequirements: [
      'Validação de detergentes e sanitizantes aprovados pelo MAPA / ANVISA com FDS/FISPQ no local',
      'Respeito estrito ao binômio Tempo x Temperatura x Concentração dos químicos',
      'Enxágue completo sem deixar resíduos químicos em contato com óleo ou farelo',
      'Rotina de CIP (Clean-in-Place) com registro de condutividade e vazão em tanques',
      'Identificação por cores de utensílios de limpeza para evitar contaminação cruzada'
    ],
    auditFocus: 'Registros diários assinados pelo operador e testes de swab microbiológico/ATP de superfícies.',
    practicalExample: 'Vassouras e rodos verdes são exclusivos para áreas de contato com alimentos; vermelhos apenas para sanitários e ralos.'
  },
  {
    id: 'gmp-1',
    standard: 'GMP_PLUS',
    title: 'GMP+ FSA: Segurança de Alimentos para Nutrição Animal',
    code: 'GMP-FSA-B2',
    iconName: 'ShieldCheck',
    summary: 'Esquema internacional líder (GMP+ International) que garante que farelos, óleos vegetais e ingredientes para nutrição animal sejam 100% seguros e rastreáveis na cadeia global.',
    keyRequirements: [
      'Sistema HACCP/APPCC rigoroso com monitoramento de Pontos Críticos de Controle (PCC)',
      'Controle e plano de amostragem de Micotoxinas (Aflatoxinas, Zearalenona, Ocratoxina)',
      'Monitoramento de Metais Pesados (Chumbo, Cádmio, Arsênio, Mercúrio) e Dioxinas',
      'Mecanismos de barreira física: ímãs de alta intensidade (≥10.000 Gauss) e peneiras rotativas',
      'Garantia de não contaminação cruzada por agrotóxicos ou agentes químicos agrícolas'
    ],
    auditFocus: 'Validação de fornecedores de grãos, histórico de classificação de cargas e calibração de detectores de metais.',
    practicalExample: 'Se o índice de micotoxinas no grão de soja ultrapassar o limite regulamentar GMP+, o lote é imediatamente retido e segregado.'
  },
  {
    id: 'gmp-2',
    standard: 'GMP_PLUS',
    title: 'GMP+ Rastreabilidade Total & Transporte Seguro (FRA)',
    code: 'GMP-FRA-B4',
    iconName: 'Truck',
    summary: 'Rastreabilidade bidirecional (1 passo para trás e 1 passo para frente) em menos de 4 horas e protocolo rigoroso de limpeza de caçambas e caminhões-tanque.',
    keyRequirements: [
      'Registro do histórico das 3 últimas cargas transportadas em caminhões de farelo e óleo (Lista IDTF)',
      'Inspeção prévia obrigatória de caçambas e tanques antes de autorizar o carregamento',
      'Lacre numerado inviolável em todas as bocas de visita e válvulas de descarga',
      'Simulação de Recall / Rastreamento de lote no mínimo 1 vez ao ano com tempo medido',
      'Segregação física de produtos GMO (transgênicos) e Não-GMO quando aplicável'
    ],
    auditFocus: 'Certificados de lavagem com água potável e vapor de tanques antes de carregar óleo vegetal Potencial.',
    practicalExample: 'Caminhão que transportou adubos químicos ou resíduos industriais passa por protocolo de lavagem nível C antes de carregar farelo.'
  },
  {
    id: 'iso-1',
    standard: 'ISO_17025',
    title: 'ISO/IEC 17025: Competência Técnica dos Laboratórios',
    code: 'ISO-17025-C1',
    iconName: 'Microscope',
    summary: 'Norma mundial que atesta a competência técnica, imparcialidade e capacidade de gerar resultados analíticos válidos e internacionalmente aceitos.',
    keyRequirements: [
      'Validação e verificação documentada de todos os métodos de ensaio (acidez, umidade, impureza, perfil de ácidos graxos)',
      'Avaliação da Incerteza de Medição associada a cada resultado emitido pelo laboratório',
      'Rastreabilidade Metrológica ao Sistema Internacional de Unidades (SI) através de padrões certificados (CRM)',
      'Participação anual em Ensaios de Proficiência (Round Robin / Interlaboratoriais)',
      'Garantia da integridade de dados e confidencialidade nos sistemas LIMS'
    ],
    auditFocus: 'Cartas de controle analítico (Shewhart) diárias com limites de advertência (±2s) e ação (±3s).',
    practicalExample: 'Balanças analíticas e refratômetros são calibrados periodicamente por laboratórios acreditados pela RBC/Cgcre-Inmetro.'
  },
  {
    id: 'iso-2',
    standard: 'ISO_17025',
    title: 'ISO/IEC 17025: Controle de Equipamentos & Amostragem',
    code: 'ISO-17025-C2',
    iconName: 'Scale',
    summary: 'Garantia de que os equipamentos analíticos possuem plano metrológico, manutenção preventiva e que a amostragem seja verdadeiramente representativa.',
    keyRequirements: [
      'Plano mestre de calibração metrológica com critérios de aceitação (Erro Máximo Admissível)',
      'Procedimento formal de amostragem representativa com caladores manuais/pneumáticos calibrados',
      'Controle de temperatura e umidade ambiental nas salas de pesagem e cromatografia',
      'Identificação clara do status de calibração em cada instrumento (Etiqueta Verde = Apto)',
      'Gestão rigorosa de amostras de contraprova guardadas em ambiente climatizado'
    ],
    auditFocus: 'Planilhas de checagem intermediária de balanças com pesos-padrão de classe F1/E2 antes do primeiro ensaio do dia.',
    practicalExample: 'Se a checagem diária do espectrofotômetro desviar mais que 0,005 de absorbância, o equipamento é bloqueado para manutenções.'
  }
];

export const INTERACTIVE_AUDIT_QUESTIONS: InteractiveChecklistQuestion[] = [
  {
    id: 'chk-bpf-1',
    standard: 'BPF',
    category: 'Instalações & Higiene',
    question: 'As barreiras sanitárias na entrada das áreas produtivas estão completas (lavatório, sabonete bactericida, papel toalha e pedilúvio ativo)?',
    hint: 'Verifique se há abastecimento contínuo e se todos os operadores estão higienizando as mãos.',
    weight: 3
  },
  {
    id: 'chk-bpf-2',
    standard: 'BPF',
    category: 'Conduta Pessoal',
    question: 'Todos os operadores e visitantes estão sem adornos (anéis, relógios, brincos) e com touca cobrindo totalmente os cabelos?',
    hint: 'Regra de ouro das Boas Práticas de Fabricação (BPF). Risco de contaminação física direta.',
    weight: 3
  },
  {
    id: 'chk-bpf-3',
    standard: 'BPF',
    category: 'Controle de Pragas',
    question: 'As armadilhas luminosas e portas automáticas estão funcionais e livres de acúmulo de insetos ou frestas com o piso?',
    hint: 'Nenhuma fresta superior a 3mm é tolerada nas portas de acesso à planta.',
    weight: 2
  },
  {
    id: 'chk-gmp-1',
    standard: 'GMP_PLUS',
    category: 'PCC & Corpos Estranhos',
    question: 'Os ímãs de retenção de metais e peneiras de segurança estão operando com limpeza periódica registrada a cada turno?',
    hint: 'Requisito mandatório do esquema GMP+ FSA B2 para garantir a segurança alimentar do farelo.',
    weight: 3
  },
  {
    id: 'chk-gmp-2',
    standard: 'GMP_PLUS',
    category: 'Rastreabilidade de Transporte',
    question: 'As caçambas e caminhões-tanque possuem histórico das 3 últimas cargas verificado e lacres de segurança conferidos?',
    hint: 'Previne contaminação cruzada por substâncias perigosas ou produtos de origem animal não autorizados.',
    weight: 3
  },
  {
    id: 'chk-gmp-3',
    standard: 'GMP_PLUS',
    category: 'Controle de Micotoxinas',
    question: 'O plano de amostragem e análise rápida de Aflatoxina / Zearalenona na recepção de grãos está em dia e com limites respeitados?',
    hint: 'Grãos com teores fora da especificação não podem ser descarregados nos silos de processo.',
    weight: 3
  },
  {
    id: 'chk-iso-1',
    standard: 'ISO_17025',
    category: 'Controle de Qualidade Analítico',
    question: 'As cartas de controle (Shewhart) dos ensaios de rotina estão atualizadas com limites de advertência (±2s) e ação (±3s) plotados?',
    hint: 'Item 7.7 da ISO 17025:2017 para assegurar a validade e repetibilidade dos resultados.',
    weight: 3
  },
  {
    id: 'chk-iso-2',
    standard: 'ISO_17025',
    category: 'Rastreabilidade Metrológica',
    question: 'Todos os instrumentos de medição críticos (balanças, termômetros, medidores de umidade) estão com etiquetas de calibração vigentes?',
    hint: 'Instrumentos fora do prazo devem ser identificados com etiqueta vermelha de bloqueio.',
    weight: 3
  },
  {
    id: 'chk-iso-3',
    standard: 'ISO_17025',
    category: 'Padrões e Reagentes',
    question: 'Padrões analíticos e reagentes estão identificados com lote, data de abertura, validade e armazenados na temperatura correta?',
    hint: 'Item 6.4 da norma para garantir que reagentes degradados não gerem resultados falsos.',
    weight: 2
  }
];

export const STANDARDS_QUIZ: QuizQuestion[] = [
  {
    id: 'q1',
    standard: 'BPF',
    question: 'Qual é o procedimento correto caso um colaborador perca um brinco ou parafuso de ferramenta dentro da área de envase de óleo ou esmagamento de soja?',
    options: [
      'Procurar silenciosamente ao final do expediente sem interromper a produção.',
      'Parar imediatamente o fluxo da linha afetada, comunicar a Garantia da Qualidade e abrir um desvio para inspeção minuciosa e bloqueio do lote.',
      'Apenas aumentar a velocidade da peneira e confiar que nada passou.',
      'Substituir o brinco por outro sem registrar.'
    ],
    correctIndex: 1,
    explanation: 'Em BPF e Segurança Alimentar, a suspeita de corpo estranho exige contenção imediata, parada da linha, aviso à Garantia da Qualidade e investigação para evitar que produto contaminado chegue ao mercado.'
  },
  {
    id: 'q2',
    standard: 'GMP_PLUS',
    question: 'No padrão internacional GMP+ FSA (Feed Safety Assurance), qual a principal finalidade da verificação do histórico das 3 últimas cargas do caminhão?',
    options: [
      'Calcular o desconto de frete do transportador.',
      'Identificar se o veículo está com o pneu calibrado.',
      'Evitar a contaminação cruzada química, física ou microbiológica do farelo/óleo por resíduos perigosos anteriores (ex: fertilizantes, produtos proibidos).',
      'Apenas cumprir burocracia sem relevância técnica.'
    ],
    correctIndex: 2,
    explanation: 'A lista IDTF da GMP+ classifica o nível de risco de cargas anteriores e define o protocolo obrigatório de higienização do caminhão antes de receber insumos para nutrição animal.'
  },
  {
    id: 'q3',
    standard: 'ISO_17025',
    question: 'Na norma ABNT NBR ISO/IEC 17025:2017, o que representa a "Incerteza Expandida de Medição (U)" informada em um laudo laboratorial?',
    options: [
      'A dúvida sobre se o analista sabe operar o equipamento.',
      'Um intervalo em torno do resultado onde se estima que o valor verdadeiro se encontra, com um nível de confiança especificado (geralmente 95% para k=2).',
      'O valor da margem de lucro cobrada pelo laboratório.',
      'A porcentagem de erro que o cliente pode reclamar.'
    ],
    correctIndex: 1,
    explanation: 'A Incerteza de Medição é um parâmetro quantitativo que caracteriza a dispersão dos valores que podem ser atribuídos ao mensurando, fundamental para declarar a conformidade do produto.'
  },
  {
    id: 'q4',
    standard: 'GMP_PLUS',
    question: 'Qual dos seguintes perigos é considerado o mais crítico no recebimento e armazenamento de grãos e farelo de soja segundo a GMP+?',
    options: [
      'Micotoxinas (como Aflatoxinas e Zearalenona) geradas por fungos sob condições inadequadas de umidade e temperatura.',
      'Cor da casca do grão levemente mais clara.',
      'Poeira inerte natural do campo.',
      'Tamanho dos sacos de armazenamento.'
    ],
    correctIndex: 0,
    explanation: 'As micotoxinas são metabólitos tóxicos resistentes ao calor produzidos por fungos que podem causar intoxicações severas em animais e seres humanos, sendo um PCC crítico no monitoramento da GMP+.'
  },
  {
    id: 'q5',
    standard: 'ISO_17025',
    question: 'O que deve ser feito se um ponto em uma Carta de Controle de Shewhart de rotina ultrapassar o limite de ação superior (+3 desvios padrão)?',
    options: [
      'Apagar o ponto do gráfico e repetir até dar certo.',
      'Interromper a emissão de laudos para aquele método, investigar a causa especial (reagente, calibração, operador) e registrar a ação corretiva antes de retomar.',
      'Trocar a escala do gráfico para o ponto caber dentro da linha.',
      'Ignorar se a média mensal estiver bonita.'
    ],
    correctIndex: 1,
    explanation: 'Pela ISO 17025, um ponto fora dos limites de ação estatística (±3s) indica que o processo analítico está fora de controle estatístico, exigindo bloqueio preventivo de laudos e investigação de causa raiz.'
  }
];

export const QUALITY_TIPS: QualityTip[] = [
  {
    id: 'tip-1',
    category: 'Higiene',
    title: 'Higienização de Mãos em 5 Passos (BPF)',
    description: 'Molhar, ensaboar por 20s (palmas, dorso, entre os dedos e polegares), enxaguar com água corrente e secar com papel toalha descartável virgem.',
    iconName: 'Sparkles'
  },
  {
    id: 'tip-2',
    category: 'Contaminação',
    title: 'Controle de Corpos Estranhos (GMP+ FSA)',
    description: 'Mantenha tampas de inspeção fechadas, reporte trincas em esteiras e nunca utilize ferramentas soltas sem amarração sobre silos e moegas.',
    iconName: 'ShieldAlert'
  },
  {
    id: 'tip-3',
    category: 'Armazenamento',
    title: 'Aeração e Termometria de Silos',
    description: 'Monitore os cabos de termometria diariamente. Elevações bruscas de temperatura indicam bolsões de umidade e proliferação fúngica com risco de micotoxinas.',
    iconName: 'Boxes'
  },
  {
    id: 'tip-4',
    category: 'Rastreabilidade',
    title: 'Rastreabilidade de Lote 100% Digital',
    description: 'Cada batelada de farelo e lote de óleo refinado recebe código serial vinculado ao produtor de origem, silo de armazenamento e caminhão de expedição.',
    iconName: 'QrCode'
  },
  {
    id: 'tip-5',
    category: 'Equipamentos',
    title: 'Calibração & Controle Metrológico (ISO 17025)',
    description: 'Nunca utilize balanças, termohigrômetros ou medidores de acidez com certificado de calibração vencido ou sem selo verde do laboratório.',
    iconName: 'Scale'
  }
];
