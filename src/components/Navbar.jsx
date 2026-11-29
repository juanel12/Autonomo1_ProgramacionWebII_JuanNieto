import { Gamepad2, ShieldCheck, ShieldOff, LogOut, Lock, KeyRound, Activity } from 'lucide-react';

/**
 * Barra de navegación superior de GameVault.
 * Muestra las pestañas del sistema, el estado de bloqueo al código fuente
 * y el usuario autenticado.
 */
export default function Navbar({
  activeTab,
  onChangeTab,
  protectionEnabled,
  onToggleProtection,
  blockedCount,
  currentUser,
  onLogout,
}) {
  return (
    <header className="navbar">
      <div className="navbar-brand">
        <div className="brand-icon">
          <Gamepad2 size={22} />
        </div>
        <div>
          <h1>GameVault</h1>
          <span>Bóveda de Videojuegos &amp; Seguridad</span>
        </div>
      </div>

      <nav className="navbar-tabs" aria-label="Navegación principal">
        <button
          type="button"
          className={`nav-tab ${activeTab === 'catalog' ? 'active' : ''}`}
          onClick={() => onChangeTab('catalog')}
        >
          <Gamepad2 size={16} />
          Catálogo
        </button>

        <button
          type="button"
          className={`nav-tab ${activeTab === 'crypto' ? 'active' : ''}`}
          onClick={() => onChangeTab('crypto')}
        >
          <KeyRound size={16} />
          Encriptación AES / SHA
        </button>

        <button
          type="button"
          className={`nav-tab ${activeTab === 'security' ? 'active' : ''}`}
          onClick={() => onChangeTab('security')}
        >
          <Activity size={16} />
          Bloqueo Código ({blockedCount})
        </button>

        <button
          type="button"
          className={`nav-tab ${activeTab === 'auth' ? 'active' : ''}`}
          onClick={() => onChangeTab('auth')}
        >
          <Lock size={16} />
          {currentUser ? `Cuenta: ${currentUser.username}` : 'Acceso / Registro'}
        </button>
      </nav>

      <div className="navbar-actions">
        <button
          type="button"
          className={`protection-pill ${protectionEnabled ? 'on' : 'off'}`}
          onClick={onToggleProtection}
          title="Activar o desactivar el bloqueo al código fuente"
        >
          {protectionEnabled ? <ShieldCheck size={16} /> : <ShieldOff size={16} />}
          <span>{protectionEnabled ? 'Código Protegido' : 'Protección Off'}</span>
        </button>

        {currentUser && (
          <button
            type="button"
            className="btn-ghost"
            onClick={onLogout}
            title="Cerrar sesión"
          >
            <LogOut size={16} />
            Salir
          </button>
        )}
      </div>
    </header>
  );
}
