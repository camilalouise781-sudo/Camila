import React, { useState, useEffect } from 'react';
import { 
  getStoredOccurrences, 
  getStoredNotifications, 
  getStoredUserSession, 
  saveUserSession,
  isOccurrenceDelayed
} from './services/storageService';
import { Occurrence, AppNotification, UserSession, OccurrenceStatus } from './types';
import { Header, AppTab } from './components/Header';
import { FactoryPocketGuide } from './components/FactoryPocketGuide';
import { QualityKanbanView } from './components/QualityKanbanView';
import { PublicReportForm } from './components/PublicReportForm';
import { ProtocolLookup } from './components/ProtocolLookup';
import { StandardsHub } from './components/StandardsHub';
import { ExecutiveDirectorView } from './components/ExecutiveDirectorView';
import { DashboardView } from './components/DashboardView';
import { OccurrenceList } from './components/OccurrenceList';
import { AdminLoginModal } from './components/AdminLoginModal';
import { OccurrenceDetailModal } from './components/OccurrenceDetailModal';
import { NotificationsModal } from './components/NotificationsModal';
import { PotencialLogo } from './components/PotencialLogo';
import { 
  FilePlus, 
  Search, 
  LayoutDashboard, 
  ListOrdered, 
  ShieldCheck, 
  BookOpen,
  Bell,
  LogIn,
  AlertCircle,
  Sparkles,
  Lock,
  ArrowRight,
  ShieldAlert,
  Zap,
  TrendingUp
} from 'lucide-react';

