import { useState } from 'react';
import { PlusCircle, Search, Lock, Unlock, Star, Gamepad2, AlertCircle } from 'lucide-react';
import { GAME_GENRES, GAME_PLATFORMS } from '../data/initialGames';
import { encryptAES, decryptAES } from '../utils/cryptoUtils';
import { validateGameForm } from '../utils/validators';

/**
 * Catálogo de Videojuegos con Bóveda de CD-Keys Encriptadas.
 * Permite buscar, filtrar, registrar nuevos juegos con validación
 * y cifrar/descifrar sus licencias usando AES-256-GCM.
 */
export default function GameCatalog({ games, onAddGame, onUpdateGame }) {
  const [searchTerm, setSearchTerm] = useState('');
  const [genreFilter, setGenreFilter] = useState('Todos');
  const [masterKey, setMasterKey] = useState('GamerSecret2026');
  const [keyError, setKeyError] = useState('');

  // Estado del formulario para agregar un nuevo videojuego
  const [newGame, setNewGame] = useState({
    title: '',
    genre: GAME_GENRES[0],
    platform: GAME_PLATFORMS[0],
    year: new Date().getFullYear(),
    rating: 9.0,
    cdKey: '',
  });
  const [formErrors, setFormErrors] = useState({});

  const filteredGames = games.filter((game) => {
    const matchesSearch =
      game.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      game.platform.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesGenre = genreFilter === 'Todos' || game.genre === genreFilter;
    return matchesSearch && matchesGenre;
  });

  const handleCreateGame = async (event) => {
    event.preventDefault();
    const validation = validateGameForm(newGame);
    if (!validation.isValid) {
      setFormErrors(validation.errors);
      return;
    }

    const created = {
      id: `game-${Date.now()}`,
      title: newGame.title.trim(),
      genre: newGame.genre,
      platform: newGame.platform,
      year: Number(newGame.year),
      rating: Number(newGame.rating),
      cdKeyPlain: newGame.cdKey.trim(),
      encryptedPayload: null,
    };

    onAddGame(created);
    setNewGame({
      title: '',
      genre: GAME_GENRES[0],
      platform: GAME_PLATFORMS[0],
      year: new Date().getFullYear(),
      rating: 9.0,
      cdKey: '',
    });
    setFormErrors({});
  };

  const handleEncryptKey = async (game) => {
    if (masterKey.trim().length < 4) {
      setKeyError('La llave maestra debe tener al menos 4 caracteres.');
      return;
    }
    setKeyError('');
    const result = await encryptAES(game.cdKeyPlain, masterKey);
    onUpdateGame(game.id, {
      encryptedPayload: result.payload,
      cdKeyPlain: null,
    });
  };

  const handleDecryptKey = async (game) => {
    if (masterKey.trim().length < 4) {
      setKeyError('Ingresa la llave maestra para descifrar.');
      return;
    }
    try {
      setKeyError('');
      const plain = await decryptAES(game.encryptedPayload, masterKey);
      onUpdateGame(game.id, {
        cdKeyPlain: plain,
        encryptedPayload: null,
      });
    } catch {
      setKeyError(
        `Llave maestra incorrecta para descifrar "${game.title}". Verifica la clave.`
      );
    }
  };

  return (
    <section className="catalog-layout">
      <div className="card">
        <div className="card-header">
          <h2>
            <Gamepad2 size={20} />
            Catálogo de Videojuegos &amp; Bóveda de Claves
          </h2>
          <div className="master-key-box">
            <label htmlFor="master-key-input">Llave Maestra AES:</label>
            <input
              id="master-key-input"
              type="text"
              value={masterKey}
              onChange={(e) => setMasterKey(e.target.value)}
              placeholder="Mínimo 4 caracteres"
            />
          </div>
        </div>

        {keyError && (
          <div className="alert error">
            <AlertCircle size={18} />
            <span>{keyError}</span>
          </div>
        )}

        <div className="filters-row">
          <div className="search-input-wrap">
            <Search size={16} />
            <input
              type="text"
              placeholder="Buscar videojuego o plataforma..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          <select
            value={genreFilter}
            onChange={(e) => setGenreFilter(e.target.value)}
            aria-label="Filtrar por género"
          >
            <option value="Todos">Todos los géneros</option>
            {GAME_GENRES.map((genre) => (
              <option key={genre} value={genre}>
                {genre}
              </option>
            ))}
          </select>
        </div>

        <div className="games-grid">
          {filteredGames.map((game) => {
            const isEncrypted = Boolean(game.encryptedPayload);
            return (
              <article key={game.id} className="game-card">
                <div className="game-card-top">
                  <span className="badge">{game.genre}</span>
                  <span className="rating">
                    <Star size={14} /> {game.rating.toFixed(1)}
                  </span>
                </div>

                <h3>{game.title}</h3>
                <p className="game-meta">
                  {game.platform} &bull; {game.year}
                </p>

                <div className={`key-box ${isEncrypted ? 'encrypted' : 'plain'}`}>
                  <span className="key-status">
                    {isEncrypted ? 'CD-Key Encriptada (AES-256)' : 'CD-Key Visible'}
                  </span>
                  <code>{isEncrypted ? game.encryptedPayload : game.cdKeyPlain}</code>
                </div>

                <button
                  type="button"
                  className={isEncrypted ? 'btn-secondary' : 'btn-primary'}
                  onClick={() =>
                    isEncrypted ? handleDecryptKey(game) : handleEncryptKey(game)
                  }
                >
                  {isEncrypted ? (
                    <>
                      <Unlock size={15} /> Desencriptar Licencia
                    </>
                  ) : (
                    <>
                      <Lock size={15} /> Encriptar Licencia
                    </>
                  )}
                </button>
              </article>
            );
          })}
        </div>
      </div>

      <aside className="card">
        <h3>
          <PlusCircle size={18} /> Registrar Nuevo Videojuego
        </h3>
        <form onSubmit={handleCreateGame} noValidate>
          <div className="form-group">
            <label htmlFor="game-title">Título del Videojuego</label>
            <input
              id="game-title"
              type="text"
              placeholder="Ej. Resident Evil 4 Remake"
              value={newGame.title}
              onChange={(e) => setNewGame({ ...newGame, title: e.target.value })}
            />
            {formErrors.title && <span className="field-error">{formErrors.title}</span>}
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="game-genre">Género</label>
              <select
                id="game-genre"
                value={newGame.genre}
                onChange={(e) => setNewGame({ ...newGame, genre: e.target.value })}
              >
                {GAME_GENRES.map((g) => (
                  <option key={g} value={g}>
                    {g}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="game-platform">Plataforma</label>
              <select
                id="game-platform"
                value={newGame.platform}
                onChange={(e) => setNewGame({ ...newGame, platform: e.target.value })}
              >
                {GAME_PLATFORMS.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="game-year">Año</label>
              <input
                id="game-year"
                type="number"
                value={newGame.year}
                onChange={(e) => setNewGame({ ...newGame, year: e.target.value })}
              />
              {formErrors.year && <span className="field-error">{formErrors.year}</span>}
            </div>

            <div className="form-group">
              <label htmlFor="game-rating">Calificación (1-10)</label>
              <input
                id="game-rating"
                type="number"
                step="0.1"
                value={newGame.rating}
                onChange={(e) => setNewGame({ ...newGame, rating: e.target.value })}
              />
              {formErrors.rating && <span className="field-error">{formErrors.rating}</span>}
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="game-cdkey">Clave / Licencia (CD-Key)</label>
            <input
              id="game-cdkey"
              type="text"
              placeholder="Ej. RE4-LEON-2024-KEY"
              value={newGame.cdKey}
              onChange={(e) => setNewGame({ ...newGame, cdKey: e.target.value })}
            />
            {formErrors.cdKey && <span className="field-error">{formErrors.cdKey}</span>}
          </div>

          <button type="submit" className="btn-primary full-width">
            Agregar al Catálogo
          </button>
        </form>
      </aside>
    </section>
  );
}
