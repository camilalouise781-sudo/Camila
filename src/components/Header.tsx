import React, { useState } from 'react';
import { 
  ShieldCheck, 
  Bell, 
  User, 
  LogIn, 
  LogOut, 
  FilePlus, 
  Search, 
  LayoutDashboard, 
  ListOrdered,
  Menu,
  X,
  BookOpen,
  Lock,
  Sparkles,
  Award,
  Truck,
  Microscope,
  Archive,
  FolderCheck
} from 'lucide-react';
import { UserSession, AppNotification } from '../types';
import { PotencialLogo } from './PotencialLogo';

export type AppTab = 'report' | 'pocket-guide' | 'lookup' | 'standards' | 'executive' | 'kanban' | 'dashboard' | 'admin-list' | 'archive';

interface HeaderProps {
  currentTab: AppTab;
  onSelectTab: (tab: AppTab) => void;
  userSession: UserSession | null;
  onOpenLogin: () => void;
  onLogout: () => void;
  notifications: AppNotification[];
  onOpenNotifications: () => void;
  delayedCount: number;
}

export const Header: React.FC<HeaderProps> = ({
  currentTab,
  onSelectTab,
  userSession,
  onOpenLogin,
  onLogout,
  notifications,
  onOpenNotifications,
  delayedCount
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const unreadNotificationsCount = notifications.filter((n) => !n.read).length;

  const handleTabClick = (tab: AppTab) => {
    // If user is trying to access administrative tabs without session, prompt login
    if ((tab === 'dashboard' || tab === 'admin-list' || tab === 'kanban' || tab === 'executive' || tab === 'archive') && !userSession) {
      onOpenLogin();
      return;
    }
    onSelectTab(tab);
    setMobileMenuOpen(false);
  };

  const getRoleBadge = (role?: string) => {
    switch (role) {
      case 'DIRETOR':
        return { label: 'Diretor', bg: 'bg-purple-100 text-purple-800 border-purple-200' };
      case 'GERENTE':
        return { label: 'Gerente', bg: 'bg-emerald-100 text-emerald-800 border-emerald-200' };
      case 'ESPECIALISTA':
        return { label: 'Especialista', bg: 'bg-blue-100 text-blue-800 border-blue-200' };
      case 'ANALISTA':
      default:
        return { label: 'Analista', bg: 'bg-teal-100 text-teal-800 border-teal-200' };
    }
  };

  return (
    <header className="sticky top-0 z-40 bg-white border-b border-zinc-200/80 shadow-xs" id="main-header">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 sm:h-20 gap-3">
          
          {/* Mobile Menu Hamburger Button */}
          <button
            type="button"
            id="mobile-menu-toggle-btn"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="lg:hidden p-2 rounded-xl text-zinc-600 hover:text-emerald-700 hover:bg-zinc-100 transition-colors"
            aria-label="Abrir menu de navegação"
          >
            {mobileMenuOpen ? <X className="w-6 h-6 text-zinc-900" /> : <Menu className="w-6 h-6" />}
          </button>

          {/* Potencial Agro Brand Logo */}
          <div 
            onClick={() => handleTabClick('report')}
            className="flex items-center gap-3 cursor-pointer group select-none mr-auto lg:mr-0"
            id="brand-logo-container"
          >
            <PotencialLogo variant="horizontal" size="md" showTagline={true} />
          </div>

          {/* Desktop Navigation Controls */}
          <nav className="hidden lg:flex items-center gap-1">
            {/* Public Tab 1: Relatar Ocorrência Completa */}
            <button
              type="button"
              id="nav-tab-report"
              onClick={() => handleTabClick('report')}
              className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                currentTab === 'report'
                  ? 'bg-emerald-700 text-white shadow-xs ring-2 ring-emerald-500'
                  : 'text-zinc-700 hover:text-zinc-900 hover:bg-zinc-100'
              }`}
            >
              <FilePlus className="w-3.5 h-3.5 text-emerald-400" />
              <span>Relatar Ocorrência</span>
            </button>

            {/* Public Tab 2: Guia de Bolso & Mural */}
            <button
              type="button"
              id="nav-tab-pocket-guide"
              onClick={() => handleTabClick('pocket-guide')}
              className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                currentTab === 'pocket-guide'
                  ? 'bg-emerald-50 text-emerald-900 font-bold border border-emerald-300 shadow-xs'
                  : 'text-zinc-600 hover:text-zinc-900 hover:bg-zinc-100'
              }`}
            >
              <BookOpen className="w-3.5 h-3.5 text-teal-600" />
              <span>Guia BPF & Mural</span>
            </button>

            {/* Public Tab 3: Consultar Protocolo */}
            <button
              type="button"
              id="nav-tab-lookup"
              onClick={() => handleTabClick('lookup')}
              className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                currentTab === 'lookup'
                  ? 'bg-emerald-50 text-emerald-900 font-bold border border-emerald-300 shadow-xs'
                  : 'text-zinc-600 hover:text-zinc-900 hover:bg-zinc-100'
              }`}
            >
              <Search className="w-3.5 h-3.5 text-emerald-600" />
              <span>Rastrear</span>
            </button>

            {/* Public Tab 4: Hub BPF, GMP+ e ISO 17025 */}
            <button
              type="button"
              id="nav-tab-standards"
              onClick={() => handleTabClick('standards')}
              className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                currentTab === 'standards'
                  ? 'bg-emerald-800 text-white font-bold shadow-xs'
                  : 'text-emerald-800 bg-emerald-50/60 border border-emerald-200/60 hover:bg-emerald-100/60'
              }`}
            >
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
              <span>Normas</span>
            </button>

            {/* Divider */}
            <div className="h-5 w-px bg-zinc-200 mx-1.5" />

            {/* Quality Team Tabs (Authenticated) */}
            {userSession ? (
              <>
                {/* Visão da Diretoria */}
                <button
                  type="button"
                  id="nav-tab-executive"
                  onClick={() => handleTabClick('executive')}
                  className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                    currentTab === 'executive'
                      ? 'bg-purple-900 text-white shadow-xs ring-2 ring-purple-400'
                      : 'text-purple-900 bg-purple-50 hover:bg-purple-100 border border-purple-200'
                  }`}
                >
                  <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                  <span>Visão Diretoria</span>
                </button>

                <button
                  type="button"
                  id="nav-tab-kanban"
                  onClick={() => handleTabClick('kanban')}
                  className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                    currentTab === 'kanban'
                      ? 'bg-zinc-900 text-white font-bold shadow-xs'
                      : 'text-zinc-700 hover:text-zinc-900 hover:bg-zinc-100'
                  }`}
                >
                  <LayoutDashboard className="w-3.5 h-3.5 text-amber-400" />
                  <span>Kanban</span>
                </button>

                <button
                  type="button"
                  id="nav-tab-dashboard"
                  onClick={() => handleTabClick('dashboard')}
                  className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                    currentTab === 'dashboard'
                      ? 'bg-zinc-900 text-white font-bold shadow-xs'
                      : 'text-zinc-700 hover:text-zinc-900 hover:bg-zinc-100'
                  }`}
                >
                  <Award className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Dashboard</span>
                </button>

                <button
                  type="button"
                  id="nav-tab-admin-list"
                  onClick={() => handleTabClick('admin-list')}
                  className={`relative flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                    currentTab === 'admin-list'
                      ? 'bg-zinc-900 text-white font-bold shadow-xs'
                      : 'text-zinc-700 hover:text-zinc-900 hover:bg-zinc-100'
                  }`}
                >
                  <ListOrdered className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Ocorrências</span>
                  {delayedCount > 0 && (
                    <span className="px-1.5 py-0.2 rounded-full bg-rose-600 text-white text-[10px] font-bold animate-pulse">
                      {delayedCount}
                    </span>
                  )}
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={onOpenLogin}
                className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-semibold text-zinc-500 hover:text-zinc-900 hover:bg-zinc-100 border border-dashed border-zinc-300 cursor-pointer"
                title="Apenas usuários autorizados podem visualizar ocorrências e métricas internas"
              >
                <Lock className="w-3 h-3 text-zinc-400" />
                <span>Gestão QA & Diretoria</span>
              </button>
            )}
          </nav>

          {/* Right Action Icons & Auth Profile */}
          <div className="flex items-center gap-2 sm:gap-3">
            
            {/* Notification Bell */}
            <button
              type="button"
              id="notifications-bell-btn"
              onClick={onOpenNotifications}
              aria-label="Abrir notificações"
              className="relative p-2.5 rounded-xl text-zinc-600 hover:text-emerald-700 hover:bg-emerald-50 transition-colors focus:outline-hidden cursor-pointer"
            >
              <Bell className="w-5 h-5" />
              {unreadNotificationsCount > 0 && (
                <span className="absolute top-1.5 right-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-rose-600 px-1 text-[10px] font-bold text-white shadow-xs animate-bounce">
                  {unreadNotificationsCount > 9 ? '9+' : unreadNotificationsCount}
                </span>
              )}
            </button>

            {/* Auth Button / Profile Badge */}
            {userSession ? (
              <div className="flex items-center gap-2 pl-2 border-l border-zinc-200" id="user-session-badge">
                <div className="hidden sm:flex flex-col text-right">
                  <span className="text-xs font-bold text-zinc-900 leading-tight">
                    {userSession.name}
                  </span>
                  <div className="flex items-center justify-end gap-1 mt-0.5">
                    <span className={`text-[10px] font-bold px-1.5 py-0.2 rounded-sm ${getRoleBadge(userSession.role).bg}`}>
                      {getRoleBadge(userSession.role).label}
                    </span>
                  </div>
                </div>

                <div className="w-9 h-9 rounded-xl bg-zinc-900 text-white font-black text-xs flex items-center justify-center border-2 border-emerald-500 shadow-xs">
                  {userSession.name.split(' ').map(n => n[0]).slice(0, 2).join('')}
                </div>

                <button
                  type="button"
                  id="user-logout-btn"
                  onClick={onLogout}
                  title="Encerrar sessão administrativa"
                  className="p-2 rounded-xl text-zinc-400 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <button
                type="button"
                id="open-admin-login-btn"
                onClick={onOpenLogin}
                className="flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold bg-zinc-900 hover:bg-zinc-800 text-white transition-all shadow-md cursor-pointer"
              >
                <LogIn className="w-4 h-4 text-emerald-400" />
                <span>Entrar (Qualidade)</span>
              </button>
            )}

          </div>

        </div>
      </div>

      {/* Mobile Drawer Navigation Menu */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-t border-zinc-200 bg-white px-4 pt-3 pb-6 space-y-2 shadow-xl animate-in slide-in-from-top-2 duration-200">
          <div className="text-xs font-bold uppercase tracking-wider text-zinc-400 px-2 pb-1">
            Navegação Geral
          </div>
          
          <button
            type="button"
            onClick={() => handleTabClick('report')}
            className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-bold transition-all ${
              currentTab === 'report'
                ? 'bg-emerald-700 text-white shadow-xs'
                : 'text-zinc-700 hover:bg-zinc-50'
            }`}
          >
            <FilePlus className="w-4 h-4 text-emerald-400" />
            <span>Relatar Ocorrência</span>
          </button>

          <button
            type="button"
            onClick={() => handleTabClick('pocket-guide')}
            className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all ${
              currentTab === 'pocket-guide'
                ? 'bg-emerald-50 text-emerald-800 font-bold border border-emerald-200'
                : 'text-zinc-700 hover:bg-zinc-50'
            }`}
          >
            <BookOpen className="w-4 h-4 text-teal-600" />
            <span>Guia BPF & Mural</span>
          </button>

          <button
            type="button"
            onClick={() => handleTabClick('lookup')}
            className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all ${
              currentTab === 'lookup'
                ? 'bg-emerald-50 text-emerald-800 font-bold border border-emerald-200'
                : 'text-zinc-700 hover:bg-zinc-50'
            }`}
          >
            <Search className="w-4 h-4 text-emerald-600" />
            <span>Consultar Protocolo</span>
          </button>

          <button
            type="button"
            onClick={() => handleTabClick('standards')}
            className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-bold transition-all ${
              currentTab === 'standards'
                ? 'bg-emerald-800 text-white font-bold'
                : 'text-emerald-900 bg-emerald-50 hover:bg-emerald-100'
            }`}
          >
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
            <span>Hub BPF • GMP+ • ISO 17025</span>
          </button>

          <div className="text-xs font-bold uppercase tracking-wider text-zinc-400 px-2 pt-3 pb-1 border-t border-zinc-100">
            Painel da Qualidade & Diretoria
          </div>

          {userSession ? (
            <>
              <button
                type="button"
                onClick={() => handleTabClick('executive')}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-bold transition-all ${
                  currentTab === 'executive'
                    ? 'bg-purple-900 text-white font-bold'
                    : 'text-purple-900 bg-purple-50 hover:bg-purple-100'
                }`}
              >
                <Sparkles className="w-4 h-4 text-amber-300" />
                <span>Visão da Diretoria (C-Level)</span>
              </button>

              <button
                type="button"
                onClick={() => handleTabClick('kanban')}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all ${
                  currentTab === 'kanban'
                    ? 'bg-zinc-900 text-white font-bold'
                    : 'text-zinc-700 hover:bg-zinc-50'
                }`}
              >
                <LayoutDashboard className="w-4 h-4 text-amber-400" />
                <span>Quadro Kanban de Tratativas</span>
              </button>

              <button
                type="button"
                onClick={() => handleTabClick('dashboard')}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all ${
                  currentTab === 'dashboard'
                    ? 'bg-zinc-900 text-white font-bold'
                    : 'text-zinc-700 hover:bg-zinc-50'
                }`}
              >
                <Award className="w-4 h-4 text-emerald-400" />
                <span>Dashboard de Indicadores</span>
              </button>

              <button
                type="button"
                onClick={() => handleTabClick('admin-list')}
                className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all ${
                  currentTab === 'admin-list'
                    ? 'bg-zinc-900 text-white font-bold'
                    : 'text-zinc-700 hover:bg-zinc-50'
                }`}
              >
                <div className="flex items-center gap-3">
                  <ListOrdered className="w-4 h-4 text-emerald-400" />
                  <span>Gestão de Ocorrências</span>
                </div>
                {delayedCount > 0 && (
                  <span className="px-2 py-0.5 text-xs font-bold rounded-full bg-rose-600 text-white">
                    {delayedCount} atrasada(s)
                  </span>
                )}
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onOpenLogin();
              }}
              className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-zinc-900 text-white text-xs font-bold shadow-md cursor-pointer"
            >
              <Lock className="w-4 h-4 text-emerald-400" />
              <span>Autenticar como Equipe de Qualidade</span>
            </button>
          )}
        </div>
      )}
    </header>
  );
};
