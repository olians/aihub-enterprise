/**
 * @module ui/filters
 * @description Renderização e controle das tabs de categoria e filtros booleanos.
 */

import { CATEGORIES } from '../data/tools.js';
import { getState, setState } from '../state/store.js';
import { attr, sanitize } from '../lib/sanitize.js';
import { initIcons } from '../lib/icons.js';

/**
 * Inicializa o módulo de filtros, renderizando as tabs e ligando eventos.
 */
export function initFilters() {
  renderCategoryTabs(getState());
  bindFilterEvents();
}

/**
 * Atualiza a UI dos filtros com base no estado atual.
 * @param {import('../state/store.js').AppState} state
 */
export function updateFilters(state) {
  // Atualiza estado visual das tabs de categoria
  const tabs = document.querySelectorAll('.js-cat-btn');
  tabs.forEach((btn) => {
    const isActive = btn.dataset.cat === state.filter;
    btn.classList.toggle('bg-[#21808d]', isActive);
    btn.classList.toggle('text-white', isActive);
    btn.classList.toggle('bg-slate-50', !isActive);
    btn.classList.toggle('text-slate-500', !isActive);
    btn.setAttribute('aria-pressed', String(isActive));
  });

  // Atualiza botões de filtro booleano
  const ptbrBtn = document.getElementById('toggle-ptbr');
  const freeBtn = document.getElementById('toggle-free');

  if (ptbrBtn) {
    ptbrBtn.classList.toggle('border-[#21808d]', state.ptbrOnly);
    ptbrBtn.classList.toggle('text-[#21808d]', state.ptbrOnly);
    ptbrBtn.setAttribute('aria-pressed', String(state.ptbrOnly));
  }

  if (freeBtn) {
    freeBtn.classList.toggle('border-[#21808d]', state.freeOnly);
    freeBtn.classList.toggle('text-[#21808d]', state.freeOnly);
    freeBtn.setAttribute('aria-pressed', String(state.freeOnly));
  }

  // Atualiza select de ordenação
  const sortSelect = document.getElementById('sort-select');
  if (sortSelect && sortSelect.value !== state.sort) {
    sortSelect.value = state.sort;
  }
}

/**
 * Renderiza as tabs de categoria no container.
 * @param {import('../state/store.js').AppState} state
 */
function renderCategoryTabs(state) {
  const container = document.getElementById('filter-tabs');
  if (!container) return;

  container.innerHTML = CATEGORIES.map((cat) => {
    const isActive = cat.id === state.filter;
    return `
      <button
        class="js-cat-btn flex items-center gap-2 px-6 py-3 rounded-2xl font-bold text-sm transition-all whitespace-nowrap
          ${isActive ? 'bg-[#21808d] text-white' : 'bg-slate-50 text-slate-500 hover:bg-slate-100'}"
        data-cat="${attr(cat.id)}"
        aria-pressed="${isActive}"
        aria-label="Filtrar por ${sanitize(cat.name)}"
      >
        <i data-lucide="${attr(cat.icon)}" class="w-4 h-4" aria-hidden="true"></i>
        ${sanitize(cat.name)}
      </button>
    `;
  }).join('');

  initIcons();
  bindCategoryTabs();
}

/**
 * Liga eventos de clique nas tabs de categoria.
 */
function bindCategoryTabs() {
  document.querySelectorAll('.js-cat-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      setState({ filter: btn.dataset.cat });
    });
  });
}

/**
 * Liga eventos nos controles de filtro (PT-BR, Gratuitas, Limpar, Ordenação).
 */
function bindFilterEvents() {
  const ptbrBtn = document.getElementById('toggle-ptbr');
  const freeBtn = document.getElementById('toggle-free');
  const clearBtn = document.getElementById('clear-filters');
  const sortSelect = document.getElementById('sort-select');

  ptbrBtn?.addEventListener('click', () => {
    setState({ ptbrOnly: !getState().ptbrOnly });
  });

  freeBtn?.addEventListener('click', () => {
    setState({ freeOnly: !getState().freeOnly });
  });

  clearBtn?.addEventListener('click', () => {
    const searchInput = document.getElementById('search-input');
    if (searchInput) searchInput.value = '';
    setState({ filter: 'all', search: '', ptbrOnly: false, freeOnly: false });
  });

  sortSelect?.addEventListener('change', (e) => {
    setState({ sort: e.target.value });
  });
}
