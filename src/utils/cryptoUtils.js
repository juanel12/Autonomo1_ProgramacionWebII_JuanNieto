/**
 * Módulo de Encriptación y Hashing (Web Crypto API)
 * -------------------------------------------------
 * Implementa algoritmos criptográficos estándar del navegador sin depender de librerías externas:
 * 1. SHA-256 + Salt aleatorio: Para contraseñas de usuarios (hash unidireccional irreversible).
 * 2. AES-GCM (256 bits) + PBKDF2: Para cifrar y descifrar claves de activación (CD-Keys)
 *    o notas privadas de videojuegos mediante una llave secreta.
 */

const textEncoder = new TextEncoder();
const textDecoder = new TextDecoder();

/**
 * Convierte un ArrayBuffer o Uint8Array a una cadena hexadecimal.
 * @param {ArrayBuffer | Uint8Array} buffer
 * @returns {string}
 */
export function bufferToHex(buffer) {
  return Array.from(new Uint8Array(buffer))
    .map((byte) => byte.toString(16).padStart(2, '0'))
    .join('');
}

/**
 * Convierte un Uint8Array a Base64 para almacenamiento legible.
 * @param {Uint8Array} bytes
 * @returns {string}
 */
function bytesToBase64(bytes) {
  let binary = '';
  bytes.forEach((b) => {
    binary += String.fromCharCode(b);
  });
  return btoa(binary);
}

/**
 * Convierte una cadena Base64 de vuelta a Uint8Array.
 * @param {string} base64
 * @returns {Uint8Array}
 */
function base64ToBytes(base64) {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

/**
 * Genera un hash SHA-256 simple de cualquier texto.
 * Útil para verificar integridad de datos o demostrar hashing unidireccional.
 * @param {string} text
 * @returns {Promise<string>} Hash en formato hexadecimal (64 caracteres)
 */
export async function sha256Text(text) {
  const data = textEncoder.encode(text);
  const digest = await crypto.subtle.digest('SHA-256', data);
  return bufferToHex(digest);
}

/**
 * Genera un hash seguro de contraseña usando un Salt aleatorio de 16 bytes + SHA-256.
 * Formato devuelto: "saltHex:hashHex"
 * @param {string} password
 * @returns {Promise<string>}
 */
export async function hashPasswordWithSalt(password) {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const saltHex = bufferToHex(salt);
  const hashHex = await sha256Text(`${saltHex}:${password}`);
  return `${saltHex}:${hashHex}`;
}

/**
 * Verifica si una contraseña en texto plano coincide con el hash almacenado ("saltHex:hashHex").
 * @param {string} password
 * @param {string} storedHash
 * @returns {Promise<boolean>}
 */
export async function verifyPassword(password, storedHash) {
  if (!storedHash || !storedHash.includes(':')) return false;
  const [saltHex, originalHashHex] = storedHash.split(':');
  const computedHashHex = await sha256Text(`${saltHex}:${password}`);
  return computedHashHex === originalHashHex;
}

/**
 * Deriva una clave criptográfica AES-GCM de 256 bits a partir de una contraseña/llave maestra
 * usando PBKDF2 con 100,000 iteraciones y SHA-256.
 * @param {string} secretKey
 * @param {Uint8Array} salt
 * @returns {Promise<CryptoKey>}
 */
async function deriveAesKey(secretKey, salt) {
  const keyMaterial = await crypto.subtle.importKey(
    'raw',
    textEncoder.encode(secretKey),
    { name: 'PBKDF2' },
    false,
    ['deriveKey']
  );

  return crypto.subtle.deriveKey(
    {
      name: 'PBKDF2',
      salt,
      iterations: 100000,
      hash: 'SHA-256',
    },
    keyMaterial,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt']
  );
}

/**
 * Encripta un texto (por ejemplo, una CD-Key de videojuego) usando AES-GCM 256-bit.
 * Empaqueta Salt (16 bytes) + IV (12 bytes) + Texto Cifrado en una cadena Base64.
 * @param {string} plainText
 * @param {string} secretKey
 * @returns {Promise<{ payload: string, ivHex: string, algorithm: string }>}
 */
export async function encryptAES(plainText, secretKey) {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const key = await deriveAesKey(secretKey, salt);

  const encryptedBuffer = await crypto.subtle.encrypt(
    { name: 'AES-GCM', iv },
    key,
    textEncoder.encode(plainText)
  );

  const cipherBytes = new Uint8Array(encryptedBuffer);
  const combined = new Uint8Array(salt.length + iv.length + cipherBytes.length);
  combined.set(salt, 0);
  combined.set(iv, salt.length);
  combined.set(cipherBytes, salt.length + iv.length);

  return {
    payload: bytesToBase64(combined),
    ivHex: bufferToHex(iv),
    algorithm: 'AES-256-GCM + PBKDF2',
  };
}

/**
 * Desencripta una cadena Base64 generada por encryptAES usando la llave secreta correcta.
 * Lanza un error si la llave es incorrecta o el texto cifrado fue alterado.
 * @param {string} base64Payload
 * @param {string} secretKey
 * @returns {Promise<string>}
 */
export async function decryptAES(base64Payload, secretKey) {
  const combined = base64ToBytes(base64Payload.trim());
  if (combined.length < 29) {
    throw new Error('El texto cifrado no tiene un formato válido.');
  }

  const salt = combined.slice(0, 16);
  const iv = combined.slice(16, 28);
  const cipherBytes = combined.slice(28);

  const key = await deriveAesKey(secretKey, salt);

  const decryptedBuffer = await crypto.subtle.decrypt(
    { name: 'AES-GCM', iv },
    key,
    cipherBytes
  );

  return textDecoder.decode(decryptedBuffer);
}
