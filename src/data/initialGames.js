/**
 * Catálogo inicial de videojuegos de demostración.
 * Cada juego incluye un ejemplo de clave de activación (CD-Key) que luego
 * puede cifrarse/descifrarse en la Bóveda con AES-256-GCM.
 */
export const INITIAL_GAMES = [
  {
    id: 'game-1',
    title: 'Elden Ring: Shadow of the Erdtree',
    genre: 'RPG de Acción',
    platform: 'PC / Steam',
    year: 2024,
    rating: 9.6,
    cdKeyPlain: 'ELDEN-94X2-SHADOW-77KP',
    encryptedPayload: null,
  },
  {
    id: 'game-2',
    title: 'Cyberpunk 2077: Phantom Liberty',
    genre: 'Mundo Abierto',
    platform: 'PC / GOG',
    year: 2023,
    rating: 9.1,
    cdKeyPlain: 'CP77-NIGHT-CITY-2077',
    encryptedPayload: null,
  },
  {
    id: 'game-3',
    title: 'Hollow Knight: Silksong',
    genre: 'Metroidvania',
    platform: 'Nintendo Switch',
    year: 2025,
    rating: 9.4,
    cdKeyPlain: 'SILK-HORNET-8821-NS',
    encryptedPayload: null,
  },
  {
    id: 'game-4',
    title: 'God of War Ragnarök',
    genre: 'Aventura',
    platform: 'PlayStation 5',
    year: 2022,
    rating: 9.5,
    cdKeyPlain: 'GOWR-KRATOS-PS5-9012',
    encryptedPayload: null,
  },
];

export const GAME_GENRES = [
  'RPG de Acción',
  'Mundo Abierto',
  'Metroidvania',
  'Aventura',
  'Shooter / FPS',
  'Estrategia',
  'Deportes',
];

export const GAME_PLATFORMS = [
  'PC / Steam',
  'PC / GOG',
  'PlayStation 5',
  'Xbox Series X',
  'Nintendo Switch',
];
