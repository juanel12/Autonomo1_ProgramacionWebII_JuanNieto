/**
 * Módulo de Validaciones del Sistema
 * ----------------------------------
 * Centraliza todas las reglas de validación de formularios:
 * - Registro e inicio de sesión (usuario, correo y fortaleza de contraseña).
 * - Alta de videojuegos en el catálogo (título, año, calificación, plataforma).
 * - Entradas del laboratorio de encriptación AES-GCM y SHA-256.
 */

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const USERNAME_REGEX = /^[a-zA-Z0-9_]{4,20}$/;

/**
 * Evalúa la fortaleza de una contraseña y devuelve sus requisitos cumplidos.
 * @param {string} password
 */
export function evaluatePasswordStrength(password) {
  const checks = {
    minLength: password.length >= 8,
    hasUpper: /[A-Z]/.test(password),
    hasLower: /[a-z]/.test(password),
    hasNumber: /[0-9]/.test(password),
    hasSymbol: /[^A-Za-z0-9]/.test(password),
  };

  const score = Object.values(checks).filter(Boolean).length;
  let label = 'Muy débil';
  let color = '#ef4444';

  if (score === 5) {
    label = 'Muy fuerte';
    color = '#10b981';
  } else if (score === 4) {
    label = 'Fuerte';
    color = '#22d3ee';
  } else if (score === 3) {
    label = 'Media';
    color = '#f59e0b';
  }

  return { checks, score, label, color };
}

/**
 * Valida el formulario de registro de usuario.
 * @param {{ username: string, email: string, password: string, confirmPassword: string }} data
 * @returns {{ isValid: boolean, errors: Record<string, string> }}
 */
export function validateRegisterForm(data) {
  const errors = {};
  const username = (data.username || '').trim();
  const email = (data.email || '').trim();
  const password = data.password || '';
  const confirmPassword = data.confirmPassword || '';

  if (!username) {
    errors.username = 'El nombre de usuario es obligatorio.';
  } else if (!USERNAME_REGEX.test(username)) {
    errors.username =
      'Debe tener entre 4 y 20 caracteres (solo letras, números o guion bajo).';
  }

  if (!email) {
    errors.email = 'El correo electrónico es obligatorio.';
  } else if (!EMAIL_REGEX.test(email)) {
    errors.email = 'Ingresa un correo electrónico válido (ej. jugador@correo.com).';
  }

  const strength = evaluatePasswordStrength(password);
  if (!password) {
    errors.password = 'La contraseña es obligatoria.';
  } else if (!strength.checks.minLength || !strength.checks.hasUpper || !strength.checks.hasNumber || !strength.checks.hasSymbol) {
    errors.password =
      'Debe tener mínimo 8 caracteres, 1 mayúscula, 1 número y 1 símbolo.';
  }

  if (confirmPassword !== password) {
    errors.confirmPassword = 'Las contraseñas no coinciden.';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
}

/**
 * Valida el formulario de inicio de sesión.
 * @param {{ email: string, password: string }} data
 * @returns {{ isValid: boolean, errors: Record<string, string> }}
 */
export function validateLoginForm(data) {
  const errors = {};
  const email = (data.email || '').trim();
  const password = data.password || '';

  if (!email) {
    errors.email = 'Ingresa tu correo electrónico.';
  } else if (!EMAIL_REGEX.test(email)) {
    errors.email = 'Formato de correo inválido.';
  }

  if (!password) {
    errors.password = 'Ingresa tu contraseña.';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
}

/**
 * Valida los datos para registrar un nuevo videojuego en el catálogo.
 * @param {{ title: string, genre: string, platform: string, year: string | number, rating: string | number, cdKey: string }} game
 * @returns {{ isValid: boolean, errors: Record<string, string> }}
 */
export function validateGameForm(game) {
  const errors = {};
  const title = (game.title || '').trim();
  const year = Number(game.year);
  const rating = Number(game.rating);
  const cdKey = (game.cdKey || '').trim();

  if (!title || title.length < 2) {
    errors.title = 'El título debe tener al menos 2 caracteres.';
  } else if (title.length > 60) {
    errors.title = 'El título no puede superar los 60 caracteres.';
  }

  if (!game.genre) {
    errors.genre = 'Selecciona un género.';
  }

  if (!game.platform) {
    errors.platform = 'Selecciona una plataforma.';
  }

  const currentYear = new Date().getFullYear() + 1;
  if (!Number.isInteger(year) || year < 1970 || year > currentYear) {
    errors.year = `Ingresa un año válido entre 1970 y ${currentYear}.`;
  }

  if (Number.isNaN(rating) || rating < 1 || rating > 10) {
    errors.rating = 'La calificación debe estar entre 1.0 y 10.0.';
  }

  if (!cdKey || cdKey.length < 6) {
    errors.cdKey = 'Ingresa una clave/licencia de al menos 6 caracteres para encriptarla.';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
}

/**
 * Valida las entradas del módulo de encriptación/desencriptación AES.
 * @param {string} text
 * @param {string} secretKey
 * @returns {{ isValid: boolean, error: string }}
 */
export function validateCryptoInputs(text, secretKey) {
  if (!text || !text.trim()) {
    return { isValid: false, error: 'El campo de texto o payload no puede estar vacío.' };
  }
  if (!secretKey || secretKey.trim().length < 4) {
    return {
      isValid: false,
      error: 'La llave secreta debe tener al menos 4 caracteres.',
    };
  }
  return { isValid: true, error: '' };
}
