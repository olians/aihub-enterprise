/**
 * @module lib/icons
 * @description Wrapper para inicialização de ícones Lucide.
 * Garante que os ícones sejam renderizados após atualizações do DOM.
 */

/**
 * Inicializa todos os ícones Lucide no documento.
 * Deve ser chamado após cada atualização de DOM que insira elementos com data-lucide.
 */
export function initIcons() {
  if (window.lucide) {
    window.lucide.createIcons();
  }
}

/**
 * Inicializa ícones dentro de um elemento específico.
 * @param {HTMLElement} container
 */
export function initIconsIn(container) {
  if (window.lucide && container) {
    window.lucide.createIcons({ nodes: container.querySelectorAll('[data-lucide]') });
  }
}
