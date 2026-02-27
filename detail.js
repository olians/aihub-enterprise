/**
 * @module modals/detail
 * @description Modal de detalhes completos de uma ferramenta de IA.
 */

import { openModal, closeModal } from './base.js';
import { getToolById } from '../data/tools.js';
import { sanitize, sanitizeUrl, attr } from '../lib/sanitize.js';

/**
 * Abre o modal de detalhes para a ferramenta com o ID fornecido.
 * @param {string} id
 */
export function openDetail(id) {
  const tool = getToolById(id);
  if (!tool) return;

  const content = buildDetailContent(tool);
  openModal(content, 'modal-title');
}

/**
 * Constrói o HTML do conteúdo do modal de detalhes.
 * @param {import('../data/tools.js').Tool} t
 * @returns {string}
 */
function buildDetailContent(t) {
  const metricLabels = {
    quality: 'Qualidade',
    value: 'Custo-benefício',
    ease: 'Facilidade',
    perf: 'Performance',
  };

  const metricsHTML = Object.entries(t.metrics)
    .map(([key, val]) => `
      <div>
        <div class="flex justify-between text-[11px] font-bold uppercase text-slate-400 mb-2">
          <span>${sanitize(metricLabels[key] || key)}</span>
          <span aria-label="${sanitize(metricLabels[key] || key)}: ${val.toFixed(1)} de 10">${val.toFixed(1)}/10</span>
        </div>
        <div class="score-bar-bg" role="progressbar" aria-valuenow="${val * 10}" aria-valuemin="0" aria-valuemax="100">
          <div class="score-bar-fill bg-[#21808d]" style="width: ${val * 10}%"></div>
        </div>
      </div>
    `)
    .join('');

  const prosHTML = t.pros
    .map((p) => `<li class="text-sm text-emerald-900 flex items-start gap-3"><span aria-hidden="true">✦</span> ${sanitize(p)}</li>`)
    .join('');

  const consHTML = t.cons
    .map((c) => `<li class="text-sm text-rose-900 flex items-start gap-3"><span aria-hidden="true">✦</span> ${sanitize(c)}</li>`)
    .join('');

  return `
    <div class="p-10 md:p-14 overflow-y-auto">
      <div class="flex items-start justify-between mb-12">
        <div class="flex items-center gap-6 md:gap-10">
          <div class="w-20 h-20 md:w-24 md:h-24 bg-teal-50 rounded-[2.5rem] flex items-center justify-center text-[#21808d] shrink-0" aria-hidden="true">
            <i data-lucide="${attr(t.icon)}" class="w-10 h-10 md:w-12 md:h-12"></i>
          </div>
          <div>
            <h2 id="modal-title" class="text-3xl md:text-5xl font-black tracking-tighter mb-1">${sanitize(t.name)}</h2>
            <p class="text-slate-400 font-bold uppercase tracking-widest text-xs md:text-sm">
              ${sanitize(t.company)} · ${sanitize(t.cat.toUpperCase())}
            </p>
          </div>
        </div>
        <button
          onclick="document.getElementById('modal-root').dispatchEvent(new MouseEvent('click'))"
          class="js-modal-close p-4 md:p-5 hover:bg-slate-100 rounded-full transition-colors shrink-0"
          aria-label="Fechar modal"
        >
          <i data-lucide="x" class="w-5 h-5" aria-hidden="true"></i>
        </button>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-3 gap-10 lg:gap-16">
        <!-- Coluna principal -->
        <div class="lg:col-span-2">
          <section class="mb-12" aria-labelledby="detail-tagline-heading">
            <h3 id="detail-tagline-heading" class="text-xl font-bold mb-6">Proposta de Valor Profissional</h3>
            <p class="text-slate-600 text-xl md:text-2xl leading-relaxed italic font-medium">"${sanitize(t.tagline)}"</p>
          </section>

          <div class="grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-10 mb-12">
            <section class="bg-emerald-50 p-8 md:p-10 rounded-[3rem] border border-emerald-100" aria-labelledby="pros-heading">
              <h4 id="pros-heading" class="font-bold text-emerald-800 mb-6 text-xs uppercase tracking-widest">Diferenciais Competitivos</h4>
              <ul class="space-y-4" aria-label="Pontos positivos">
                ${prosHTML}
              </ul>
            </section>
            <section class="bg-rose-50 p-8 md:p-10 rounded-[3rem] border border-rose-100" aria-labelledby="cons-heading">
              <h4 id="cons-heading" class="font-bold text-rose-800 mb-6 text-xs uppercase tracking-widest">Pontos de Atrito</h4>
              <ul class="space-y-4" aria-label="Pontos negativos">
                ${consHTML}
              </ul>
            </section>
          </div>

          <section aria-labelledby="metrics-heading">
            <h3 id="metrics-heading" class="text-xl font-bold mb-8">Análise Multicritério</h3>
            <div class="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-8">
              ${metricsHTML}
            </div>
          </section>
        </div>

        <!-- Coluna lateral -->
        <aside aria-labelledby="specs-heading">
          <div class="bg-slate-50 p-8 md:p-10 rounded-[3rem] border border-slate-100 shadow-inner">
            <h4 id="specs-heading" class="font-bold mb-8 text-slate-800 uppercase tracking-widest text-xs">Especificações</h4>
            <dl class="space-y-6">
              <div class="flex justify-between text-sm">
                <dt class="text-slate-400">Investimento</dt>
                <dd class="font-black">${sanitize(t.price)}</dd>
              </div>
              <div class="flex justify-between text-sm">
                <dt class="text-slate-400">Nível Exigido</dt>
                <dd class="font-black">${sanitize(t.level)}</dd>
              </div>
              <div class="flex justify-between text-sm">
                <dt class="text-slate-400">Suporte PT-BR</dt>
                <dd class="font-black">${t.ptbr ? 'Sim' : 'Não'}</dd>
              </div>
              <div class="flex justify-between text-sm">
                <dt class="text-slate-400">Perfil</dt>
                <dd class="font-black">${sanitize(t.profile || 'Geral')}</dd>
              </div>
              <div class="flex justify-between text-sm">
                <dt class="text-slate-400">Score Geral</dt>
                <dd class="font-black text-[#21808d]">${t.score.toFixed(1)}/10</dd>
              </div>
            </dl>
            <a
              href="${sanitizeUrl(t.url)}"
              target="_blank"
              rel="noopener noreferrer"
              class="mt-10 w-full btn-access flex items-center justify-center gap-2 py-5 rounded-3xl font-bold shadow-xl"
              aria-label="Visitar website oficial de ${attr(t.name)} (abre em nova aba)"
            >
              Visitar Website Oficial
              <i data-lucide="external-link" class="w-4 h-4" aria-hidden="true"></i>
            </a>
          </div>
        </aside>
      </div>
    </div>
  `;
}

export { closeModal };
