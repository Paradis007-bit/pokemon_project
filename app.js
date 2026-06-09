

const BASE_URL  = 'https://pokeapi.co/api/v2';
const LIMIT     = 50;

const loadingEl = document.getElementById('loading');
const gridEl    = document.getElementById('grid');

async function fetchPokemon(url) {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`Failed to fetch ${url}`);
  return response.json();
}


async function fetchPokemonList(limit = LIMIT, offset = 0) {
  const response = await fetch(`${BASE_URL}/pokemon?limit=${limit}&offset=${offset}`);
  if (!response.ok) throw new Error('Failed to fetch Pokémon list');
  const data = await response.json();
  return data.results; 
}


function buildCard(pokemon, index) {
  const card = document.createElement('div');
  card.className = 'poke-card';
  card.style.animationDelay = `${index * 40}ms`;

  const id     = pokemon.id;
  const name   = pokemon.name;
  const imgSrc = pokemon.sprites?.other?.['official-artwork']?.front_default
               || pokemon.sprites?.front_default
               || `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${id}.png`;

  const types = pokemon.types.map(t => t.type.name);

  card.innerHTML = `
    <span class="poke-number">#${String(id).padStart(3, '0')}</span>
    <div class="poke-img-wrap">
      <img src="${imgSrc}" alt="${name}" loading="lazy" />
    </div>
    <span class="poke-name">${name}</span>
    <div class="poke-types">
      ${types.map(t => `<span class="type-badge type-${t}">${t}</span>`).join('')}
    </div>
    <button class="details-btn" data-name="${name}">View Details</button>
  `;


  card.querySelector('.details-btn').addEventListener('click', (e) => {
    e.stopPropagation();
    window.location.href = `details.html?name=${name}`;
  });


  card.addEventListener('click', () => {
    window.location.href = `details.html?name=${name}`;
  });

  return card;
}

async function init() {
  try {
    
    const list = await fetchPokemonList(LIMIT);

    
    const promises = list.map(item => fetchPokemon(item.url));
    const pokemonData = await Promise.all(promises);

    
    loadingEl.classList.add('hidden');
    gridEl.classList.remove('hidden');

    
    pokemonData.forEach((pokemon, index) => {
      const card = buildCard(pokemon, index);
      gridEl.appendChild(card);
    });

  } catch (error) {
    loadingEl.innerHTML = `
      <p style="color:#e3350d; font-family:'Press Start 2P', monospace; font-size:10px; text-align:center; line-height:2">
        ⚠ Error loading Pokémon.<br/><br/>
        <span style="color:#888">${error.message}</span>
      </p>
    `;
    console.error('Pokédex error:', error);
  }
}

init();
