import { ROLE_OPTIONS } from '../hooks/useRoleMode';

function RoleSwitcher({ role, onChange }) {
  return (
    <div className="role-switcher" aria-label="Troca de perfil operacional">
      {ROLE_OPTIONS.map((option) => (
        <button
          key={option.id}
          type="button"
          className={`role-switcher__button ${role === option.id ? 'is-active' : ''}`}
          onClick={() => onChange(option.id)}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}

export default RoleSwitcher;
