/**
 * @module modals/comparison
 * @description Modal de comparação lado a lado de até 3 ferramentas de IA.
 */

import { openModal } from './base.js';
import { getToolById } from '../data/tools.js';
import { getState, toggleCompare } from '../state/store.js';
import { sanitize, sanitizeUrl, attr } from '../lib/sanitize.js';
import { initIcons } from '../lib/icons.js';

/**
 * Abre o modal de comparação com as ferramentas da lista atual.
 */
export function openComparison() {
  const { compareList } = getState();

  if (compareList.length === 0) return;

  const tools = compareList.map((id) => getToolById(id)).filter(Boolean);
  const content = buildComparisonContent(tools);
  openModal(content, 'modal-comparison-title');

  // Liga eventos de remoção após renderização
  bindComparisonEvents();
}

/**
 * Constrói o HTML do modal de comparação.
 * @param {import('../data/tools.js').Tool[]} tools
 * @returns {string}
 */
function buildComparisonContent(tools) {
  const rows = [
    { label: 'Score Geral', render: (t) => `<span class="font-black text-3xl text-[#21808d]">${t.score.toFixed(1)}</span>` },
    { label: 'Qualidade', render: (t) => `<span class="font-bold text-lg">${t.metrics.quality}/10</span>` },
    { label: 'Custo-Benefício', render: (t) => `<span class="font-bold text-lg">${t.metrics.value}/10</span>` },
    { label: 'Facilidade', render: (t) => `<span class="font-bold text-lg">${t.metrics.ease}/10</span>` },
    { label: 'Performance', render: (t) => `<span class="font-bold text-lg">${t.metrics.perf}/10</span>` },
    { label: 'Investimento', render: (t) => `<span class="text-xs font-bold">${sanitize(t.price)}</span>` },
    { label: 'Suporte PT-BR', render: (t) => `<span class="font-bold">${t.ptbr ? '✓ Sim' : '✗ Não'}</span>` },
    { label: 'Nível', render: (t) => `<span class="font-bold text-sm">${sanitize(t.level)}</span>` },
    { label: 'Perfil', render: (t) => `<span class="font-bold text-xs">${sanitize(t.profile)}</span>` },
  ];

  const headerCells = tools.map((t) => `
    <th class="p-6 border-b-2 border-slate-100 text-center" scope="col">
      <div class="flex flex-col items-center gap-3">
        <div class="w-12 h-12 bg-slate-50 rounded-2xl flex items-center justify-center text-[#21808d]" aria-hidden="true">
          <i data-lucide="${attr(t.icon)}" class="w-6 h-6"></i>
        </div>
        <span class="font-black text-lg">${sanitize(t.name)}</span>
        <button
          class="js-remove-compare text-[9px] text-red-500 font-bold uppercase hover:underline"
          data-id="${attr(t.id)}"
          aria-label="Remover ${attr(t.name)} da comparação"
        >
          Remover
        </button>
      </div>
    </th>
  `).join('');

  const bodyRows = rows.map((row) => `
    <tr class="hover:bg-slate-50/30 transition-colors">
      <td class="p-6 md:p-8 border-b border-slate-50 font-black text-[#13343b] text-center bg-slate-50/50 text-sm" scope="row">
        ${sanitize(row.label)}
      </td>
      ${tools.map((t) => `
        <td class="p-6 md:p-8 border-b border-slate-50 text-center">
          ${row.render(t)}
        </td>
      `).join('')}
    </tr>
  `).join('');

  const accessLinks = tools.map((t) => `
    <td class="p-6 text-center">
      <a
        href="${sanitizeUrl(t.url)}"
        target="_blank"
        rel="noopener noreferrer"
        class="btn-access inline-flex items-center gap-2 px-6 py-3 rounded-2xl font-bold text-sm"
        aria-label="Aceder ${attr(t.name)} (abre em nova aba)"
      >
        Aceder <i data-lucide="external-link" class="w-3 h-3" aria-hidden="true"></i>
      </a>
    </td>
  `).join('');

  return `
    <div class="p-8 md:p-14 flex flex-col h-full">
      <div class="flex justify-between items-center mb-10 md:mb-12">
        <h2 id="modal-comparison-title" class="text-3xl md:text-4xl font-black tracking-tighter">
          Comparativo de Mercado
        </h2>
        <button
          class="js-modal-close p-4 md:p-5 hover:bg-slate-100 rounded-full transition-colors"
          aria-label="Fechar comparativo"
        >
          <i data-lucide="x" class="w-5 h-5" aria-hidden="true"></i>
        </button>
      </div>

      <div class="overflow-x-auto no-scrollbar pb-10 flex-1">
        <table class="w-full text-left" aria-label="Comparativo de ferramentas de IA">
          <thead>
            <tr>
              <th class="p-6 border-b-2 border-slate-100 font-black text-slate-400 uppercase text-[10px] tracking-widest w-40 text-center bg-slate-50/50 rounded-tl-3xl" scope="col">
                Atributo
              </th>
              ${headerCells}
            </tr>
          </thead>
          <tbody>
            ${bodyRows}
            <tr>
              <td class="p-6 bg-slate-50/50 rounded-bl-3xl"></td>
              ${accessLinks}
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  `;
}

/**
 * Liga eventos de remoção e fechamento após renderização do modal.
 */
function bindComparisonEvents() {
  // Botão fechar
  document.querySelectorAll('.js-modal-close').forEach((btn) => {
    btn.addEventListener('click', () => {
      const root = document.getElementById('modal-root');
      root?.dispatchEvent(new MouseEvent('click'));
    });
  });

  // Botões de remoção de ferramentas
  document.querySelectorAll('.js-remove-compare').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.id;
      toggleCompare(id);

      // Reabre o modal se ainda houver itens
      const { compareList } = getState();
      if (compareList.length > 0) {
        openComparison();
      } else {
        const root = document.getElementById('modal-root');
        root?.dispatchEvent(new MouseEvent('click'));
      }
    });
  });

  initIcons();
}
