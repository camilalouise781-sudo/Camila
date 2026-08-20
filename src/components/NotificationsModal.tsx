import React, { useState } from 'react';
import { 
  Bell, 
  X, 
  CheckCheck, 
  AlertTriangle, 
  Flame, 
  CheckCircle2, 
  Clock, 
  FileText, 
  ShieldCheck,
  Send,
  ExternalLink
} from 'lucide-react';
import { AppNotification } from '../types';
import { markNotificationAsRead, markAllNotificationsAsRead } from '../services/storageService';

interface NotificationsModalProps {
  isOpen: boolean;
  onClose: () => void;
  notifications: AppNotification[];
  onSelectNotificationOccurrence: (occurrenceId: string, protocolNumber: string) => void;
}

export const NotificationsModal: React.FC<NotificationsModalProps> = ({
  isOpen,
  onClose,
  notifications,
  onSelectNotificationOccurrence
}) => {
  const [filterUnreadOnly, setFilterUnreadOnly] = useState(false);
  const [pushStatus, setPushStatus] = useState<string>(
    typeof window !== 'undefined' && 'Notification' in window ? Notification.permission : 'default'
  );

  if (!isOpen) return null;

  const handleRequestPush = async () => {
    if (typeof window !== 'undefined' && 'Notification' in window) {
      try {
        const permission = await Notification.requestPermission();
        setPushStatus(permission);
        if (permission === 'granted') {
          new Notification('QualiFood Notificações Ativadas', {
            body: 'Você receberá alertas em tempo real sobre novas ocorrências e prazos de tratativas.',
            icon: '/favicon.ico'
          });
        }
      } catch (err) {
        console.error(err);
      }
    }
  };

  const displayedNotifications = filterUnreadOnly
    ? notifications.filter((n) => !n.read)
    : notifications;

  const getIcon = (trigger: AppNotification['trigger'], type: AppNotification['type']) => {
    switch (trigger) {
      case 'NOVA_OCORRENCIA':
        return <div className="p-2 rounded-lg bg-blue-100 text-blue-700"><FileText className="w-4 h-4" /></div>;
      case 'ATRASADA':
        return <div className="p-2 rounded-lg bg-rose-100 text-rose-700"><Flame className="w-4 h-4" /></div>;
      case 'PRAZO_PROXIMO':
        return <div className="p-2 rounded-lg bg-amber-100 text-amber-700"><Clock className="w-4 h-4" /></div>;
      case 'AGUARDANDO_VALIDACAO':
        return <div className="p-2 rounded-lg bg-purple-100 text-purple-700"><ShieldCheck className="w-4 h-4" /></div>;
      case 'CONCLUSAO':
        return <div className="p-2 rounded-lg bg-emerald-100 text-emerald-700"><CheckCircle2 className="w-4 h-4" /></div>;
      default:
        return <div className="p-2 rounded-lg bg-zinc-100 text-zinc-700"><Bell className="w-4 h-4" /></div>;
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-end bg-zinc-950/60 backdrop-blur-xs animate-in fade-in duration-200" id="notifications-modal">
      <div 
        className="bg-white h-full w-full max-w-md shadow-2xl flex flex-col border-l border-zinc-200 animate-in slide-in-from-right duration-300"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-5 border-b border-zinc-200 flex items-center justify-between bg-zinc-900 text-white shrink-0">
          <div className="flex items-center gap-2">
            <Bell className="w-5 h-5 text-emerald-400" />
            <h2 className="font-bold text-base font-display">Central de Notificações</h2>
            <span className="px-2 py-0.5 rounded-full text-xs font-bold bg-emerald-500/20 text-emerald-300">
              {notifications.filter((n) => !n.read).length} não lidas
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Push Notification Card */}
        <div className="p-4 bg-emerald-50 border-b border-emerald-200 flex items-center justify-between gap-3 shrink-0">
          <div>
            <span className="text-xs font-bold text-emerald-950 block">Notificações Push no Navegador</span>
            <span className="text-[11px] text-emerald-800 block">
              {pushStatus === 'granted' ? '✓ Alertas em tempo real ativados' : 'Receba avisos instantâneos de novos desvios'}
            </span>
          </div>

          {pushStatus !== 'granted' && (
            <button
              type="button"
              onClick={handleRequestPush}
              className="px-3 py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold shadow-xs whitespace-nowrap transition-colors"
            >
              Ativar Push
            </button>
          )}
        </div>

        {/* Filter & Actions Bar */}
        <div className="p-3 border-b border-zinc-200 flex items-center justify-between bg-zinc-50 shrink-0 text-xs">
          <label className="flex items-center gap-2 font-medium text-zinc-700 cursor-pointer">
            <input
              type="checkbox"
              checked={filterUnreadOnly}
              onChange={(e) => setFilterUnreadOnly(e.target.checked)}
              className="rounded text-emerald-600 focus:ring-emerald-500"
            />
            <span>Apenas não lidas</span>
          </label>

          <button
            type="button"
            onClick={markAllNotificationsAsRead}
            className="text-emerald-700 hover:text-emerald-800 font-bold flex items-center gap-1"
          >
            <CheckCheck className="w-3.5 h-3.5" />
            <span>Marcar todas como lidas</span>
          </button>
        </div>

        {/* Notifications List */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {displayedNotifications.length === 0 ? (
            <div className="text-center py-12 text-zinc-400 text-xs">
              Nenhuma notificação no momento.
            </div>
          ) : (
            displayedNotifications.map((notif) => (
              <div
                key={notif.id}
                onClick={() => {
                  markNotificationAsRead(notif.id);
                  onSelectNotificationOccurrence(notif.occurrenceId, notif.protocolNumber);
                }}
                className={`p-3.5 rounded-xl border transition-all cursor-pointer flex gap-3 ${
                  notif.read
                    ? 'bg-white border-zinc-200 hover:bg-zinc-50 opacity-80'
                    : 'bg-emerald-50/40 border-emerald-300 shadow-xs hover:bg-emerald-50'
                }`}
              >
                {getIcon(notif.trigger, notif.type)}

                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-1 mb-0.5">
                    <span className="text-xs font-bold text-zinc-900 truncate">
                      {notif.title}
                    </span>
                    <span className="text-[10px] font-mono text-zinc-400 shrink-0">
                      {new Date(notif.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>

                  <p className="text-xs text-zinc-600 line-clamp-2 leading-relaxed">
                    {notif.message}
                  </p>

                  <div className="flex items-center justify-between mt-2 pt-1 border-t border-zinc-100 text-[10px]">
                    <span className="font-mono font-bold text-emerald-800 bg-emerald-100/60 px-1.5 py-0.2 rounded">
                      {notif.protocolNumber}
                    </span>
                    <span className="text-zinc-400">Clique para ver</span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

      </div>
    </div>
  );
};
