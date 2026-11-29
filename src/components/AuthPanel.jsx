import { useState } from 'react';
import { UserPlus, LogIn, CheckCircle2, AlertCircle, Shield } from 'lucide-react';
import { hashPasswordWithSalt, verifyPassword } from '../utils/cryptoUtils';
import {
  evaluatePasswordStrength,
  validateLoginForm,
  validateRegisterForm,
} from '../utils/validators';

const USERS_STORAGE_KEY = 'gamevault_users_v1';

/**
 * Panel de Autenticación (Registro e Inicio de Sesión).
 * Demuestra:
 * 1. Validación estricta de formularios (usuario, correo, contraseña segura).
 * 2. Encriptación de contraseñas mediante SHA-256 + Salt aleatorio (sin guardar texto plano).
 */
export default function AuthPanel({ currentUser, onAuthSuccess }) {
  const [mode, setMode] = useState('register'); // 'register' | 'login'
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: '',
    confirmPassword: '',
  });
  const [errors, setErrors] = useState({});
  const [statusMessage, setStatusMessage] = useState(null);
  const [lastHashPreview, setLastHashPreview] = useState('');

  const strength = evaluatePasswordStrength(formData.password);

  const loadUsers = () => {
    try {
      const raw = localStorage.getItem(USERS_STORAGE_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  };

  const handleChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: '' }));
    }
    setStatusMessage(null);
  };

  const handleRegister = async (event) => {
    event.preventDefault();
    const validation = validateRegisterForm(formData);
    if (!validation.isValid) {
      setErrors(validation.errors);
      return;
    }

    const users = loadUsers();
    const emailNormalized = formData.email.trim().toLowerCase();
    if (users.some((u) => u.email === emailNormalized)) {
      setErrors({ email: 'Este correo ya se encuentra registrado.' });
      return;
    }

    // Encriptar contraseña con Salt + SHA-256 antes de almacenar
    const passwordHash = await hashPasswordWithSalt(formData.password);
    const newUser = {
      id: crypto.randomUUID(),
      username: formData.username.trim(),
      email: emailNormalized,
      passwordHash,
      createdAt: new Date().toISOString(),
    };

    localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify([...users, newUser]));
    setLastHashPreview(passwordHash);
    setStatusMessage({
      type: 'success',
      text: `Usuario "${newUser.username}" registrado con contraseña encriptada (SHA-256 + Salt).`,
    });
    onAuthSuccess({ username: newUser.username, email: newUser.email, passwordHash });
    setFormData({ username: '', email: '', password: '', confirmPassword: '' });
  };

  const handleLogin = async (event) => {
    event.preventDefault();
    const validation = validateLoginForm(formData);
    if (!validation.isValid) {
      setErrors(validation.errors);
      return;
    }

    const users = loadUsers();
    const emailNormalized = formData.email.trim().toLowerCase();
    const foundUser = users.find((u) => u.email === emailNormalized);

    if (!foundUser) {
      setStatusMessage({
        type: 'error',
        text: 'No existe una cuenta registrada con ese correo.',
      });
      return;
    }

    const isMatch = await verifyPassword(formData.password, foundUser.passwordHash);
    if (!isMatch) {
      setStatusMessage({
        type: 'error',
        text: 'Contraseña incorrecta. La verificación del hash falló.',
      });
      return;
    }

    setLastHashPreview(foundUser.passwordHash);
    setStatusMessage({
      type: 'success',
      text: `Bienvenido de nuevo, ${foundUser.username}. Hash verificado correctamente.`,
    });
    onAuthSuccess({
      username: foundUser.username,
      email: foundUser.email,
      passwordHash: foundUser.passwordHash,
    });
  };

  return (
    <section className="panel-grid">
      <div className="card">
        <div className="card-header">
          <h2>
            <Shield size={20} />
            Acceso Seguro de Jugadores
          </h2>
          <div className="segmented">
            <button
              type="button"
              className={mode === 'register' ? 'active' : ''}
              onClick={() => {
                setMode('register');
                setErrors({});
                setStatusMessage(null);
              }}
            >
              <UserPlus size={15} /> Registrarse
            </button>
            <button
              type="button"
              className={mode === 'login' ? 'active' : ''}
              onClick={() => {
                setMode('login');
                setErrors({});
                setStatusMessage(null);
              }}
            >
              <LogIn size={15} /> Iniciar Sesión
            </button>
          </div>
        </div>

        {statusMessage && (
          <div className={`alert ${statusMessage.type}`}>
            {statusMessage.type === 'success' ? (
              <CheckCircle2 size={18} />
            ) : (
              <AlertCircle size={18} />
            )}
            <span>{statusMessage.text}</span>
          </div>
        )}

        <form onSubmit={mode === 'register' ? handleRegister : handleLogin} noValidate>
          {mode === 'register' && (
            <div className="form-group">
              <label htmlFor="auth-username">Nombre de Jugador (Usuario)</label>
              <input
                id="auth-username"
                type="text"
                placeholder="Ej. MasterChief_99"
                value={formData.username}
                onChange={(e) => handleChange('username', e.target.value)}
              />
              {errors.username && <span className="field-error">{errors.username}</span>}
            </div>
          )}

          <div className="form-group">
            <label htmlFor="auth-email">Correo Electrónico</label>
            <input
              id="auth-email"
              type="email"
              placeholder="jugador@correo.com"
              value={formData.email}
              onChange={(e) => handleChange('email', e.target.value)}
            />
            {errors.email && <span className="field-error">{errors.email}</span>}
          </div>

          <div className="form-group">
            <label htmlFor="auth-password">Contraseña</label>
            <input
              id="auth-password"
              type="password"
              placeholder="Mínimo 8 caracteres, mayúscula, número y símbolo"
              value={formData.password}
              onChange={(e) => handleChange('password', e.target.value)}
            />
            {errors.password && <span className="field-error">{errors.password}</span>}

            {mode === 'register' && formData.password && (
              <div className="strength-box">
                <div className="strength-bar-bg">
                  <div
                    className="strength-bar-fill"
                    style={{
                      width: `${(strength.score / 5) * 100}%`,
                      backgroundColor: strength.color,
                    }}
                  />
                </div>
                <small style={{ color: strength.color }}>
                  Fortaleza: {strength.label} ({strength.score}/5)
                </small>
              </div>
            )}
          </div>

          {mode === 'register' && (
            <div className="form-group">
              <label htmlFor="auth-confirm">Confirmar Contraseña</label>
              <input
                id="auth-confirm"
                type="password"
                placeholder="Repite tu contraseña"
                value={formData.confirmPassword}
                onChange={(e) => handleChange('confirmPassword', e.target.value)}
              />
              {errors.confirmPassword && (
                <span className="field-error">{errors.confirmPassword}</span>
              )}
            </div>
          )}

          <button type="submit" className="btn-primary full-width">
            {mode === 'register'
              ? 'Crear Cuenta y Encriptar Contraseña'
              : 'Validar Hash e Iniciar Sesión'}
          </button>
        </form>
      </div>

      <div className="card info-card">
        <h3>Demostración de Seguridad en Autenticación</h3>
        <p>
          Cuando un jugador se registra, su contraseña <strong>nunca</strong> se guarda en
          texto plano. El sistema genera un <code>Salt</code> aleatorio de 16 bytes y calcula
          un hash <code>SHA-256</code>.
        </p>

        <div className="code-box">
          <span className="code-label">Hash almacenado (Salt : SHA-256)</span>
          <code>
            {lastHashPreview ||
              currentUser?.passwordHash ||
              'Registra o inicia sesión para visualizar el hash generado...'}
          </code>
        </div>

        <ul className="check-list">
          <li>Validación de formato de usuario y correo con expresiones regulares.</li>
          <li>Medidor de complejidad de contraseña en tiempo real.</li>
          <li>Verificación por comparación de hash en el inicio de sesión.</li>
        </ul>
      </div>
    </section>
  );
}
