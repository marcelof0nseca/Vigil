import { useEffect, useState } from 'react';

const ROLE_STORAGE_KEY = 'vigil-role';

export const ROLE_OPTIONS = [
  { id: 'porteiro', label: 'Porteiro', operador: 'Base Portaria', homePath: '/porteiro' },
  { id: 'agente', label: 'Agente', operador: 'Equipe Tatica', homePath: '/mapa' },
  { id: 'supervisor', label: 'Supervisor', operador: 'Centro de Comando', homePath: '/supervisor' },
];

export function useRoleMode() {
  const [role, setRole] = useState(() => {
    const storedRole = window.localStorage.getItem(ROLE_STORAGE_KEY);
    return ROLE_OPTIONS.some((option) => option.id === storedRole) ? storedRole : 'porteiro';
  });

  useEffect(() => {
    window.localStorage.setItem(ROLE_STORAGE_KEY, role);
  }, [role]);

  const roleConfig = ROLE_OPTIONS.find((option) => option.id === role) || ROLE_OPTIONS[0];

  return {
    role,
    setRole,
    roleConfig,
  };
}
