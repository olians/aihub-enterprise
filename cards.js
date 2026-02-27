/**
 * @module ui/cards
 * @description Renderização dos cards de ferramentas no grid principal.
 */

import { sanitize, sanitizeUrl, attr } from '../lib/sanitize.js';
import { initIcons } from '../lib/icons.js';
import { getFilteredTools, getActiveFilterLabels } from '../lib/filter.js';
import { getState } from '../state/store.js';
import { openDetail } from '../modals/detail.js';
import { toggleCompare } from '../state/store.js';

/** @type {HTMLElement|null} */
let gridEl = null;
/** @type {HTMLElement|null} */
let emptyEl = null;

/**
 * Inicializa o módulo de cards, ligando referências ao DOM.
 */
export function initCards() {
  gridEl = document.getElementById('main-grid');
  emptyEl = document.getElementById('empty-state');
}

/**
 * Renderiza o grid de cards com base no estado atual.
 * @param {import('../state/store.js').AppState} state
 */
export function renderCards(state) {
  if (!gridEl || !emptyEl) return;

  const tools = getFilteredTools(state);

  renderFilterIndicator(state);

  if (tools.length === 0) {
    gridEl.innerHTML = '';
    emptyEl.classList.remove('hidden');
    return;
  }

  emptyEl.classList.add('hidden');
  gridEl.innerHTML = tools.map((t) => createCardHTML(t, state.compareList)).join('');
  bindCardEvents(tools);
  initIcons();
}

/**
 * Gera o HTML de um card de ferramenta.
 * @param {import('../data/tools.js').Tool} t
 * @param {string[]} compareList
 * @returns {string}
 */
function createCardHTML(t, compareList) {
  const inCompare = compareList.includes(t.id);
  const scorePerc = t.score * 10;
  const isElite = t.score >= 9.5;

  return `
    <article
      class="enterprise-card group p-8 h-full flex flex-col animate-fade"
      data-tool-id="${attr(t.id)}"
    >
      <div class="flex justify-between items-start mb-8">
        <div class="w-16 h-16 bg-slate-50 border border-slate-100 rounded-3xl flex items-center justify-center text-[#21808d] group-hover:scale-110 transition-transform">
          <i data-lucide="${attr(t.icon)}" class="w-8 h-8" aria-hidden="true"></i>
        </div>
        <div class="flex flex-col items-end gap-2">
          ${isElite ? '<span class="badge-elite text-[10px] font-black text-white px-3 py-1 rounded-full uppercase tracking-widest" aria-label="Ferramenta Elite">Elite</span>' : ''}
          ${t.ptbr ? '<span class="bg-blue-50 text-blue-600 text-[9px] font-bold px-2 py-0.5 rounded uppercase" aria-label="Suporte PT-BR">PT-BR</span>' : ''}
        </div>
      </div>

      <div class="cursor-pointer flex-grow js-card-detail" data-id="${attr(t.id)}" role="button" tabindex="0" aria-label="Ver detalhes de ${attr(t.name)}">
        <h3 class="text-2xl font-black mb-1 group-hover:text-[#21808d] transition-colors">${sanitize(t.name)}</h3>
        <p class="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-4">${sanitize(t.company)}</p>
        <p class="text-slate-500 text-sm leading-relaxed mb-8 line-clamp-3">${sanitize(t.tagline)}</p>
      </div>

      <div class="mt-auto">
        <div class="flex items-center justify-between text-[11px] font-bold uppercase tracking-tighter text-slate-400 mb-2">
          <span>Performance Score</span>
          <span class="text-[#21808d]" aria-label="Score: ${t.score.toFixed(1)} de 10">${t.score.toFixed(1)}/10</span>
        </div>
        <div class="score-bar-bg mb-8" role="progressbar" aria-valuenow="${scorePerc}" aria-valuemin="0" aria-valuemax="100">
          <div class="score-bar-fill bg-[#21808d]" style="width: ${scorePerc}%"></div>
        </div>
        <div class="flex gap-3">
          <a
            href="${sanitizeUrl(t.url)}"
            target="_blank"
            rel="noopener noreferrer"
            class="flex-[3] btn-access flex items-center justify-center gap-2 py-4 rounded-2xl font-bold text-sm"
            aria-label="Aceder ${sanitize(t.name)} (abre em nova aba)"
          >
            Aceder <i data-lucide="external-link" class="w-4 h-4" aria-hidden="true"></i>
          </a>
          <button
            class="flex-1 border border-slate-200 rounded-2xl flex items-center justify-center transition-all js-compare-btn ${inCompare ? 'bg-indigo-50 border-indigo-200 text-indigo-600' : 'hover:bg-slate-50'}"
            data-id="${attr(t.id)}"
            aria-label="${inCompare ? 'Remover da comparação' : 'Adicionar à comparação'}: ${attr(t.name)}"
            aria-pressed="${inCompare}"
          >
            <i data-lucide="${inCompare ? 'check-circle' : 'layers'}" class="w-5 h-5" aria-hidden="true"></i>
          </button>
        </div>
      </div>
    </article>
  `;
}

/**
 * Liga eventos de clique nos cards após renderização.
 * @param {import('../data/tools.js').Tool[]} tools
 */
function bindCardEvents(tools) {
  // Detalhes do card
  gridEl.querySelectorAll('.js-card-detail').forEach((el) => {
    el.addEventListener('click', () => openDetail(el.dataset.id));
    el.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        openDetail(el.dataset.id);
      }
    });
  });

  // Botão de comparação
  gridEl.querySelectorAll('.js-compare-btn').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const id = btn.dataset.id;
      const success = toggleCompare(id);
      if (!success) {
        showCompareLimit();
      }
    });
  });
}

/**
 * Renderiza o indicador de filtros ativos.
 * @param {import('../state/store.js').AppState} state
 */
function renderFilterIndicator(state) {
  const ind = document.getElementById('filter-indicator');
  const list = document.getElementById('active-list');
  if (!ind || !list) return;

  const labels = getActiveFilterLabels(state);
  if (labels.length > 0) {
    ind.classList.remove('hidden');
    list.textContent = labels.join(' + ');
  } else {
    ind.classList.add('hidden');
  }
}

/**
 * Exibe notificação de limite de comparação atingido.
 */
function showCompareLimit() {
  const toast = document.createElement('div');
  toast.className = 'fixed bottom-6 left-1/2 -translate-x-1/2 z-[300] bg-slate-800 text-white text-sm font-bold px-6 py-4 rounded-2xl shadow-2xl animate-fade';
  toast.setAttribute('role', 'alert');
  toast.textContent = 'Comparativo limitado a 3 ferramentas.';
  document.body.appendChild(toast);
  setTimeout(() => toast.remove(), 3000);
}
