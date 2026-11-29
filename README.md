# GameVault — Bóveda de Videojuegos & Seguridad Web

Proyecto desarrollado en **React + Vite** para la asignatura **Programación Web II** (Instituto Tecnológico Superior Cordillera).

## Características principales

1. **Catálogo de Videojuegos & Bóveda de Claves (`GameCatalog.jsx`):**
   - Búsqueda por título/plataforma y filtro por género.
   - Registro de nuevos videojuegos con validaciones en formulario.
   - Encriptación y desencriptación individual de licencias (CD-Keys) con **AES-256-GCM**.
2. **Laboratorio de Encriptación (`EncryptionLab.jsx`):**
   - Cifrado simétrico autenticado **AES-256-GCM** con derivación **PBKDF2** y Vector de Inicialización (`IV`) aleatorio.
   - Generación de resumen criptográfico irreversible **SHA-256**.
3. **Acceso Seguro de Jugadores (`AuthPanel.jsx`):**
   - Registro e inicio de sesión con validación de usuario, correo y medidor de fortaleza de contraseña.
   - Almacenamiento local (`localStorage`) con **Salt aleatorio + SHA-256** (nunca en texto plano).
4. **Validación de Bloqueo al Código Fuente (`sourceProtection.js` & `SecurityMonitor.jsx`):**
   - Bloqueo de clic derecho, `F12`, `Ctrl+U`, `Ctrl+S`, `Ctrl+Shift+I/J/C` y arrastre de elementos.
   - Monitor en vivo con registro de intentos bloqueados.
   - Compilación en producción con `sourcemap: false` en `vite.config.js`.

## Estructura del proyecto

```text
├── src/
│   ├── components/
│   │   ├── AuthPanel.jsx
│   │   ├── EncryptionLab.jsx
│   │   ├── GameCatalog.jsx
│   │   ├── Navbar.jsx
│   │   └── SecurityMonitor.jsx
│   ├── data/
│   │   └── initialGames.js
│   ├── utils/
│   │   ├── cryptoUtils.js
│   │   ├── sourceProtection.js
│   │   └── validators.js
│   ├── App.jsx
│   ├── index.css
│   └── main.jsx
├── index.html
├── package.json
└── vite.config.js
```

## Cómo ejecutar el proyecto

```bash
# 1. Instalar dependencias
npm install

# 2. Iniciar servidor de desarrollo
npm run dev
```

## Autor

- **Juan Nieto** — Programación Web II
