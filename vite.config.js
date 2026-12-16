import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

function pinterestMetaPlugin(env) {
  const verification = env.VITE_PINTEREST_VERIFY?.trim();
  const tagId = env.VITE_PINTEREST_TAG_ID?.trim();
  const escapeAttribute = (value) =>
    value.replace(
      /[&<>"']/g,
      (char) =>
        ({
          '&': '&amp;',
          '<': '&lt;',
          '>': '&gt;',
          '"': '&quot;',
          "'": '&#39;',
        })[char],
    );
  const tags = [
    verification && `<meta name="p:domain_verify" content="${escapeAttribute(verification)}" />`,
    tagId && `<meta name="pinterest-tag-id" content="${escapeAttribute(tagId)}" />`,
  ]
    .filter(Boolean)
    .join('\n    ');
  return {
    name: 'pinterest-domain-meta',
    transformIndexHtml(html) {
      return html.replace('<!-- PINTEREST_ENV_META -->', tags);
    },
  };
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, '.', '');
  return {
    plugins: [react(), pinterestMetaPlugin(env)],
    server: { host: '0.0.0.0', allowedHosts: true },
    preview: { host: '0.0.0.0', allowedHosts: true },
  };
});
