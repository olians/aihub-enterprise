/**
 * @module ui/compareBadge
 * @description Controla a visibilidade e contagem do badge de comparação no header.
 */

import { openComparison } from '../modals/comparison.js';

/**
 * Inicializa o badge de comparação, ligando o evento de clique.
 */
export function initCompareBadge() {
  const badge = document.getElementById('compare-badge');
  badge?.addEventListener('click', () => openComparison());
}

/**
 * Atualiza o badge de comparação com base na lista atual.
 * @param {string[]} compareList
 */
export function updateCompareBadge(compareList) {
  const badge = document.getElementById('compare-badge');
  const count = document.getElementById('compare-count');

  if (!badge || !count) return;

  const hasItems = compareList.length > 0;
  badge.classList.toggle('hidden', !hasItems);
  count.textContent = String(compareList.length);
  badge.setAttribute('aria-label', `Comparar ${compareList.length} ferramenta${compareList.length !== 1 ? 's' : ''}`);
}
