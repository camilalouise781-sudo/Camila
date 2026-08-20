import { Occurrence, AppNotification, AuditEntry, OccurrenceStatus, RiskLevel, TreatmentPlan, UserSession, UserRole, PlantUnit } from '../types';
import { INITIAL_OCCURRENCES, INITIAL_NOTIFICATIONS, DEMO_ADMIN_USERS } from '../mockData';

const OCCURRENCES_KEY = 'potencial_occurrences_v3';
const NOTIFICATIONS_KEY = 'potencial_notifications_v3';
const AUTH_KEY = 'potencial_auth_session_v3';
const USERS_KEY = 'potencial_admin_users_v3';

export const DEMO_USERS = DEMO_ADMIN_USERS;

export function getStoredAdminUsers(): (UserSession & { password?: string; title: string; color: string })[] {
  try {
    const raw = localStorage.getItem(USERS_KEY);
    if (!raw) {
      localStorage.setItem(USERS_KEY, JSON.stringify(DEMO_ADMIN_USERS));
      return DEMO_ADMIN_USERS;
    }
    return JSON.parse(raw);
  } catch {
    return DEMO_ADMIN_USERS;
  }
}

export function saveAdminUsers(users: (UserSession & { password?: string; title: string; color: string })[]): void {
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
  window.dispatchEvent(new CustomEvent('potencial_users_updated'));
}

export function addAuthorizedUser(user: UserSession & { password?: string; title: string; color: string }): void {
  const current = getStoredAdminUsers();
  // Ensure email is unique
  const filtered = current.filter(u => u.email.toLowerCase() !== user.email.toLowerCase());
  saveAdminUsers([...filtered, user]);
}

export function removeAuthorizedUser(email: string): void {
  const current = getStoredAdminUsers();
  const filtered = current.filter(u => u.email.toLowerCase() !== email.toLowerCase());
  saveAdminUsers(filtered);
}

export function getStoredOccurrences(): Occurrence[] {
  try {
    const raw = localStorage.getItem(OCCURRENCES_KEY);
    if (!raw) {
      localStorage.setItem(OCCURRENCES_KEY, JSON.stringify(INITIAL_OCCURRENCES));
      return INITIAL_OCCURRENCES;
    }
    const parsed = JSON.parse(raw) as Occurrence[];
    // Ensure all items have unit
    return parsed.map(occ => ({
      ...occ,
      unit: occ.unit || 'Esmagadora'
    }));
  } catch {
    return INITIAL_OCCURRENCES;
  }
}

export function saveOccurrences(occurrences: Occurrence[]): void {
  localStorage.setItem(OCCURRENCES_KEY, JSON.stringify(occurrences));
  window.dispatchEvent(new CustomEvent('potencial_data_updated'));
}

export function getStoredNotifications(): AppNotification[] {
  try {
    const raw = localStorage.getItem(NOTIFICATIONS_KEY);
    if (!raw) {
      localStorage.setItem(NOTIFICATIONS_KEY, JSON.stringify(INITIAL_NOTIFICATIONS));
      return INITIAL_NOTIFICATIONS;
    }
    return JSON.parse(raw);
  } catch {
    return INITIAL_NOTIFICATIONS;
  }
}

export function saveNotifications(notifications: AppNotification[]): void {
  localStorage.setItem(NOTIFICATIONS_KEY, JSON.stringify(notifications));
  window.dispatchEvent(new CustomEvent('potencial_notifications_updated'));
}

