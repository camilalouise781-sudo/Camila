import React, { useState } from 'react';
import { 
  Lock, 
  ShieldCheck, 
  X, 
  User, 
  Key, 
  ArrowRight, 
  Check, 
  AlertCircle,
  Sparkles,
  UserPlus,
  Trash2,
  BadgeCheck,
  Building2
} from 'lucide-react';
import { getStoredAdminUsers, saveUserSession, addAuthorizedUser, removeAuthorizedUser } from '../services/storageService';
import { UserSession, UserRole } from '../types';
import { PotencialLogo } from './PotencialLogo';

interface AdminLoginModalProps {
  isOpen: boolean;
  onClose: () => void;
  onLoginSuccess: (user: UserSession) => void;
  customMessage?: string;
}

export const AdminLoginModal: React.FC<AdminLoginModalProps> = ({
  isOpen,
  onClose,
  onLoginSuccess,
  customMessage
}) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [showAddUser, setShowAddUser] = useState(false);

  // New user form state
  const [newName, setNewName] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newRole, setNewRole] = useState<UserRole>('Analista');
  const [newDepartment, setNewDepartment] = useState('Qualidade e Segurança Alimentar');

  if (!isOpen) return null;

  const adminUsers = getStoredAdminUsers();

  const handleSelectAuthorizedUser = (user: UserSession) => {
    saveUserSession(user);
    onLoginSuccess(user);
    onClose();
  };

  const handleCreateAuthorizedUser = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim() || !newEmail.trim()) {
      setError('Por favor preencha nome e e-mail.');
      return;
    }

    const newUser: UserSession & { title: string; color: string } = {
      name: newName.trim(),
      email: newEmail.trim().toLowerCase(),
      role: newRole,
      department: newDepartment.trim() || 'Qualidade e Segurança Alimentar',
      title: `${newRole} de Qualidade e Segurança Alimentar`,
      badgeCode: `POT-${newRole.slice(0, 3).toUpperCase()}-${Math.floor(Math.random() * 900 + 100)}`,
      canManageUsers: newRole === 'Diretor' || newRole === 'Gerente',
      canValidateEffectiveness: true,
      canArchiveOccurrences: newRole === 'Diretor' || newRole === 'Gerente',
      canExportReports: true,
      color: newRole === 'Diretor' ? 'emerald' : newRole === 'Gerente' ? 'blue' : newRole === 'Especialista' ? 'purple' : 'teal'
    };

    addAuthorizedUser(newUser);
    setShowAddUser(false);
    setNewName('');
    setNewEmail('');
    setError('');
  };

  const handleRemoveUser = (e: React.MouseEvent, userEmail: string) => {
    e.stopPropagation();
    if (adminUsers.length <= 1) {
      alert('É necessário manter pelo menos um usuário cadastrado.');
      return;
    }
    if (confirm(`Deseja remover o acesso de ${userEmail}?`)) {
      removeAuthorizedUser(userEmail);
    }
  };

  const handleCustomLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) {
      setError('Por favor digite seu e-mail cadastrado.');
      return;
    }

    const found = adminUsers.find((u) => u.email.toLowerCase() === email.trim().toLowerCase());
    if (!found) {
      setError('Usuário não encontrado na lista de acessos autorizados da Qualidade.');
      return;
    }

    saveUserSession(found);
    onLoginSuccess(found);
    onClose();
  };

  const getRoleBadgeStyle = (role: UserRole) => {
    switch (role) {
      case 'Diretor':
        return 'bg-emerald-100 text-emerald-800 border-emerald-300';
      case 'Gerente':
        return 'bg-blue-100 text-blue-800 border-blue-300';
      case 'Especialista':
        return 'bg-purple-100 text-purple-800 border-purple-300';
      case 'Analista':
        return 'bg-teal-100 text-teal-800 border-teal-300';
      default:
        return 'bg-zinc-100 text-zinc-800 border-zinc-300';
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-zinc-950/70 backdrop-blur-xs animate-in fade-in duration-200" id="admin-login-modal">
      <div 
        className="bg-white rounded-3xl shadow-2xl border border-zinc-200 w-full max-w-lg overflow-hidden animate-in zoom-in-95 duration-200 max-h-[92vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="bg-gradient-to-r from-zinc-950 via-slate-900 to-emerald-950 text-white p-6 relative shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="absolute top-4 right-4 p-2 rounded-xl text-zinc-400 hover:text-white hover:bg-white/10 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
          
          <div className="flex items-center gap-3 mb-3">
            <div className="bg-white p-2 rounded-xl shadow-md">
              <PotencialLogo variant="horizontal" size="sm" />
            </div>
            <div className="px-2.5 py-1 rounded-full bg-emerald-500/20 border border-emerald-400/30 text-emerald-300 text-[10px] font-bold uppercase tracking-wider">
              Área Restrita
            </div>
          </div>

          <h2 className="text-xl sm:text-2xl font-black text-white font-display">
            Acesso Qualidade e Segurança Alimentar
          </h2>
          <p className="text-xs text-zinc-300 mt-1">
            {customMessage || 'Acesso exclusivo para os cargos autorizados: Analista, Especialista, Gerente e Diretor.'}
          </p>
        </div>

        {/* Scrollable Content */}
        <div className="p-6 space-y-6 overflow-y-auto">
          
          {error && (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* List of Authorized Users */}
          <div>
            <div className="flex items-center justify-between mb-2.5">
              <span className="text-xs font-bold uppercase tracking-wider text-zinc-500">
                Pessoas com Acesso Autorizado ({adminUsers.length}):
              </span>
              <button
                type="button"
                id="btn-toggle-add-user"
                onClick={() => setShowAddUser(!showAddUser)}
                className="text-[11px] font-bold text-emerald-700 hover:text-emerald-800 bg-emerald-50 hover:bg-emerald-100 px-2.5 py-1 rounded-lg transition-colors flex items-center gap-1 cursor-pointer"
              >
                <UserPlus className="w-3.5 h-3.5" />
                <span>{showAddUser ? 'Fechar Cadastro' : '+ Adicionar Pessoa'}</span>
              </button>
            </div>

            {/* Add User Subform */}
            {showAddUser && (
              <form onSubmit={handleCreateAuthorizedUser} className="mb-4 p-4 rounded-2xl bg-emerald-50/50 border border-emerald-200 space-y-3 animate-in fade-in">
                <div className="text-xs font-bold text-emerald-950 flex items-center gap-1.5">
                  <UserPlus className="w-4 h-4 text-emerald-600" />
                  <span>Cadastrar Novo Acesso da Qualidade</span>
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-zinc-700 mb-1">Nome Completo *</label>
                  <input
                    type="text"
                    required
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                    placeholder="Ex: Camila Louise"
                    className="w-full px-3 py-2 rounded-xl border border-zinc-300 text-xs bg-white text-zinc-900 focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <div>
                    <label className="block text-[11px] font-semibold text-zinc-700 mb-1">E-mail *</label>
                    <input
                      type="email"
                      required
                      value={newEmail}
                      onChange={(e) => setNewEmail(e.target.value)}
                      placeholder="email@potencialagro.com.br"
                      className="w-full px-3 py-2 rounded-xl border border-zinc-300 text-xs bg-white text-zinc-900 focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-zinc-700 mb-1">Cargo Autorizado *</label>
                    <select
                      value={newRole}
                      onChange={(e) => setNewRole(e.target.value as UserRole)}
                      className="w-full px-3 py-2 rounded-xl border border-zinc-300 text-xs bg-white text-zinc-900 font-semibold focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
                    >
                      <option value="Analista">Analista</option>
                      <option value="Especialista">Especialista</option>
                      <option value="Gerente">Gerente</option>
                      <option value="Diretor">Diretor</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-zinc-700 mb-1">Departamento / Área</label>
                  <input
                    type="text"
                    value={newDepartment}
                    onChange={(e) => setNewDepartment(e.target.value)}
                    placeholder="Qualidade e Segurança Alimentar"
                    className="w-full px-3 py-2 rounded-xl border border-zinc-300 text-xs bg-white text-zinc-900 focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
                  />
                </div>

                <div className="flex justify-end gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => setShowAddUser(false)}
                    className="px-3 py-1.5 rounded-xl border border-zinc-300 text-xs font-semibold text-zinc-700 hover:bg-zinc-100 cursor-pointer"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-xs cursor-pointer"
                  >
                    Salvar e Autorizar
                  </button>
                </div>
              </form>
            )}

            <div className="space-y-2">
              {adminUsers.map((user) => {
                const badgeStyle = getRoleBadgeStyle(user.role);

                return (
                  <div
                    key={user.email}
                    onClick={() => handleSelectAuthorizedUser(user)}
                    className="w-full flex items-center justify-between p-3.5 rounded-2xl border border-zinc-200 hover:border-emerald-500 hover:bg-emerald-50/40 transition-all text-left group cursor-pointer"
                  >
                    <div className="flex items-center gap-3 min-w-0 pr-2">
                      <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-800 border border-emerald-200 flex items-center justify-center font-bold text-xs shrink-0 group-hover:scale-105 transition-transform">
                        {user.name.split(' ').map((n) => n[0]).slice(0, 2).join('')}
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-xs font-bold text-zinc-900 group-hover:text-emerald-950 truncate">
                            {user.name}
                          </span>
                          <span className={`text-[10px] font-bold px-2 py-0.5 rounded-md border ${badgeStyle}`}>
                            {user.role}
                          </span>
                        </div>
                        <span className="text-[11px] text-zinc-500 block leading-tight mt-0.5 truncate">
                          {user.email}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        title="Remover acesso"
                        onClick={(e) => handleRemoveUser(e, user.email)}
                        className="p-1.5 text-zinc-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                      <ArrowRight className="w-4 h-4 text-zinc-400 group-hover:text-emerald-600 transition-transform group-hover:translate-x-1" />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="relative flex py-1 items-center">
            <div className="grow border-t border-zinc-200"></div>
            <span className="shrink mx-3 text-zinc-400 text-xs font-medium">ou digite seu e-mail</span>
            <div className="grow border-t border-zinc-200"></div>
          </div>

          {/* Manual Login Form */}
          <form onSubmit={handleCustomLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-zinc-700 mb-1">
                E-mail da Pessoa Autorizada
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="ex: camilalouise781@gmail.com"
                className="w-full px-3.5 py-2.5 rounded-xl border border-zinc-300 text-xs text-zinc-900 focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
              />
            </div>

            <button
              type="submit"
              className="w-full py-3 rounded-2xl bg-zinc-900 hover:bg-zinc-800 text-white font-bold text-xs shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              <Lock className="w-4 h-4 text-emerald-400" />
              <span>Entrar no Painel de Qualidade e Segurança Alimentar</span>
            </button>
          </form>

        </div>
      </div>
    </div>
  );
};
