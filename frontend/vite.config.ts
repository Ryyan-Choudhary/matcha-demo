import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    // Let ngrok tunnels reach the dev server.
    allowedHosts: ['.ngrok-free.app', '.ngrok-free.dev', '.ngrok.app', '.ngrok.dev'],
    // The Django backend runs on port 8000 during development.
    proxy: { '/api': 'http://127.0.0.1:8000' },
  },
});
