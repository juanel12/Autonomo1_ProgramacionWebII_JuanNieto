import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

/**
 * Configuración de Vite para el proyecto GameVault.
 * Se deshabilitan los sourcemaps en producción (sourcemap: false)
 * como medida adicional de protección al código fuente del sistema.
 */
export default defineConfig({
  plugins: [react()],
  build: {
    sourcemap: false,
    minify: 'esbuild',
  },
});
