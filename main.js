/**
 * @module main
 * @description Ponto de entrada da aplicação AI Hub Enterprise.
 * Orquestra a inicialização de todos os módulos e o ciclo de atualização reativo.
 */

import './style.css';

// ── MÓDULOS DE ESTADO ──────────────────────────────────────
import { subscribe, getState } from './state/store.js';

// ── MÓDULOS DE UI ──────────────────────────────────────────
import { initTheme, applyTheme } from './ui/theme.js';
import { initSearch, syncSearchInput } from './ui/search.js';
import { initFilters, updateFilters } from './ui/filters.js';
import { initCards, renderCards } from './ui/cards.js';
import { initCompareBadge, updateCompareBadge } from './ui/compareBadge.js';
import { updateJsonLd } from './ui/seo.js';

// ── MÓDULOS DE MODAIS ──────────────────────────────────────
import { initModals } from './modals/base.js';

// ── MÓDULOS DE DADOS ───────────────────────────────────────
import { getFilteredTools } from './lib/filter.js';

/**
 * Inicializa toda a aplicação após o DOM estar pronto.
 */
function init() {
  // 1. Inicializa o sistema de modais (eventos globais)
  initModals();

  // 2. Inicializa o tema (aplica dark mode persistido)
  initTheme();

  // 3. Inicializa a busca com debounce
  initSearch();

  // 4. Inicializa os filtros de categoria e controles
  initFilters();

  // 5. Inicializa o grid de cards
  initCards();

  // 6. Inicializa o badge de comparação no header
  initCompareBadge();

  // 7. Renderiza o estado inicial
  const initialState = getState();
  render(initialState);

  // 8. Inscreve o ciclo de atualização reativo
  subscribe((state) => render(state));
}

/**
 * Ciclo de renderização reativo.
 * Chamado sempre que o estado muda.
 * @param {import('./state/store.js').AppState} state
 */
function render(state) {
  // Atualiza o tema (dark mode)
  applyTheme(state.darkMode);

  // Sincroniza o input de busca com o estado
  syncSearchInput(state.search);

  // Atualiza os controles de filtro
  updateFilters(state);

  // Renderiza os cards filtrados e ordenados
  renderCards(state);

  // Atualiza o badge de comparação
  updateCompareBadge(state.compareList);

  // Atualiza o JSON-LD para SEO
  const filteredTools = getFilteredTools(state);
  updateJsonLd(filteredTools);
}

// ── BOOTSTRAP ─────────────────────────────────────────────
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}