export default function App() {
  const [occurrences, setOccurrences] = useState<Occurrence[]>([]);
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [userSession, setUserSession] = useState<UserSession | null>(null);

  const [currentTab, setCurrentTab] = useState<AppTab>('report');
  const [statusFilterForList, setStatusFilterForList] = useState<OccurrenceStatus | 'ALL' | 'ATRASADAS'>('ALL');
  
  // Lookup navigation state
  const [lookupInitialProtocol, setLookupInitialProtocol] = useState<string>('');

  // Modals state
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);
  const [loginModalMessage, setLoginModalMessage] = useState<string | undefined>(undefined);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const [selectedOccurrence, setSelectedOccurrence] = useState<Occurrence | null>(null);

  // Load initial data and bind real-time event listeners
  useEffect(() => {
    const loadAll = () => {
      setOccurrences(getStoredOccurrences());
      setNotifications(getStoredNotifications());
      setUserSession(getStoredUserSession());
    };

    loadAll();

    const handleDataUpdate = () => {
      setOccurrences(getStoredOccurrences());
    };

    const handleNotificationsUpdate = () => {
      setNotifications(getStoredNotifications());
    };

    const handleAuthUpdate = () => {
      setUserSession(getStoredUserSession());
    };

    window.addEventListener('potencial_data_updated', handleDataUpdate);
    window.addEventListener('potencial_notifications_updated', handleNotificationsUpdate);
    window.addEventListener('potencial_auth_updated', handleAuthUpdate);

    return () => {
      window.removeEventListener('potencial_data_updated', handleDataUpdate);
      window.removeEventListener('potencial_notifications_updated', handleNotificationsUpdate);
      window.removeEventListener('potencial_auth_updated', handleAuthUpdate);
    };
  }, []);

  const delayedCount = occurrences.filter((o) => isOccurrenceDelayed(o)).length;

  // Handlers
  const handleLogout = () => {
    saveUserSession(null);
    setUserSession(null);
    setCurrentTab('report');
  };

  const handleOpenLoginWithMessage = (msg?: string) => {
    setLoginModalMessage(msg);
    setIsLoginModalOpen(true);
  };

  const handleNavigateToLookup = (protocolNumber: string) => {
    setLookupInitialProtocol(protocolNumber);
    setCurrentTab('lookup');
  };

  const handleSelectNotificationOccurrence = (occurrenceId: string, protocolNumber: string) => {
    setIsNotificationsOpen(false);
    const found = occurrences.find((o) => o.id === occurrenceId || o.protocolNumber === protocolNumber);
    if (found) {
      if (userSession) {
        setSelectedOccurrence(found);
      } else {
        handleNavigateToLookup(found.protocolNumber);
      }
    }
  };

  const handleFilterDashboardToStatus = (status: OccurrenceStatus | 'ATRASADAS') => {
    setStatusFilterForList(status);
    setCurrentTab('admin-list');
  };

  const handleOccurrenceUpdated = (updated: Occurrence) => {
    const freshOccurrences = occurrences.map((o) => (o.id === updated.id ? updated : o));
    setOccurrences(freshOccurrences);
    setSelectedOccurrence(updated);
  };

  return (
    <div className="min-h-screen flex flex-col bg-zinc-100 text-zinc-900 font-sans pb-16 md:pb-0" id="potencial-agro-app">
      
      {/* Top Header */}
      <Header
        currentTab={currentTab}
        onSelectTab={(tab) => {
          if ((tab === 'dashboard' || tab === 'admin-list' || tab === 'kanban' || tab === 'executive') && !userSession) {
            handleOpenLoginWithMessage('Para acessar a Visão da Diretoria, Quadro Kanban ou Dashboard, autentique-se com um perfil de qualidade.');
          } else {
            setCurrentTab(tab);
          }
        }}
        userSession={userSession}
        onOpenLogin={() => handleOpenLoginWithMessage()}
        onLogout={handleLogout}
        notifications={notifications}
        onOpenNotifications={() => setIsNotificationsOpen(true)}
        delayedCount={delayedCount}
      />

      {/* Main View Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        
        {/* TAB 1: RELATO DE OCORRÊNCIA COMPLETO & ORIENTATIVO */}
        {currentTab === 'report' && (
          <PublicReportForm
            onOccurrenceCreated={(newOcc) => {
              setOccurrences([newOcc, ...occurrences]);
            }}
            onNavigateToLookup={handleNavigateToLookup}
          />
        )}

        {/* TAB 2: GUIA DE BOLSO BPF & MURAL DE DESTAQUES */}
        {currentTab === 'pocket-guide' && (
          <FactoryPocketGuide
            onOpenReport={() => setCurrentTab('report')}
          />
        )}

        {/* TAB 3: CONSULTA DE PROTOCOLO */}
        {currentTab === 'lookup' && (
          <ProtocolLookup
            occurrences={occurrences}
            initialProtocol={lookupInitialProtocol}
            onClearInitialProtocol={() => setLookupInitialProtocol('')}
          />
        )}

        {/* TAB 4: HUB DE EXCELÊNCIA NORMATIVA (BPF, GMP+, ISO 17025) */}
        {currentTab === 'standards' && (
          <StandardsHub
            onOpenReportForm={() => setCurrentTab('report')}
          />
        )}

        {/* TAB 5: VISÃO DA DIRETORIA (C-LEVEL COCKPIT) */}
        {currentTab === 'executive' && (
          userSession ? (
            <ExecutiveDirectorView
              occurrences={occurrences}
              userSession={userSession}
              onNavigateToOccurrence={(occ) => setSelectedOccurrence(occ)}
            />
          ) : (
            <div className="bg-white rounded-3xl p-8 sm:p-12 text-center max-w-xl mx-auto border border-zinc-200 shadow-lg space-y-5 my-8">
              <div className="w-16 h-16 rounded-2xl bg-purple-50 border border-purple-200 text-purple-600 flex items-center justify-center mx-auto shadow-xs">
                <Sparkles className="w-8 h-8" />
              </div>
              <h2 className="text-xl sm:text-2xl font-black text-zinc-900 font-display">
                Visão Executiva & Diretoria
              </h2>
              <p className="text-sm text-zinc-600 leading-relaxed">
                O Cockpit Estratégico da Diretoria e Gerência consolida índices GFSI, prevenção de perdas (ROI) e relatórios mensais para conselho. Autentique-se para prosseguir.
              </p>
              <button
                type="button"
                onClick={() => handleOpenLoginWithMessage()}
                className="px-6 py-3 rounded-2xl bg-purple-900 hover:bg-purple-800 text-white font-bold text-xs sm:text-sm shadow-md transition-all inline-flex items-center gap-2 cursor-pointer"
              >
                <LogIn className="w-4 h-4 text-amber-300" />
                <span>Entrar como Gestor / Diretoria</span>
              </button>
            </div>
          )
        )}

        {/* TAB 6: QUADRO KANBAN DE TRATATIVAS (QUALIDADE) */}
        {currentTab === 'kanban' && (
          userSession ? (
            <QualityKanbanView
              occurrences={occurrences}
              userSession={userSession}
              onSelectOccurrence={(occ) => setSelectedOccurrence(occ)}
              onOccurrenceUpdated={handleOccurrenceUpdated}
            />
          ) : (
            <div className="bg-white rounded-3xl p-8 sm:p-12 text-center max-w-xl mx-auto border border-zinc-200 shadow-lg space-y-5 my-8">
              <div className="w-16 h-16 rounded-2xl bg-amber-50 border border-amber-200 text-amber-600 flex items-center justify-center mx-auto shadow-xs">
                <Lock className="w-8 h-8" />
              </div>
              <h2 className="text-xl sm:text-2xl font-black text-zinc-900 font-display">
                Área de Gestão da Qualidade
              </h2>
              <p className="text-sm text-zinc-600 leading-relaxed">
                O Quadro Kanban de Gestão e Tratativa de Não Conformidades é restrito à equipe técnica da Garantia da Qualidade da <strong>Potencial Agro</strong>.
              </p>
              <button
                type="button"
                onClick={() => handleOpenLoginWithMessage()}
                className="px-6 py-3 rounded-2xl bg-zinc-900 hover:bg-zinc-800 text-white font-bold text-xs sm:text-sm shadow-md transition-all inline-flex items-center gap-2 cursor-pointer"
              >
                <LogIn className="w-4 h-4 text-emerald-400" />
                <span>Autenticar com Perfil Autorizado</span>
              </button>
            </div>
          )
        )}

        {/* TAB 7: DASHBOARD (COM CONTROLE DE ACESSO) */}
        {currentTab === 'dashboard' && (
          userSession ? (
            <DashboardView
              occurrences={occurrences}
              onSelectOccurrence={(occ) => setSelectedOccurrence(occ)}
              onFilterByStatus={handleFilterDashboardToStatus}
            />
          ) : (
            <div className="bg-white rounded-3xl p-8 sm:p-12 text-center max-w-xl mx-auto border border-zinc-200 shadow-lg space-y-5 my-8">
              <div className="w-16 h-16 rounded-2xl bg-amber-50 border border-amber-200 text-amber-600 flex items-center justify-center mx-auto shadow-xs">
                <Lock className="w-8 h-8" />
              </div>
              <h2 className="text-xl sm:text-2xl font-black text-zinc-900 font-display">
                Área Administrativa Restrita
              </h2>
              <p className="text-sm text-zinc-600 leading-relaxed">
                O Dashboard de Indicadores Analíticos e SLA contém métricas operacionais confidenciais da <strong>Potencial Agro</strong>. É necessário efetuar login para prosseguir.
              </p>
              <button
                type="button"
                onClick={() => handleOpenLoginWithMessage()}
                className="px-6 py-3 rounded-2xl bg-zinc-900 hover:bg-zinc-800 text-white font-bold text-xs sm:text-sm shadow-md transition-all inline-flex items-center gap-2 cursor-pointer"
              >
                <LogIn className="w-4 h-4 text-emerald-400" />
                <span>Efetuar Login como Equipe de Qualidade</span>
              </button>
            </div>
          )
        )}

        {/* TAB 8: GESTÃO DE OCORRÊNCIAS (COM CONTROLE DE ACESSO) */}
        {currentTab === 'admin-list' && (
          userSession ? (
            <OccurrenceList
              occurrences={occurrences}
              onSelectOccurrence={(occ) => setSelectedOccurrence(occ)}
              onNewOccurrence={() => setCurrentTab('report')}
              initialStatusFilter={statusFilterForList}
            />
          ) : (
            <div className="bg-white rounded-3xl p-8 sm:p-12 text-center max-w-xl mx-auto border border-zinc-200 shadow-lg space-y-5 my-8">
              <div className="w-16 h-16 rounded-2xl bg-rose-50 border border-rose-200 text-rose-600 flex items-center justify-center mx-auto shadow-xs">
                <ShieldAlert className="w-8 h-8" />
              </div>
              <h2 className="text-xl sm:text-2xl font-black text-zinc-900 font-display">
                Gestão de Não-Conformidades e CAPA
              </h2>
              <p className="text-sm text-zinc-600 leading-relaxed">
                A visualização detalhada de ocorrências, matrizes de causa raiz e planos corretivos é restrita a gestores e analistas credenciados.
              </p>
              <button
                type="button"
                onClick={() => handleOpenLoginWithMessage()}
                className="px-6 py-3 rounded-2xl bg-zinc-900 hover:bg-zinc-800 text-white font-bold text-xs sm:text-sm shadow-md transition-all inline-flex items-center gap-2 cursor-pointer"
              >
                <LogIn className="w-4 h-4 text-emerald-400" />
                <span>Acessar com Perfil Autorizado</span>
              </button>
            </div>
          )
        )}
      </main>

      {/* Footer with Potencial Agro Identity */}
      <footer className="bg-white border-t border-zinc-200 py-8 mt-12 text-center text-xs text-zinc-500">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <PotencialLogo variant="horizontal" size="sm" />
            <span className="text-zinc-300">|</span>
            <span className="font-semibold text-zinc-700">
              Sistema Integrado de Gestão da Qualidade & Inocuidade
            </span>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 text-[11px] text-zinc-500">
            <span className="px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-800 font-bold border border-emerald-200">
              BPF / GMP
            </span>
            <span className="px-2 py-0.5 rounded-md bg-blue-50 text-blue-800 font-bold border border-blue-200">
              GMP+ FSA / FRA
            </span>
            <span className="px-2 py-0.5 rounded-md bg-purple-50 text-purple-800 font-bold border border-purple-200">
              ABNT NBR ISO/IEC 17025
            </span>
            <span>•</span>
            <button
              type="button"
              onClick={() => {
                if (!userSession) handleOpenLoginWithMessage();
                else setCurrentTab('executive');
              }}
              className="text-emerald-700 hover:underline font-bold cursor-pointer"
            >
              {userSession ? `Conectado como ${userSession.name} (${userSession.role})` : 'Acesso Equipe de Qualidade & Diretoria'}
            </button>
          </div>
        </div>
      </footer>

      {/* Mobile Bottom Navigation Bar */}
      <div className="fixed bottom-0 left-0 right-0 z-30 bg-white border-t border-zinc-200 px-2 py-1.5 flex items-center justify-around md:hidden shadow-lg" id="mobile-bottom-nav">
        <button
          type="button"
          onClick={() => setCurrentTab('report')}
          className={`flex flex-col items-center gap-0.5 p-1 text-[10px] font-medium transition-colors ${
            currentTab === 'report' ? 'text-emerald-700 font-bold' : 'text-zinc-500'
          }`}
        >
          <FilePlus className="w-5 h-5 text-emerald-600" />
          <span>Relatar</span>
        </button>

        <button
          type="button"
          onClick={() => setCurrentTab('pocket-guide')}
          className={`flex flex-col items-center gap-0.5 p-1 text-[10px] font-medium transition-colors ${
            currentTab === 'pocket-guide' ? 'text-emerald-700 font-bold' : 'text-zinc-500'
          }`}
        >
          <BookOpen className="w-5 h-5" />
          <span>Guia BPF</span>
        </button>

        <button
          type="button"
          onClick={() => setCurrentTab('lookup')}
          className={`flex flex-col items-center gap-0.5 p-1 text-[10px] font-medium transition-colors ${
            currentTab === 'lookup' ? 'text-emerald-700 font-bold' : 'text-zinc-500'
          }`}
        >
          <Search className="w-5 h-5" />
          <span>Consultar</span>
        </button>

        <button
          type="button"
          onClick={() => setCurrentTab('standards')}
          className={`flex flex-col items-center gap-0.5 p-1 text-[10px] font-bold transition-colors ${
            currentTab === 'standards' ? 'text-emerald-700 font-bold' : 'text-zinc-500'
          }`}
        >
          <ShieldCheck className="w-5 h-5 text-emerald-600" />
          <span>Normas</span>
        </button>

        {userSession ? (
          <button
            type="button"
            onClick={() => setCurrentTab('executive')}
            className={`flex flex-col items-center gap-0.5 p-1 text-[10px] font-medium transition-colors ${
              currentTab === 'executive' ? 'text-purple-700 font-bold' : 'text-zinc-500'
            }`}
          >
            <Sparkles className="w-5 h-5 text-purple-600" />
            <span>Diretoria</span>
          </button>
        ) : (
          <button
            type="button"
            onClick={() => handleOpenLoginWithMessage()}
            className="flex flex-col items-center gap-0.5 p-1 text-[10px] font-medium text-zinc-500 hover:text-zinc-900"
          >
            <Lock className="w-5 h-5 text-emerald-600" />
            <span>Login QA</span>
          </button>
        )}
      </div>

      {/* Modals */}
      <AdminLoginModal
        isOpen={isLoginModalOpen}
        customMessage={loginModalMessage}
        onClose={() => setIsLoginModalOpen(false)}
        onLoginSuccess={(user) => {
          setUserSession(user);
          setCurrentTab('executive');
        }}
      />

      <NotificationsModal
        isOpen={isNotificationsOpen}
        onClose={() => setIsNotificationsOpen(false)}
        notifications={notifications}
        onSelectNotificationOccurrence={handleSelectNotificationOccurrence}
      />

      <OccurrenceDetailModal
        occurrence={selectedOccurrence}
        onClose={() => setSelectedOccurrence(null)}
        userSession={userSession}
        onOccurrenceUpdated={handleOccurrenceUpdated}
      />

    </div>
  );
}
