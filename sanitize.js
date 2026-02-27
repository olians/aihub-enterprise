/**
 * @module lib/sanitize
 * @description Utilitários de sanitização para uso seguro com innerHTML.
 */

/**
 * Sanitiza uma string para uso seguro em innerHTML.
 * Converte caracteres especiais HTML em entidades.
 * @param {string|number} value
 * @returns {string}
 */
export function sanitize(value) {
  if (value === null || value === undefined) return '';
  const str = String(value);
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}

/**
 * Sanitiza uma URL para uso seguro em atributos href/src.
 * Permite apenas protocolos http, https e mailto.
 * @param {string} url
 * @returns {string}
 */
export function sanitizeUrl(url) {
  if (!url) return '#';
  try {
    const parsed = new URL(url);
    if (['http:', 'https:', 'mailto:'].includes(parsed.protocol)) {
      return parsed.href;
    }
  } catch {
    // URL inválida
  }
  return '#';
}

/**
 * Escapa atributos HTML para uso em strings de template.
 * @param {string|number} value
 * @returns {string}
 */
export function attr(value) {
  return sanitize(value).replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}
