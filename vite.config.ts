import { defineConfig } from 'vite';
import { handleEnquiries } from './server/enquiries.mjs';

export default defineConfig({
  server: {
    host: true,
    port: 5173,
  },
  preview: {
    host: true,
    port: 4173,
  },
  plugins: [
    {
      name: 'aris-enquiry-api',
      configureServer(server) {
        server.middlewares.use('/api/enquiries', (req, res) => {
          void handleEnquiries(req, res);
        });
      },
      configurePreviewServer(server) {
        server.middlewares.use('/api/enquiries', (req, res) => {
          void handleEnquiries(req, res);
        });
      },
    },
  ],
  build: {
    target: 'es2020',
    sourcemap: false,
    assetsInlineLimit: 4096,
  },
});
