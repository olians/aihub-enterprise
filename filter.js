/**
 * @module lib/filter
 * @description Lógica de filtragem e ordenação das ferramentas de IA.
 */

import { TOOLS } from '../data/tools.js';

/**
 * Aplica filtros e ordenação à base de dados de ferramentas.
 * @param {import('../state/store.js').AppState} state
 * @returns {import('../data/tools.js').Tool[]}
 */
export function getFilteredTools(state) {
  const { filter, search, sort, ptbrOnly, freeOnly } = state;
  const query = search.toLowerCase().trim();

  let result = TOOLS.filter((tool) => {
    const matchCat = filter === 'all' || tool.cat === filter;
    const matchSearch =
      !query ||
      tool.name.toLowerCase().includes(query) ||
      tool.tagline.toLowerCase().includes(query) ||
      tool.company.toLowerCase().includes(query) ||
      tool.profile.toLowerCase().includes(query);
    const matchPt = !ptbrOnly || tool.ptbr;
    const matchFree = !freeOnly || tool.free;

    return matchCat && matchSearch && matchPt && matchFree;
  });

  // Ordenação
  switch (sort) {
    case 'score_desc':
      result.sort((a, b) => b.score - a.score);
      break;
    case 'name_asc':
      result.sort((a, b) => a.name.localeCompare(b.name, 'pt-BR'));
      break;
    case 'value_desc':
      result.sort((a, b) => b.metrics.value - a.metrics.value);
      break;
    default:
      result.sort((a, b) => b.score - a.score);
  }

  return result;
}

/**
 * Retorna os rótulos dos filtros ativos para exibição no indicador.
 * @param {import('../state/store.js').AppState} state
 * @returns {string[]}
 */
export function getActiveFilterLabels(state) {
  const labels = [];
  if (state.filter !== 'all') labels.push(state.filter.charAt(0).toUpperCase() + state.filter.slice(1));
  if (state.search) labels.push(`"${state.search}"`);
  if (state.ptbrOnly) labels.push('PT-BR');
  if (state.freeOnly) labels.push('Gratuitas');
  return labels;
}
