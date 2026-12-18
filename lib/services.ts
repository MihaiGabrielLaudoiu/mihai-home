export interface Service {
  name: string;
  description: string;
  url: string;
  group: string;
  container?: string;
  icon: string;
}

export const services: Service[] = [
  // Sistema
  { name: 'Homepage', description: 'Dashboard principal del homelab', url: 'http://192.168.0.250:3080', group: 'Sistema', container: 'homepage', icon: '🏠' },
  { name: 'Uptime Kuma', description: 'Monitor de estado y alertas de servicios', url: 'http://192.168.0.250:3131', group: 'Sistema', container: 'uptime-kuma', icon: '📊' },
  { name: 'Duplicati', description: 'Copias de seguridad automatizadas', url: 'http://192.168.0.250:8200', group: 'Sistema', container: 'duplicati', icon: '💾' },
  { name: 'Watchtower', description: 'Auto-actualización de imágenes Docker', url: '', group: 'Sistema', container: 'watchtower', icon: '🔄' },

  // IA & Apps
  { name: 'Marcus (Hermes)', description: 'Asistente IA personal — gateway Telegram @Kaiman13bot', url: 'http://192.168.0.250:8642', group: 'IA & Apps', container: 'hermes', icon: '🤖' },
  { name: 'KaimanCorp', description: 'Web app corporativa', url: 'http://192.168.0.250:3000', group: 'IA & Apps', container: 'kaimancorp', icon: '🌐' },
  { name: 'WhatsApp (Baileys)', description: 'Panel de vinculación WhatsApp / MCP', url: 'http://192.168.0.250:8002', group: 'IA & Apps', container: 'openwa-server', icon: '💬' },

  // Cloud & Web
  { name: 'Nextcloud', description: 'Nube personal — archivos, calendario, contactos', url: 'http://192.168.0.250:7575', group: 'Cloud & Web', container: 'nextcloud', icon: '☁️' },
  { name: 'AdGuard Home', description: 'DNS y bloqueo de anuncios en red local', url: 'http://192.168.0.250:8585', group: 'Cloud & Web', container: 'adguard', icon: '🛡️' },

  // Media & Libros
  { name: 'Komga', description: 'Biblioteca de cómics, manga y ebooks', url: 'http://192.168.0.250:25600', group: 'Media & Libros', container: 'komga-proxy', icon: '📚' },
  { name: 'Readarr', description: 'Automatización de descarga de libros', url: 'http://192.168.0.250:8787', group: 'Media & Libros', container: 'readarr', icon: '📖' },
  { name: 'Prowlarr', description: 'Gestión centralizada de indexers', url: 'http://192.168.0.250:9696', group: 'Media & Libros', container: 'prowlarr', icon: '🔍' },
  { name: 'qBittorrent', description: 'Cliente de torrents', url: 'http://192.168.0.250:8085', group: 'Media & Libros', container: 'qbittorrent', icon: '⬇️' },
  { name: 'Komf', description: 'Enriquecimiento de metadatos de libros', url: 'http://192.168.0.250:8086', group: 'Media & Libros', container: 'komf', icon: '🏷️' },
  { name: 'FlareSolverr', description: 'Bypass de Cloudflare para indexers', url: '', group: 'Media & Libros', container: 'flaresolverr', icon: '🔥' },

  // Red & VPN
  { name: 'Tailscale', description: 'VPN mesh entre todos los dispositivos', url: '', group: 'Red & VPN', container: 'tailscale', icon: '🔒' },
  { name: 'Cloudflared', description: 'Túnel Cloudflare para acceso externo', url: '', group: 'Red & VPN', container: 'cloudflared', icon: '🌩️' },

  // Datos & Backup
  { name: 'MariaDB', description: 'Base de datos principal del servidor', url: '', group: 'Datos & Backup', container: 'mariadb', icon: '🗄️' },
  { name: 'Redis', description: 'Caché y colas rápidas', url: '', group: 'Datos & Backup', container: 'redis', icon: '⚡' },

  // Passive Income
  { name: 'Honeygain', description: 'Nodo de ingresos pasivos compartiendo ancho de banda', url: '', group: 'Passive Income', container: 'honeygain', icon: '🍯' },
  { name: 'Honeygain Pot', description: 'Integración Honeygain Lucky Pot', url: '', group: 'Passive Income', container: 'honeygain-pot', icon: '🪙' },
];
