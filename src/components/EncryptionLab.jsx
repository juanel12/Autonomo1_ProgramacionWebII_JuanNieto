import { useState } from 'react';
import { KeyRound, Lock, Unlock, Hash, AlertCircle, CheckCircle2 } from 'lucide-react';
import { encryptAES, decryptAES, sha256Text } from '../utils/cryptoUtils';
import { validateCryptoInputs } from '../utils/validators';

/**
 * Laboratorio de Encriptación en React (Web Crypto API).
 * Permite probar de forma interactiva:
 * 1. Cifrado simétrico AES-256-GCM (reversible con llave secreta).
 * 2. Hash criptográfico SHA-256 (irreversible, usado para integridad y contraseñas).
 */
export default function EncryptionLab() {
  const [plainInput, setPlainInput] = useState('CODIGO-SECRETO-GTA6-2026');
  const [secretKey, setSecretKey] = useState('ClaveMaestra123');
  const [cipherOutput, setCipherOutput] = useState('');
  const [ivPreview, setIvPreview] = useState('');
  const [decryptedOutput, setDecryptedOutput] = useState('');
  const [shaOutput, setShaOutput] = useState('');
  const [feedback, setFeedback] = useState(null);

  const handleEncrypt = async () => {
    const check = validateCryptoInputs(plainInput, secretKey);
    if (!check.isValid) {
      setFeedback({ type: 'error', text: check.error });
      return;
    }

    const res = await encryptAES(plainInput, secretKey);
    setCipherOutput(res.payload);
    setIvPreview(res.ivHex);
    setDecryptedOutput('');
    setFeedback({
      type: 'success',
      text: `Texto encriptado exitosamente con ${res.algorithm}.`,
    });
  };

  const handleDecrypt = async () => {
    const check = validateCryptoInputs(cipherOutput, secretKey);
    if (!check.isValid) {
      setFeedback({ type: 'error', text: check.error });
      return;
    }

    try {
      const plain = await decryptAES(cipherOutput, secretKey);
      setDecryptedOutput(plain);
      setFeedback({
        type: 'success',
        text: 'Texto desencriptado correctamente con la llave secreta.',
      });
    } catch {
      setDecryptedOutput('');
      setFeedback({
        type: 'error',
        text: 'Error al desencriptar: la llave secreta es incorrecta o el payload fue alterado.',
      });
    }
  };

  const handleGenerateSha = async () => {
    if (!plainInput.trim()) {
      setFeedback({ type: 'error', text: 'Escribe un texto para generar su hash SHA-256.' });
      return;
    }
    const digest = await sha256Text(plainInput);
    setShaOutput(digest);
    setFeedback({
      type: 'success',
      text: 'Hash SHA-256 generado (64 caracteres hexadecimales).',
    });
  };

  return (
    <section className="panel-grid">
      <div className="card">
        <div className="card-header">
          <h2>
            <KeyRound size={20} />
            Laboratorio de Encriptación (AES-256-GCM &amp; SHA-256)
          </h2>
        </div>

        {feedback && (
          <div className={`alert ${feedback.type}`}>
            {feedback.type === 'success' ? (
              <CheckCircle2 size={18} />
            ) : (
              <AlertCircle size={18} />
            )}
            <span>{feedback.text}</span>
          </div>
        )}

        <div className="form-group">
          <label htmlFor="lab-plain">Texto / Clave de Videojuego a Encriptar</label>
          <textarea
            id="lab-plain"
            rows={3}
            value={plainInput}
            onChange={(e) => setPlainInput(e.target.value)}
            placeholder="Escribe una clave de juego, mensaje o dato..."
          />
        </div>

        <div className="form-group">
          <label htmlFor="lab-secret">Llave Secreta (PBKDF2 → AES-256)</label>
          <input
            id="lab-secret"
            type="text"
            value={secretKey}
            onChange={(e) => setSecretKey(e.target.value)}
            placeholder="Mínimo 4 caracteres"
          />
        </div>

        <div className="btn-group">
          <button type="button" className="btn-primary" onClick={handleEncrypt}>
            <Lock size={16} /> Encriptar (AES-256)
          </button>
          <button type="button" className="btn-secondary" onClick={handleDecrypt}>
            <Unlock size={16} /> Desencriptar
          </button>
          <button type="button" className="btn-ghost" onClick={handleGenerateSha}>
            <Hash size={16} /> Hash SHA-256
          </button>
        </div>

        <div className="form-group" style={{ marginTop: '1rem' }}>
          <label htmlFor="lab-cipher">Resultado Encriptado (Base64: Salt + IV + Ciphertext)</label>
          <textarea
            id="lab-cipher"
            rows={3}
            value={cipherOutput}
            onChange={(e) => setCipherOutput(e.target.value)}
            placeholder="Aquí aparecerá el texto encriptado..."
          />
        </div>
      </div>

      <div className="card info-card">
        <h3>Resultados Criptográficos</h3>

        <div className="code-box">
          <span className="code-label">Vector de Inicialización (IV - 12 bytes)</span>
          <code>{ivPreview || 'Pendiente de encriptación...'}</code>
        </div>

        <div className="code-box">
          <span className="code-label">Texto Desencriptado</span>
          <code>{decryptedOutput || 'Presiona "Desencriptar" para verificar...'}</code>
        </div>

        <div className="code-box">
          <span className="code-label">Resumen Irreversible SHA-256 (256 bits)</span>
          <code>{shaOutput || 'Presiona "Hash SHA-256" para calcular...'}</code>
        </div>

        <ul className="check-list">
          <li>
            <strong>AES-256-GCM:</strong> Cifrado simétrico autenticado; permite recuperar el
            dato original solo con la llave correcta.
          </li>
          <li>
            <strong>SHA-256:</strong> Función hash unidireccional; ideal para contraseñas y
            verificación de integridad.
          </li>
        </ul>
      </div>
    </section>
  );
}
