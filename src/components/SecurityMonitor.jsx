import { ShieldAlert, ShieldCheck, Trash2 } from 'lucide-react';

/**
 * Monitor en tiempo real de la Validación de Bloqueo al Código Fuente.
 * Muestra las reglas activas y el historial de intentos bloqueados (clic derecho,
 * F12, Ctrl+U, Ctrl+Shift+I/J/C, Ctrl+S, etc.).
 */
export default function SecurityMonitor({
  protectionEnabled,
  onToggleProtection,
  blockedLogs,
  onClearLogs,
}) {
  return (
    <section className="panel-grid">
      <div className="card">
        <div className="card-header">
          <h2>
            {protectionEnabled ? <ShieldCheck size={20} /> : <ShieldAlert size={20} />}
            Validación de Bloqueo al Código Fuente
          </h2>
          <button
            type="button"
            className={`protection-pill ${protectionEnabled ? 'on' : 'off'}`}
            onClick={onToggleProtection}
          >
            {protectionEnabled ? 'Protección ACTIVA' : 'Protección INACTIVA'}
          </button>
        </div>

        <p className="muted">
          Prueba presionar <strong>Clic Derecho</strong>, <strong>F12</strong>,{' '}
          <strong>Ctrl + U</strong>, <strong>Ctrl + S</strong> o{' '}
          <strong>Ctrl + Shift + I</strong> en cualquier parte del sistema para verificar
          el bloqueo en vivo.
        </p>

        <ul className="rules-list">
          <li>
            <strong>Menú contextual (Clic derecho):</strong>{' '}
            {protectionEnabled ? 'Bloqueado' : 'Permitido'}
          </li>
          <li>
            <strong>Tecla F12 y DevTools (Ctrl+Shift+I/J/C):</strong>{' '}
            {protectionEnabled ? 'Bloqueado' : 'Permitido'}
          </li>
          <li>
            <strong>Ver código fuente HTML (Ctrl+U):</strong>{' '}
            {protectionEnabled ? 'Bloqueado' : 'Permitido'}
          </li>
          <li>
            <strong>Guardar página (Ctrl+S) y arrastre de elementos:</strong>{' '}
            {protectionEnabled ? 'Bloqueado' : 'Permitido'}
          </li>
          <li>
            <strong>Compilación Vite (vite.config.js):</strong>{' '}
            <code>sourcemap: false</code> configurado para producción.
          </li>
        </ul>
      </div>

      <div className="card">
        <div className="card-header">
          <h3>Registro de Intentos Bloqueados ({blockedLogs.length})</h3>
          {blockedLogs.length > 0 && (
            <button type="button" className="btn-ghost" onClick={onClearLogs}>
              <Trash2 size={15} /> Limpiar
            </button>
          )}
        </div>

        {blockedLogs.length === 0 ? (
          <div className="empty-logs">
            No se han registrado intentos de inspección aún. Intenta hacer clic derecho o
            presionar F12 / Ctrl+U para probar el sistema.
          </div>
        ) : (
          <div className="logs-list">
            {blockedLogs.map((log) => (
              <div key={log.id} className="log-item">
                <div>
                  <strong>{log.type}</strong>
                  <p>{log.detail}</p>
                </div>
                <span className="log-time">{log.timestamp}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