export function getStoredUserSession(): UserSession | null {
  try {
    const raw = localStorage.getItem(AUTH_KEY);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export function saveUserSession(session: UserSession | null): void {
  if (!session) {
    localStorage.removeItem(AUTH_KEY);
  } else {
    localStorage.setItem(AUTH_KEY, JSON.stringify(session));
  }
  window.dispatchEvent(new CustomEvent('potencial_auth_updated'));
}

// Generate unique protocol number (e.g. OC-2026-0843)
export function generateProtocolNumber(existingOccurrences: Occurrence[]): string {
  const currentYear = new Date().getFullYear();
  const count = existingOccurrences.length + 845;
  const numStr = String(count).padStart(4, '0');
  return `OC-${currentYear}-${numStr}`;
}

// Check if an occurrence is delayed
export function isOccurrenceDelayed(occ: Occurrence): boolean {
  if (occ.status === 'CONCLUIDA' || occ.status === 'ARQUIVADA' || occ.status === 'NAO_PERTINENTE') {
    return false;
  }
  const today = new Date().toISOString().slice(0, 10);
  if (occ.deadlineDate && occ.deadlineDate < today) {
    return true;
  }
  if (occ.treatment?.deadlineDate && occ.treatment.deadlineDate < today && !occ.treatment.completedAt) {
    return true;
  }
  return false;
}

// Add a new occurrence (Colaborador / Público)
export function createOccurrence(data: {
  date: string;
  time: string;
  unit: PlantUnit;
  sector: string;
  category: Occurrence['category'];
  contaminationType?: 'Física' | 'Química' | 'Biológica' | 'Alergênica';
  description: string;
  photoUrl?: string;
  photoCapturedAt?: string;
  photoSource?: 'camera' | 'galeria';
  isAnonymous: boolean;
  reporterName?: string;
  reporterEmail?: string;
}): Occurrence {
  const occurrences = getStoredOccurrences();
  const protocolNumber = generateProtocolNumber(occurrences);
  const now = new Date().toISOString();
  const occId = `occ-${Date.now()}`;

  const auditEntry: AuditEntry = {
    id: `hist-${Date.now()}-1`,
    timestamp: now,
    user: data.isAnonymous ? 'Colaborador (Anônimo)' : (data.reporterName || 'Colaborador'),
    action: 'Registro de Ocorrência',
    details: `Ocorrência registrada na unidade "${data.unit}", local/setor "${data.sector}", categoria "${data.category}". Protocolo gerado: ${protocolNumber}.${data.photoCapturedAt ? ` Foto registrada via ${data.photoSource === 'camera' ? 'Câmera do Celular' : 'Galeria'} em ${data.photoCapturedAt}.` : ''}`,
    newStatus: 'RECEBIDA'
  };

  const newOcc: Occurrence = {
    id: occId,
    protocolNumber,
    date: data.date,
    time: data.time,
    unit: data.unit,
    sector: data.sector,
    category: data.category,
    contaminationType: data.contaminationType,
    description: data.description,
    photoUrl: data.photoUrl,
    photoCapturedAt: data.photoCapturedAt,
    photoSource: data.photoSource,
    isAnonymous: data.isAnonymous,
    reporterName: data.isAnonymous ? undefined : data.reporterName,
    reporterEmail: data.isAnonymous ? undefined : data.reporterEmail,
    status: 'RECEBIDA',
    createdAt: now,
    updatedAt: now,
    history: [auditEntry]
  };

  const updatedOccurrences = [newOcc, ...occurrences];
  saveOccurrences(updatedOccurrences);

  // Trigger Notification
  addNotification({
    occurrenceId: newOcc.id,
    protocolNumber: newOcc.protocolNumber,
    title: 'Nova Ocorrência Recebida',
    message: `[${newOcc.unit}] ${newOcc.sector} - ${newOcc.category}: ${newOcc.description.slice(0, 70)}...`,
    type: 'info',
    trigger: 'NOVA_OCORRENCIA'
  });

  return newOcc;
}

// Update occurrence with an immutable audit entry
export function updateOccurrenceWorkflow(
  occurrenceId: string,
  updates: {
    status?: OccurrenceStatus;
    riskLevel?: RiskLevel;
    isPertinent?: boolean;
    nonPertinentReason?: string;
    actionTaken?: string;
    orientativeNotes?: string;
    isResolved?: 'SIM' | 'NAO' | 'EM_ANDAMENTO' | 'NAO_ATENDE' | 'NAO_SE_APLICA';
    resolvedAt?: string;
    resolvedBy?: string;
    qualityFeedback?: string;
    treatment?: TreatmentPlan;
    deadlineDate?: string;
  },
  actor: { name: string; role?: string },
  actionTitle: string,
  actionDetails: string
): Occurrence | null {
  const occurrences = getStoredOccurrences();
  const index = occurrences.findIndex((o) => o.id === occurrenceId);
  if (index === -1) return null;

  const current = occurrences[index];
  const now = new Date().toISOString();
  const previousStatus = current.status;
  const newStatus = updates.status || current.status;

  const auditEntry: AuditEntry = {
    id: `hist-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    timestamp: now,
    user: actor.name,
    role: actor.role,
    action: actionTitle,
    details: actionDetails,
    previousStatus: previousStatus !== newStatus ? previousStatus : undefined,
    newStatus: previousStatus !== newStatus ? newStatus : undefined
  };

  const updatedOcc: Occurrence = {
    ...current,
    ...updates,
    updatedAt: now,
    // History is strictly appended (IMMUTABLE)
    history: [...current.history, auditEntry]
  };

  occurrences[index] = updatedOcc;
  saveOccurrences(occurrences);

  // Auto-generate notifications based on status triggers
  if (previousStatus !== newStatus) {
    let notifType: AppNotification['type'] = 'info';
    let trigger: AppNotification['trigger'] = 'MUDANCA_STATUS';

    if (newStatus === 'VALIDACAO') {
      notifType = 'warning';
      trigger = 'AGUARDANDO_VALIDACAO';
    } else if (newStatus === 'CONCLUIDA') {
      notifType = 'success';
      trigger = 'CONCLUSAO';
    } else if (updatedOcc.riskLevel === 'CRITICO' || updatedOcc.riskLevel === 'ALTO') {
      notifType = 'critical';
    }

    addNotification({
      occurrenceId: updatedOcc.id,
      protocolNumber: updatedOcc.protocolNumber,
      title: `Status Atualizado: ${newStatus}`,
      message: `${updatedOcc.sector} - Protocolo ${updatedOcc.protocolNumber} alterado de ${previousStatus} para ${newStatus} por ${actor.name}.`,
      type: notifType,
      trigger
    });
  }

  return updatedOcc;
}

export function addNotification(params: Omit<AppNotification, 'id' | 'timestamp' | 'read'>): void {
  const notifications = getStoredNotifications();
  const newNotif: AppNotification = {
    ...params,
    id: `notif-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    timestamp: new Date().toISOString(),
    read: false
  };

  saveNotifications([newNotif, ...notifications]);

  // Request & send native browser notification if granted
  if (typeof window !== 'undefined' && 'Notification' in window && Notification.permission === 'granted') {
    try {
      new Notification(`[Potencial Agro] ${newNotif.title}`, {
        body: newNotif.message,
        icon: '/favicon.ico'
      });
    } catch {
      // Ignored in iframe
    }
  }
}

export function markNotificationAsRead(id: string): void {
  const notifications = getStoredNotifications();
  const updated = notifications.map((n) => (n.id === id ? { ...n, read: true } : n));
  saveNotifications(updated);
}

export function markAllNotificationsAsRead(): void {
  const notifications = getStoredNotifications();
  const updated = notifications.map((n) => ({ ...n, read: true }));
  saveNotifications(updated);
}
