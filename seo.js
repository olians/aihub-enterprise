/**
 * @module ui/seo
 * @description Geração dinâmica de JSON-LD (Schema.org) para SEO.
 * Atualiza o schema conforme os filtros ativos para melhor indexação.
 */

/**
 * Atualiza o script JSON-LD com as ferramentas filtradas atuais.
 * @param {import('../data/tools.js').Tool[]} tools
 */
export function updateJsonLd(tools) {
  const schemaEl = document.getElementById('seo-schema');
  if (!schemaEl) return;

  const schema = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: 'AI Hub Enterprise — Ferramentas de IA',
    description: 'Comparativo profissional de ferramentas de Inteligência Artificial com score técnico e métricas de performance.',
    numberOfItems: tools.length,
    itemListElement: tools.slice(0, 10).map((t, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      item: {
        '@type': 'SoftwareApplication',
        name: t.name,
        description: t.tagline,
        url: t.url,
        applicationCategory: mapCategory(t.cat),
        offers: {
          '@type': 'Offer',
          price: t.free ? '0' : t.price.replace(/[^0-9.]/g, '') || '0',
          priceCurrency: 'USD',
          availability: 'https://schema.org/OnlineOnly',
        },
        aggregateRating: {
          '@type': 'AggregateRating',
          ratingValue: t.score.toFixed(1),
          bestRating: '10',
          worstRating: '0',
          ratingCount: '1',
        },
      },
    })),
  };

  schemaEl.textContent = JSON.stringify(schema, null, 0);
}

/**
 * Mapeia categoria interna para applicationCategory do Schema.org.
 * @param {string} cat
 * @returns {string}
 */
function mapCategory(cat) {
  const map = {
    video: 'VideoApplication',
    image: 'DesignApplication',
    audio: 'AudioApplication',
    productivity: 'BusinessApplication',
  };
  return map[cat] || 'WebApplication';
}
