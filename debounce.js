/**
 * @module lib/debounce
 * @description Implementação de debounce para otimização de eventos frequentes.
 */

/**
 * Retorna uma versão debounced da função fornecida.
 * A função só será executada após o delay especificado sem novas chamadas.
 *
 * @template {(...args: any[]) => any} T
 * @param {T} fn - Função a ser debounced
 * @param {number} [delay=300] - Delay em milissegundos
 * @returns {T & { cancel: () => void }}
 */
export function debounce(fn, delay = 300) {
  let timer = null;

  const debounced = function (...args) {
    clearTimeout(timer);
    timer = setTimeout(() => {
      fn.apply(this, args);
    }, delay);
  };

  debounced.cancel = () => clearTimeout(timer);

  return debounced;
}
