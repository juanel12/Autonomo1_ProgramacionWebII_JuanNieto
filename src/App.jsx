import { useEffect, useState } from 'react';
import { ShieldAlert } from 'lucide-react';
import Navbar from './components/Navbar';
import GameCatalog from './components/GameCatalog';
import EncryptionLab from './components/EncryptionLab';
import SecurityMonitor from './components/SecurityMonitor';
import AuthPanel from './components/AuthPanel';
import { INITIAL_GAMES } from './data/initialGames';
import { attachSourceProtection } from './utils/sourceProtection';

const GAMES_STORAGE_KEY = 'gamevault_games_v1';

/**
 * Componente principal de GameVault.
 * Integra el catálogo de videojuegos, el módulo de encriptación (AES-256 / SHA-256),
 * la autenticación con validaciones y el bloqueo al código fuente del sistema.
 */
export default function App() {
  const [activeTab, setActiveTab] = useState('catalog');
  const [protectionEnabled, setProtectionEnabled] = useState(true);
  const [blockedLogs, setBlockedLogs] = useState([]);
  const [toastAlert, setToastAlert] = useState(null);
  const [currentUser, setCurrentUser] = useState(null);

  const [games, setGames] = useState(() => {
    try {
      const saved = localStorage.getItem(GAMES_STORAGE_KEY);
      return saved ? JSON.parse(saved) : INITIAL_GAMES;
    } catch {
      return INITIAL_GAMES;
    }
  });

  // Guardar cambios del catálogo en localStorage
  useEffect(() => {
    localStorage.setItem(GAMES_STORAGE_KEY, JSON.stringify(games));
  }, [games]);

  // Activar/desactivar la validación de bloqueo al código fuente
  useEffect(() => {
    const cleanup = attachSourceProtection(protectionEnabled, (eventInfo) => {
      const logEntry = { id: `${Date.now()}-${Math.random()}`, ...eventInfo };
      setBlockedLogs((prev) => [logEntry, ...prev].slice(0, 30));
      setToastAlert(logEntry);
    });

    return cleanup;
  }, [protectionEnabled]);

  // Ocultar automáticamente la notificación flotante tras 3.5 segundos
  useEffect(() => {
    if (!toastAlert) return undefined;
    const timer = window.setTimeout(() => setToastAlert(null), 3500);
    return () => window.clearTimeout(timer);
  }, [toastAlert]);

  const handleAddGame = (newGame) => {
    setGames((prev) => [newGame, ...prev]);
  };

  const handleUpdateGame = (gameId, patch) => {
    setGames((prev) =>
      prev.map((game) => (game.id === gameId ? { ...game, ...patch } : game))
    );
  };

  return (
    <div className={`app-shell ${protectionEnabled ? 'protected-surface' : ''}`}>
      <Navbar
        activeTab={activeTab}
        onChangeTab={setActiveTab}
        protectionEnabled={protectionEnabled}
        onToggleProtection={() => setProtectionEnabled((prev) => !prev)}
        blockedCount={blockedLogs.length}
        currentUser={currentUser}
        onLogout={() => setCurrentUser(null)}
      />

      <main className="main-content">
        {activeTab === 'catalog' && (
          <GameCatalog
            games={games}
            onAddGame={handleAddGame}
            onUpdateGame={handleUpdateGame}
          />
        )}

        {activeTab === 'crypto' && <EncryptionLab />}

        {activeTab === 'security' && (
          <SecurityMonitor
            protectionEnabled={protectionEnabled}
            onToggleProtection={() => setProtectionEnabled((prev) => !prev)}
            blockedLogs={blockedLogs}
            onClearLogs={() => setBlockedLogs([])}
          />
        )}

        {activeTab === 'auth' && (
          <AuthPanel
            currentUser={currentUser}
            onAuthSuccess={(user) => setCurrentUser(user)}
          />
        )}
      </main>

      {toastAlert && (
        <div className="toast-alert" role="status" aria-live="polite">
          <ShieldAlert size={18} />
          <div>
            <strong>Bloqueo Activo: {toastAlert.type}</strong>
            <p>{toastAlert.detail}</p>
          </div>
        </div>
      )}
    </div>
  );
}
