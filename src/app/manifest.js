export default function manifest() {
  return {
    id: '/',
    name: 'MedNexa - Verified specialists, booked in minutes',
    short_name: 'MedNexa',
    description: 'Find verified medical specialists, pick a guaranteed slot, pay securely and consult in person or online.',
    lang: 'en',
    dir: 'ltr',
    start_url: '/?source=pwa',
    scope: '/',
    display: 'standalone',
    background_color: '#f5f9f8',
    theme_color: '#0b2545',
    categories: ['health', 'medical'],
    icons: [
      { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
      { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
      { src: '/icons/icon-maskable-192.png', sizes: '192x192', type: 'image/png', purpose: 'maskable' },
      { src: '/icons/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
    shortcuts: [
      { name: 'Find a specialist', short_name: 'Specialists', url: '/doctors', icons: [{ src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png' }] },
      { name: 'AI health assistant', short_name: 'AI assistant', url: '/ai-assistant', icons: [{ src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png' }] },
    ],
  };
}
