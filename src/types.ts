export type PlantUnit = 'Esmagadora' | 'Biodiesel' | 'Glicerina' | 'Outro';

export type OccurrenceCategory =
  | 'BPF'
  | 'Segurança Alimentar'
  | 'Higiene'
  | 'Limpeza'
  | 'Organização'
  | 'Comportamento'
  | 'Contaminação'
  | 'Produto'
  | 'Armazenamento'
  | 'Rastreabilidade'
  | 'Equipamentos'
  | 'Documentação'
  | 'Outros';

export type OccurrenceStatus =
  | 'RECEBIDA'
  | 'EM_ANALISE'
  | 'PERTINENTE'
  | 'NAO_PERTINENTE'
  | 'EM_TRATATIVA'
  | 'VALIDACAO'
  | 'CONCLUIDA'
  | 'ARQUIVADA';

export type RiskLevel = 'BAIXO' | 'MEDIO' | 'ALTO' | 'CRITICO';

export interface AuditEntry {
  id: string;
  timestamp: string; // ISO date string
  user: string;
  role?: string;
  action: string;
  details: string;
  previousStatus?: OccurrenceStatus;
  newStatus?: OccurrenceStatus;
}

export interface TreatmentPlan {
  rootCauseMethod?: '5_porques' | 'espinha_peixe' | 'direto';
  rootCauseDescription?: string;
  actionDescription: string;
  responsibleName: string;
  responsibleDepartment: string;
  deadlineDate: string; // YYYY-MM-DD
  completedAt?: string;
  evidenceDescription?: string;
  evidencePhotoUrl?: string;
  validationNotes?: string;
  isEffective?: boolean;
  validatedBy?: string;
  validatedAt?: string;
}

export interface Occurrence {
  id: string;
  protocolNumber: string; // e.g. "OC-2026-0491"
  date: string; // YYYY-MM-DD
  time: string; // HH:MM
  unit: PlantUnit; // 'Esmagadora' | 'Biodiesel' | 'Outro'
  sector: string; // Local ou setor específico digitado pelo usuário (ex: Moega 2, Linha do Farelo)
  category: OccurrenceCategory;
  contaminationType?: 'Física' | 'Química' | 'Biológica' | 'Alergênica';
  description: string;
  photoUrl?: string;
  photoCapturedAt?: string; // Data e hora do registro da foto (ex: 20/08/2026 às 15:32:10)
  photoSource?: 'camera' | 'galeria';
  isAnonymous: boolean;
  reporterName?: string;
  reporterEmail?: string;
  status: OccurrenceStatus;
  riskLevel?: RiskLevel;
  isPertinent?: boolean; // Se atende / procedente (true) ou não atende / nada a ver (false)
  nonPertinentReason?: string; // Orientação pedagógica / feedback educativo construtivo
  actionTaken?: string; // Ação tomada pelo responsável da qualidade
  orientativeNotes?: string; // Orientação pedagógica / feedback educativo construtivo (não punitivo)
  isResolved?: 'SIM' | 'NAO' | 'EM_ANDAMENTO' | 'NAO_ATENDE' | 'NAO_SE_APLICA'; // Se foi resolvida ou não
  resolvedAt?: string;
  resolvedBy?: string;
  qualityFeedback?: string; // Parecer Técnico da Qualidade e Segurança Alimentar
  treatment?: TreatmentPlan;
  deadlineDate?: string; // Prazo geral
  createdAt: string; // ISO string
  updatedAt: string; // ISO string
  history: AuditEntry[];
}

export interface AppNotification {
  id: string;
  occurrenceId: string;
  protocolNumber: string;
  title: string;
  message: string;
  type: 'info' | 'warning' | 'critical' | 'success';
  timestamp: string;
  read: boolean;
  trigger: 'NOVA_OCORRENCIA' | 'MUDANCA_STATUS' | 'PRAZO_PROXIMO' | 'ATRASADA' | 'AGUARDANDO_VALIDACAO' | 'CONCLUSAO';
}

export type UserRole = 'Analista' | 'Especialista' | 'Gerente' | 'Diretor';

export interface UserSession {
  id?: string;
  name: string;
  email: string;
  role: UserRole;
  department: string;
  avatar?: string;
  badgeCode?: string;
  password?: string;
  canManageUsers?: boolean;
  canValidateEffectiveness?: boolean;
  canArchiveOccurrences?: boolean;
  canExportReports?: boolean;
}

export type StandardType = 'BPF' | 'GMP_PLUS' | 'ISO_17025';

export interface StandardPillar {
  id: string;
  standard: StandardType;
  title: string;
  code: string;
  iconName: string;
  summary: string;
  keyRequirements: string[];
  auditFocus: string;
  practicalExample: string;
}

export interface InteractiveChecklistQuestion {
  id: string;
  standard: StandardType;
  category: string;
  question: string;
  hint: string;
  weight: number; // 1 to 3
}

export interface QuizQuestion {
  id: string;
  standard: StandardType;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface QualityTip {
  id: string;
  title: string;
  category: string;
  description: string;
  icon?: string;
  iconName?: string;
}

export interface CategoryDetail {
  id: OccurrenceCategory;
  label: string;
  description: string;
}
