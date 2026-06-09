

const BASE_URL  = 'https://pokeapi.co/api/v2';

const loadingEl    = document.getElementById('loading');
const detailCardEl = document.getElementById('detail-card');


function getPokemonName() {
  const params = new URLSearchParams(window.location.search);
  return params.get('name');
}
async function fetchPokemon(nameOrId) {
  const response = await fetch(`${BASE_URL}/pokemon/${nameOrId}`);
  if (!response.ok) throw new Error(`Pokémon "${nameOrId}" not found`);
  return response.json();
}
async function fetchSpecies(id) {
  const response = await fetch(`${BASE_URL}/pokemon-species/${id}`);
  if (!response.ok) return null;
  return response.json();
}

function getFlavorText(speciesData) {
  if (!speciesData) return '';
  const entry = speciesData.flavor_text_entries
    ?.find(e => e.language.name === 'en');
  return entry
    ? entry.flavor_text.replace(/[\n\f]/g, ' ')
    : '';
}

const STAT_NAMES = {
  hp:               'HP',
  attack:           'Attack',
  defense:          'Defense',
  'special-attack': 'Sp. Atk',
  'special-defense':'Sp. Def',
  speed:            'Speed',
};

function buildDetailCard(pokemon, speciesData) {
  const id     = pokemon.id;
  const name   = pokemon.name;
  const imgSrc = pokemon.sprites?.other?.['official-artwork']?.front_default
               || pokemon.sprites?.front_default
               || `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${id}.png`;

  const types      = pokemon.types.map(t => t.type.name);
  const abilities  = pokemon.abilities.map(a => a.ability.name);
  const stats      = pokemon.stats;
  const height     = (pokemon.height / 10).toFixed(1) + ' m';
  const weight     = (pokemon.weight / 10).toFixed(1) + ' kg';
  const flavor     = getFlavorText(speciesData);

  // Update page title
  document.title = `${name.charAt(0).toUpperCase() + name.slice(1)} — Pokédex`;

  const typeBadges = types
    .map(t => `<span class="type-badge type-${t}">${t}</span>`)
    .join('');

  const statRows = stats.map(s => {
    const statName  = STAT_NAMES[s.stat.name] || s.stat.name;
    const val       = s.base_stat;
    const pct       = Math.min(100, Math.round((val / 255) * 100));
    return `
      <div class="stat-row">
        <span class="stat-name">${statName}</span>
        <div class="stat-bar-bg">
          <div class="stat-bar-fill" data-width="${pct}"></div>
        </div>
        <span class="stat-val">${val}</span>
      </div>
    `;
  }).join('');

  const abilitiesHtml = abilities
    .map(a => `<span class="ability-badge">${a}</span>`)
    .join('');

  detailCardEl.innerHTML = `
    <div class="detail-left">
      <div class="detail-img-wrap">
        <img src="${imgSrc}" alt="${name}" />
      </div>
      <span class="detail-number">#${String(id).padStart(3, '0')}</span>
      <div class="detail-types">${typeBadges}</div>
    </div>

    <div class="detail-right">
      <h2 class="detail-name">${name}</h2>

      ${flavor ? `<p style="font-size:15px; color:#aaa; line-height:1.6">${flavor}</p>` : ''}

      <div class="info-row">
        <div class="info-block">
          <span class="info-key">Height</span>
          <span class="info-val">${height}</span>
        </div>
        <div class="info-block">
          <span class="info-key">Weight</span>
          <span class="info-val">${weight}</span>
        </div>
        <div class="info-block">
          <span class="info-key">Base XP</span>
          <span class="info-val">${pokemon.base_experience ?? '—'}</span>
        </div>
      </div>

      <div class="stat-section">
        <span class="stat-label">Base Stats</span>
        ${statRows}
      </div>

      <div>
        <span class="stat-label" style="display:block;margin-bottom:8px">Abilities</span>
        <div class="abilities-list">${abilitiesHtml}</div>
      </div>
    </div>
  `;
}

// ── Animate stat bars after render ──
function animateStats() {
  requestAnimationFrame(() => {
    document.querySelectorAll('.stat-bar-fill').forEach(bar => {
      bar.style.width = bar.dataset.width + '%';
    });
  });
}

// ── Main init ──
async function init() {
  const name = getPokemonName();

  if (!name) {
    loadingEl.innerHTML = `
      <p style="color:#e3350d; font-family:'Press Start 2P', monospace; font-size:10px; text-align:center; line-height:2">
        ⚠ No Pokémon specified.<br/><br/>
        <a href="index.html" style="color:#f7d02c">← Go back</a>
      </p>
    `;
    return;
  }

  try {
    const pokemon = await fetchPokemon(name);
    const species  = await fetchSpecies(pokemon.id);   // may be null

    loadingEl.classList.add('hidden');
    detailCardEl.classList.remove('hidden');

    buildDetailCard(pokemon, species);
    animateStats();

  } catch (error) {
    loadingEl.innerHTML = `
      <p style="color:#e3350d; font-family:'Press Start 2P', monospace; font-size:10px; text-align:center; line-height:2">
        ⚠ Could not load Pokémon.<br/><br/>
        <span style="color:#888">${error.message}</span><br/><br/>
        <a href="index.html" style="color:#f7d02c">← Go back</a>
      </p>
    `;
    console.error('Details error:', error);
  }
}

init();
