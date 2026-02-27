/**
 * @module modals/base
 * @description Módulo base para abertura e fechamento de modais com acessibilidade.
 * Implementa focus trap, gestão de aria-hidden e fechamento por ESC/backdrop.
 */

import { initIcons } from '../lib/icons.js';

/** @type {HTMLElement|null} */
let modalRoot = null;
/** @type {HTMLElement|null} */
let previouslyFocused = null;

/**
 * Inicializa o módulo de modais, ligando eventos globais.
 */
export function initModals() {
  modalRoot = document.getElementById('modal-root');

  // Fecha ao clicar no backdrop
  modalRoot?.addEventListener('click', (e) => {
    if (e.target === modalRoot) closeModal();
  });

  // Fecha ao pressionar ESC
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !modalRoot?.classList.contains('hidden')) {
      closeModal();
    }
  });
}

/**
 * Abre o modal com o conteúdo HTML fornecido.
 * @param {string} contentHTML - HTML sanitizado do conteúdo do modal
 * @param {string} [labelledBy] - ID do elemento que serve como título do modal
 */
export function openModal(contentHTML, labelledBy = 'modal-title') {
  if (!modalRoot) return;

  // Salva o foco atual para restaurar ao fechar
  previouslyFocused = document.activeElement;

  modalRoot.innerHTML = `
    <div
      class="bg-white w-full max-w-5xl max-h-[95vh] rounded-[3.5rem] shadow-2xl overflow-hidden animate-fade flex flex-col"
      role="dialog"
      aria-modal="true"
      aria-labelledby="${labelledBy}"
      id="modal-inner"
    >
      ${contentHTML}
    </div>
  `;

  modalRoot.classList.remove('hidden');
  document.body.style.overflow = 'hidden';
  document.body.setAttribute('aria-hidden', 'false');

  initIcons();
  trapFocus(modalRoot);
}

/**
 * Fecha o modal ativo.
 */
export function closeModal() {
  if (!modalRoot) return;

  modalRoot.classList.add('hidden');
  modalRoot.innerHTML = '';
  document.body.style.overflow = '';

  // Restaura o foco para o elemento anterior
  if (previouslyFocused && typeof previouslyFocused.focus === 'function') {
    previouslyFocused.focus();
  }
  previouslyFocused = null;
}

/**
 * Implementa focus trap dentro do modal para acessibilidade.
 * @param {HTMLElement} container
 */
function trapFocus(container) {
  const focusableSelectors = [
    'a[href]',
    'button:not([disabled])',
    'input:not([disabled])',
    'select:not([disabled])',
    'textarea:not([disabled])',
    '[tabindex]:not([tabindex="-1"])',
  ].join(', ');

  const focusableElements = Array.from(container.querySelectorAll(focusableSelectors));
  if (focusableElements.length === 0) return;

  const first = focusableElements[0];
  const last = focusableElements[focusableElements.length - 1];

  // Foca o primeiro elemento do modal
  requestAnimationFrame(() => first.focus());

  container.addEventListener('keydown', (e) => {
    if (e.key !== 'Tab') return;

    if (e.shiftKey) {
      if (document.activeElement === first) {
        e.preventDefault();
        last.focus();
      }
    } else {
      if (document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
  });
}
