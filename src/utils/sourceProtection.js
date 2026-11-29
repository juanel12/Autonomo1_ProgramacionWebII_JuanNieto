/**
 * Módulo de Validación y Bloqueo al Código Fuente del Sistema
 * ----------------------------------------------------------
 * Implementa capas defensivas en el cliente para impedir la inspección casual
 * del código fuente y registrar cada intento bloqueado:
 * 1. Bloqueo de menú contextual (clic derecho).
 * 2. Bloqueo de atajos de teclado: F12, Ctrl+U (ver código fuente), Ctrl+S (guardar),
 *    Ctrl+Shift+I / J / C (DevTools / Consola / Selector) y equivalentes en macOS.
 * 3. Bloqueo de selección/copiado en zonas protegidas y prevención de arrastrar elementos.
 * 4. Detección heurística de apertura de DevTools por diferencia de dimensiones de ventana.
 */

/**
 * Registra los listeners de protección sobre `document` y `window`.
 * @param {boolean} enabled - Indica si la protección está activa.
 * @param {(eventInfo: { type: string, detail: string, timestamp: string }) => void} onBlockedAttempt
 * @returns {() => void} Función de limpieza para remover los listeners.
 */
export function attachSourceProtection(enabled, onBlockedAttempt) {
  if (!enabled) {
    return () => {};
  }

  const notify = (type, detail) => {
    const timestamp = new Date().toLocaleTimeString('es-EC', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });
    if (typeof onBlockedAttempt === 'function') {
      onBlockedAttempt({ type, detail, timestamp });
    }
  };

  // 1. Bloqueo de clic derecho (menú contextual: "Inspeccionar", "Ver código fuente")
  const handleContextMenu = (event) => {
    event.preventDefault();
    notify('Clic Derecho', 'Menú contextual bloqueado para proteger el código fuente.');
  };

  // 2. Bloqueo de atajos de teclado de inspección y guardado
  const handleKeyDown = (event) => {
    const key = event.key.toUpperCase();
    const ctrlOrCmd = event.ctrlKey || event.metaKey;

    // F12 -> DevTools
    if (event.key === 'F12') {
      event.preventDefault();
      notify('Tecla F12', 'Acceso a Herramientas de Desarrollador bloqueado.');
      return;
    }

    // Ctrl+U / Cmd+U -> Ver código fuente de la página
    if (ctrlOrCmd && !event.shiftKey && key === 'U') {
      event.preventDefault();
      notify('Atajo Ctrl+U', 'Visualización del código fuente HTML bloqueada.');
      return;
    }

    // Ctrl+S / Cmd+S -> Guardar página completa
    if (ctrlOrCmd && !event.shiftKey && key === 'S') {
      event.preventDefault();
      notify('Atajo Ctrl+S', 'Descarga/guardado del sistema bloqueado.');
      return;
    }

    // Ctrl+Shift+I / J / C -> Inspección, Consola o Selector de elementos
    if (ctrlOrCmd && event.shiftKey && ['I', 'J', 'C'].includes(key)) {
      event.preventDefault();
      notify(`Atajo Ctrl+Shift+${key}`, 'Inspección de código y consola bloqueada.');
      return;
    }

    // macOS: Cmd+Option+I / J / U
    if (event.metaKey && event.altKey && ['I', 'J', 'U'].includes(key)) {
      event.preventDefault();
      notify(`Atajo Cmd+Opt+${key}`, 'Inspección en macOS bloqueada.');
    }
  };

  // 3. Bloqueo de arrastrar elementos/imágenes
  const handleDragStart = (event) => {
    event.preventDefault();
  };

  // 4. Detección heurística de DevTools acopladas en la ventana
  let devToolsWarningSent = false;
  const checkDevToolsSize = () => {
    const widthThreshold = window.outerWidth - window.innerWidth > 170;
    const heightThreshold = window.outerHeight - window.innerHeight > 170;
    if ((widthThreshold || heightThreshold) && !devToolsWarningSent) {
      devToolsWarningSent = true;
      notify(
        'Inspección Detectada',
        'Se detectó un cambio de viewport compatible con DevTools abiertas.'
      );
    } else if (!widthThreshold && !heightThreshold) {
      devToolsWarningSent = false;
    }
  };

  document.addEventListener('contextmenu', handleContextMenu);
  document.addEventListener('keydown', handleKeyDown);
  document.addEventListener('dragstart', handleDragStart);
  const intervalId = window.setInterval(checkDevToolsSize, 1500);

  return () => {
    document.removeEventListener('contextmenu', handleContextMenu);
    document.removeEventListener('keydown', handleKeyDown);
    document.removeEventListener('dragstart', handleDragStart);
    window.clearInterval(intervalId);
  };
}
