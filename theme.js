/**
 * @module ui/theme
 * @description Controle do tema claro/escuro com persistência via store.
 */

import { getState, setState } from '../state/store.js';
import { initIcons } from '../lib/icons.js';

/**
 * Inicializa o controle de tema, aplicando o estado persistido e ligando eventos.
 */
export function initTheme() {
  applyTheme(getState().darkMode);

  const btn = document.getElementById('theme-toggle');
  btn?.addEventListener('click', () => {
    const newDarkMode = !getState().darkMode;
    setState({ darkMode: newDarkMode });
    applyTheme(newDarkMode);
  });
}

/**
 * Aplica o tema ao documento e atualiza o ícone do botão.
 * @param {boolean} isDark
 */
export function applyTheme(isDark) {
  document.body.classList.toggle('dark-mode', isDark);

  const icon = document.querySelector('#theme-toggle [data-lucide]');
  if (icon) {
    icon.setAttribute('data-lucide', isDark ? 'moon' : 'sun');
    initIcons();
  }

  // Atualiza meta theme-color para mobile
  const metaTheme = document.querySelector('meta[name="theme-color"]');
  if (metaTheme) {
    metaTheme.setAttribute('content', isDark ? '#0f172a' : '#ffffff');
  }
}
