/**
 * @module ui/search
 * @description Módulo de busca com debounce para otimização de performance.
 */

import { setState, getState } from '../state/store.js';
import { debounce } from '../lib/debounce.js';

/** Delay do debounce em milissegundos */
const DEBOUNCE_DELAY = 300;

/**
 * Inicializa o módulo de busca, ligando o input ao estado com debounce.
 */
export function initSearch() {
  const input = document.getElementById('search-input');
  if (!input) return;

  // Sincroniza o valor do input com o estado persistido
  input.value = getState().search;

  const debouncedSearch = debounce((value) => {
    setState({ search: value });
  }, DEBOUNCE_DELAY);

  input.addEventListener('input', (e) => {
    debouncedSearch(e.target.value);
  });

  // Limpa busca ao pressionar Escape dentro do input
  input.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      input.value = '';
      debouncedSearch.cancel();
      setState({ search: '' });
      input.blur();
    }
  });
}

/**
 * Atualiza o valor do input de busca sem disparar o evento.
 * Usado quando o estado é resetado externamente.
 * @param {string} value
 */
export function syncSearchInput(value) {
  const input = document.getElementById('search-input');
  if (input && input.value !== value) {
    input.value = value;
  }
}
