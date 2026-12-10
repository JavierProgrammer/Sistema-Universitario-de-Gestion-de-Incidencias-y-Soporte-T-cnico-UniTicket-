'use client';

import React, { useEffect, useState } from 'react';
import { User, Role } from '@/lib/types';
import {
  HOSPITAL_AREAS,
  IT_ADMIN_AREA,
  IT_SUPPORT_AREA,
  OTHER_AREA_VALUE,
} from '@/lib/hospitalAreas';
import {
  Shield,
  Wrench,
  User as UserIcon,
  Mail,
  Building,
  CheckCircle2,
  UserPlus,
  X,
  AlertCircle,
  Lock,
  ShieldCheck,
  MapPin,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';

export default function UsersDirectoryPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const { currentUser } = useAuth();

  // Estados de administración (solo ADMIN)
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newName, setNewName] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newPassword, setNewPassword] = useState('123');
  const [newRole, setNewRole] = useState<Role>('TECNICO');
  const [selectedArea, setSelectedArea] = useState<string>(IT_SUPPORT_AREA);
  const [customArea, setCustomArea] = useState('');
  const [creating, setCreating] = useState(false);
  const [modalError, setModalError] = useState('');

  // Feedback de cambios de rol
  const [updatingUserId, setUpdatingUserId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const isClinicalUser = currentUser?.role === 'USUARIO';
  const isAdmin = currentUser?.role === 'ADMIN';

  const loadUsers = async () => {
    try {
      const res = await fetch('/api/users');
      if (res.ok) {
        const data = await res.json();
        setUsers(data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUsers();
  }, []);

  const showToast = (type: 'success' | 'error', text: string) => {
    setFeedback({ type, text });
    setTimeout(() => setFeedback(null), 4000);
  };

  const handleRoleOptionChange = (role: Role) => {
    setNewRole(role);
    setCustomArea('');
    if (role === 'USUARIO') {
      setSelectedArea(HOSPITAL_AREAS[0]);
    } else if (role === 'ADMIN') {
      setSelectedArea(IT_ADMIN_AREA);
    } else {
      setSelectedArea(IT_SUPPORT_AREA);
    }
  };

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    setModalError('');

    const finalDepartment =
      selectedArea === OTHER_AREA_VALUE ? customArea.trim() : selectedArea;

    if (!newName.trim() || !newEmail.trim() || !newPassword.trim()) {
      setModalError('Por favor completa nombre, correo y contraseña inicial.');
      return;
    }

    if (!finalDepartment) {
      setModalError('Por favor especifica el área o departamento.');
      return;
    }

    setCreating(true);
    try {
      const res = await fetch('/api/users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: newName.trim(),
          email: newEmail.trim().toLowerCase(),
          password: newPassword,
          role: newRole,
          department: finalDepartment,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setModalError(data.error || 'No se pudo crear el usuario.');
        return;
      }

      setShowCreateModal(false);
      setNewName('');
      setNewEmail('');
      setNewPassword('123');
      handleRoleOptionChange('TECNICO');
      await loadUsers();
      showToast('success', `Cuenta autorizada y creada para ${data.name} (${data.role}).`);
    } catch (err) {
      console.error(err);
      setModalError('Error de conexión al crear la cuenta.');
    } finally {
      setCreating(false);
    }
  };

  const handleChangeUserRole = async (targetUser: User, nextRole: Role) => {
    if (targetUser.role === nextRole) return;
    setUpdatingUserId(targetUser.id);
    try {
      const res = await fetch(`/api/users/${targetUser.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ role: nextRole }),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast('error', data.error || 'No se pudo actualizar el rol.');
        return;
      }
      await loadUsers();
      showToast('success', `Rol de ${targetUser.name} actualizado a ${nextRole}.`);
    } catch (err) {
      console.error(err);
      showToast('error', 'Error de conexión al cambiar el rol.');
    } finally {
      setUpdatingUserId(null);
    }
  };

  const technicians = users.filter((u) => u.role === 'TECNICO');
  const administrators = users.filter((u) => u.role === 'ADMIN');
  const regularUsers = users.filter((u) => u.role === 'USUARIO');

  const renderRoleSelector = (u: User) => {
    if (!isAdmin || currentUser?.id === u.id) return null;
    return (
      <div className="pt-3 mt-3 border-t border-slate-100 flex items-center justify-between gap-2">
        <span className="text-[10px] font-semibold text-slate-500 uppercase tracking-wide">
          Autorizar rol:
        </span>
        <select
          value={u.role}
          disabled={updatingUserId === u.id}
          onChange={(e) => handleChangeUserRole(u, e.target.value as Role)}
          className="text-[11px] font-semibold bg-slate-50 border border-slate-300 rounded-md px-2 py-1 text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer disabled:opacity-50"
        >
          <option value="USUARIO">Personal Hospitalario</option>
          <option value="TECNICO">Técnico TI</option>
          <option value="ADMIN">Administrador TI</option>
        </select>
      </div>
    );
  };

  return (
    <div className="space-y-8">
      {/* Encabezado y botón de alta administrativa */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 tracking-tight">
            {isClinicalUser
              ? 'Canales de Atención y Mesa de Ayuda TI'
              : 'Directorio de Personal Hospitalario y Técnicos TI'}
          </h2>
          <p className="text-sm text-slate-500">
            {isClinicalUser
              ? 'Contactos oficiales del equipo técnico TI de guardia y datos de tu cuenta hospitalaria'
              : isAdmin
              ? 'Administra el personal del hospital y autoriza cuentas de Técnicos TI y Administradores'
              : 'Personal registrado en tiempo real para la asignación y gestión de soporte técnico hospitalario'}
          </p>
        </div>

        {isAdmin && (
          <button
            type="button"
            onClick={() => {
              setModalError('');
              setShowCreateModal(true);
            }}
            className="inline-flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold px-4 py-2.5 rounded-xl shadow-sm transition cursor-pointer shrink-0"
          >
            <UserPlus className="w-4 h-4" />
            <span>+ Autorizar / Crear Usuario</span>
          </button>
        )}
      </div>

      {/* Aviso de control de seguridad para ADMIN */}
      {isAdmin && (
        <div className="bg-purple-50/70 border border-purple-200 rounded-xl p-4 flex items-start gap-3 text-xs text-purple-900">
          <ShieldCheck className="w-5 h-5 text-purple-600 shrink-0 mt-0.5" />
          <div>
            <p className="font-bold text-purple-950">Control de Autorización de Roles Activo</p>
            <p className="text-[11px] text-purple-800 mt-0.5 leading-relaxed">
              El registro público únicamente permite crear cuentas de <strong>Personal del Hospital</strong>. Solo tu perfil de <strong>Administrador TI</strong> puede crear nuevas cuentas de <strong>Técnico TI</strong> / <strong>Administrador</strong> o cambiar el rol de usuarios existentes desde las tarjetas de abajo.
            </p>
          </div>
        </div>
      )}

      {/* Toast de feedback */}
      {feedback && (
        <div
          className={`p-3.5 rounded-xl border text-xs font-semibold flex items-center gap-2 ${
            feedback.type === 'success'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
              : 'bg-rose-50 border-rose-200 text-rose-800'
          }`}
        >
          {feedback.type === 'success' ? (
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          ) : (
            <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
          )}
          <span>{feedback.text}</span>
        </div>
      )}

      {/* Si es personal clínico/hospitalario: Mostrar tarjeta de "Tu Perfil" en primer lugar */}
      {isClinicalUser && currentUser && (
        <div className="bg-gradient-to-r from-slate-900 to-indigo-950 text-white rounded-2xl p-6 border border-slate-800 shadow-md">
          <div className="flex items-center justify-between mb-3">
            <span className="text-[10px] font-bold uppercase tracking-wider bg-emerald-500/20 text-emerald-300 px-2.5 py-1 rounded-full border border-emerald-500/30">
              Tu Perfil Hospitalario Activo
            </span>
            <span className="text-xs text-slate-400">Rol: Personal del Hospital</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs pt-1">
            <div>
              <p className="text-slate-400 text-[11px]">Nombre Registrado</p>
              <p className="text-sm font-bold text-white mt-0.5">{currentUser.name}</p>
            </div>
            <div>
              <p className="text-slate-400 text-[11px]">Correo Institucional</p>
              <p className="text-sm font-semibold text-slate-200 mt-0.5">{currentUser.email}</p>
            </div>
            <div>
              <p className="text-slate-400 text-[11px]">Servicio / Área Hospitalaria</p>
              <p className="text-sm font-semibold text-slate-200 mt-0.5">
                {currentUser.department || 'Servicio Clínico'}
              </p>
            </div>
          </div>
        </div>
      )}

      {loading ? (
        <div className="flex items-center justify-center py-12">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
        </div>
      ) : (
        <>
          {/* Sección 1: Administradores y Supervisores (Sótano 3) */}
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-xs font-bold text-purple-800 uppercase tracking-wider flex items-center gap-1.5">
                <Shield className="w-4 h-4 text-purple-600" />
                <span>Jefatura y Administración TI ({administrators.length})</span>
              </h3>
              <span className="inline-flex items-center gap-1 text-[11px] font-bold bg-purple-100 text-purple-800 px-2.5 py-0.5 rounded-full border border-purple-200">
                <MapPin className="w-3 h-3" /> Ubicación: Sótano 3
              </span>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {administrators.map((u) => (
                <div
                  key={u.id}
                  className={`bg-white p-5 rounded-xl border shadow-sm flex flex-col justify-between ${
                    currentUser?.id === u.id
                      ? 'border-purple-500 ring-2 ring-purple-500/20'
                      : 'border-purple-200/80'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="space-y-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <p className="font-bold text-slate-900 text-sm truncate">{u.name}</p>
                        {currentUser?.id === u.id && (
                          <span className="inline-flex items-center gap-1 text-[10px] bg-purple-100 text-purple-700 font-bold px-1.5 py-0.5 rounded shrink-0">
                            <CheckCircle2 className="w-2.5 h-2.5" /> Tú
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-slate-500 flex items-center gap-1 truncate">
                        <Mail className="w-3.5 h-3.5 shrink-0" />
                        <span className="truncate">{u.email}</span>
                      </p>
                      <p className="text-xs text-purple-700 flex items-center gap-1 pt-1">
                        <Building className="w-3.5 h-3.5 shrink-0" />
                        <span>{u.department || 'Jefatura de TI'}</span>
                      </p>
                    </div>
                    <span className="text-[10px] bg-purple-50 text-purple-700 font-semibold px-2 py-0.5 rounded border border-purple-200 shrink-0">
                      Admin TI
                    </span>
                  </div>
                  {renderRoleSelector(u)}
                </div>
              ))}
            </div>
          </div>

          {/* Sección 2: Equipo de Técnicos de Soporte (Sótano 1 - Espacio Compartido) */}
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-xs font-bold text-blue-800 uppercase tracking-wider flex items-center gap-1.5">
                <Wrench className="w-4 h-4 text-blue-600" />
                <span>Equipo de Soporte Técnico TI ({technicians.length})</span>
              </h3>
              <span className="inline-flex items-center gap-1 text-[11px] font-bold bg-blue-100 text-blue-800 px-2.5 py-0.5 rounded-full border border-blue-200">
                <MapPin className="w-3 h-3" /> Ubicación compartida: Sótano 1
              </span>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {technicians.map((u) => (
                <div
                  key={u.id}
                  className={`bg-white p-5 rounded-xl border shadow-sm flex flex-col justify-between ${
                    currentUser?.id === u.id
                      ? 'border-blue-500 ring-2 ring-blue-500/20'
                      : 'border-blue-200/80'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="space-y-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <p className="font-bold text-slate-900 text-sm truncate">{u.name}</p>
                        {currentUser?.id === u.id && (
                          <span className="inline-flex items-center gap-1 text-[10px] bg-blue-100 text-blue-700 font-bold px-1.5 py-0.5 rounded shrink-0">
                            <CheckCircle2 className="w-2.5 h-2.5" /> Tú
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-slate-500 flex items-center gap-1 truncate">
                        <Mail className="w-3.5 h-3.5 shrink-0" />
                        <span className="truncate">{u.email}</span>
                      </p>
                      <p className="text-xs text-blue-700 flex items-center gap-1 pt-1">
                        <Building className="w-3.5 h-3.5 shrink-0" />
                        <span>{u.department || 'Soporte Técnico TI'}</span>
                      </p>
                    </div>
                    <span className="text-[10px] bg-blue-50 text-blue-700 font-semibold px-2 py-0.5 rounded border border-blue-200 shrink-0">
                      Técnico TI
                    </span>
                  </div>
                  {renderRoleSelector(u)}
                </div>
              ))}
            </div>
          </div>

          {/* Sección 3: Personal Clínico y Administrativo (SOLO VISIBLE PARA ADMINS Y TÉCNICOS) */}
          {!isClinicalUser && (
            <div className="space-y-3">
              <h3 className="text-xs font-bold text-slate-600 uppercase tracking-wider flex items-center gap-1.5">
                <UserIcon className="w-4 h-4 text-slate-500" />
                <span>
                  Personal del Hospital / Solicitantes ({regularUsers.length})
                </span>
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {regularUsers.map((u) => (
                  <div
                    key={u.id}
                    className={`bg-white p-5 rounded-xl border shadow-sm flex flex-col justify-between ${
                      currentUser?.id === u.id
                        ? 'border-emerald-500 ring-2 ring-emerald-500/20'
                        : 'border-slate-200'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="space-y-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <p className="font-bold text-slate-900 text-sm truncate">{u.name}</p>
                          {currentUser?.id === u.id && (
                            <span className="inline-flex items-center gap-1 text-[10px] bg-emerald-100 text-emerald-700 font-bold px-1.5 py-0.5 rounded shrink-0">
                              <CheckCircle2 className="w-2.5 h-2.5" /> Tú
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-slate-500 flex items-center gap-1 truncate">
                          <Mail className="w-3.5 h-3.5 shrink-0" />
                          <span className="truncate">{u.email}</span>
                        </p>
                        <p className="text-xs text-slate-600 flex items-center gap-1 pt-1">
                          <Building className="w-3.5 h-3.5 shrink-0" />
                          <span>{u.department || 'Servicio Clínico'}</span>
                        </p>
                      </div>
                      <span className="text-[10px] bg-slate-100 text-slate-700 font-semibold px-2 py-0.5 rounded border border-slate-200 shrink-0">
                        Solicitante
                      </span>
                    </div>
                    {renderRoleSelector(u)}
                  </div>
                ))}
              </div>
            </div>
          )}
        </>
      )}

      {/* Modal de creacion de cuentas disponible solo para el administrador */}
      {isAdmin && showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full overflow-hidden border border-slate-200">
            <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between bg-slate-50">
              <div className="flex items-center gap-2">
                <UserPlus className="w-5 h-5 text-blue-600" />
                <div>
                  <h3 className="text-sm font-bold text-slate-900">
                    Crear y Autorizar Nueva Cuenta
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    Alta controlada por Jefatura de TI Hospitalaria
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowCreateModal(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-200 transition cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateUser} className="p-6 space-y-4">
              {modalError && (
                <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{modalError}</span>
                </div>
              )}

              {/* Selector de Rol Autorizado */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Rol a Autorizar <span className="text-rose-500">*</span>
                </label>
                <div className="grid grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={() => handleRoleOptionChange('TECNICO')}
                    className={`p-2.5 rounded-xl border text-left transition cursor-pointer ${
                      newRole === 'TECNICO'
                        ? 'border-blue-500 bg-blue-50 text-blue-900 ring-2 ring-blue-500/20'
                        : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    <Wrench className="w-4 h-4 text-blue-600 mb-1" />
                    <p className="text-[11px] font-bold">Técnico TI</p>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleRoleOptionChange('ADMIN')}
                    className={`p-2.5 rounded-xl border text-left transition cursor-pointer ${
                      newRole === 'ADMIN'
                        ? 'border-purple-500 bg-purple-50 text-purple-900 ring-2 ring-purple-500/20'
                        : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    <Shield className="w-4 h-4 text-purple-600 mb-1" />
                    <p className="text-[11px] font-bold">Admin TI</p>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleRoleOptionChange('USUARIO')}
                    className={`p-2.5 rounded-xl border text-left transition cursor-pointer ${
                      newRole === 'USUARIO'
                        ? 'border-emerald-500 bg-emerald-50 text-emerald-900 ring-2 ring-emerald-500/20'
                        : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    <UserIcon className="w-4 h-4 text-emerald-600 mb-1" />
                    <p className="text-[11px] font-bold">Personal</p>
                  </button>
                </div>
              </div>

              {/* Nombre */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Nombre Completo <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder={
                    newRole === 'USUARIO'
                      ? 'Ej: Dra. Elena Rivas (Pediatría)'
                      : 'Ej: Luis Ramírez (Técnico TI)'
                  }
                  className="w-full px-3.5 py-2 text-xs bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white"
                />
              </div>

              {/* Correo */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Correo Institucional <span className="text-rose-500">*</span>
                </label>
                <input
                  type="email"
                  required
                  value={newEmail}
                  onChange={(e) => setNewEmail(e.target.value)}
                  placeholder="usuario@hospital.org"
                  className="w-full px-3.5 py-2 text-xs bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white"
                />
              </div>

              {/* Área / Ubicación asignada */}
              <div className="space-y-2">
                <label className="block text-xs font-semibold text-slate-700">
                  {newRole === 'USUARIO'
                    ? 'Servicio / Área del Hospital'
                    : 'Ubicación Oficial del Departamento de TI'}{' '}
                  <span className="text-rose-500">*</span>
                </label>

                {newRole === 'USUARIO' ? (
                  <>
                    <select
                      value={selectedArea}
                      onChange={(e) => setSelectedArea(e.target.value)}
                      className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white cursor-pointer"
                    >
                      {HOSPITAL_AREAS.map((area) => (
                        <option key={area} value={area}>
                          {area}
                        </option>
                      ))}
                      <option value={OTHER_AREA_VALUE}>Otra área del hospital...</option>
                    </select>
                    {selectedArea === OTHER_AREA_VALUE && (
                      <input
                        type="text"
                        required
                        value={customArea}
                        onChange={(e) => setCustomArea(e.target.value)}
                        placeholder="Especifica el área o servicio del hospital"
                        className="w-full px-3 py-2 text-xs bg-white border border-blue-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    )}
                  </>
                ) : (
                  <div
                    className={`p-3 rounded-lg border text-xs flex items-center gap-2 font-semibold ${
                      newRole === 'ADMIN'
                        ? 'bg-purple-50 border-purple-200 text-purple-900'
                        : 'bg-blue-50 border-blue-200 text-blue-900'
                    }`}
                  >
                    <MapPin className="w-4 h-4 shrink-0" />
                    <span>{newRole === 'ADMIN' ? IT_ADMIN_AREA : IT_SUPPORT_AREA}</span>
                  </div>
                )}
              </div>

              {/* Contraseña inicial */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Contraseña Inicial <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <Lock className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
                  <input
                    type="text"
                    required
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Clave temporal de acceso"
                    className="w-full pl-9 pr-3 py-2 text-xs bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white"
                  />
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 hover:text-slate-800 cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={creating}
                  className="inline-flex items-center gap-1.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold px-4 py-2 rounded-lg shadow-sm transition disabled:opacity-50 cursor-pointer"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>{creating ? 'Creando...' : 'Autorizar y Crear'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
