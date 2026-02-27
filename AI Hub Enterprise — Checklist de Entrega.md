# AI Hub Enterprise — Checklist de Entrega

## Arquitetura Modular

```
ai-hub-enterprise/
├── index.html                    ← HTML semântico, sem lógica inline
├── vite.config.js                ← Configuração Vite 7 (allowedHosts, host, port)
├── package.json                  ← Scripts: dev, build, preview
└── src/
    ├── main.js                   ← Orquestrador: inicializa módulos + ciclo reativo
    ├── style.css                 ← CSS nativo completo (tokens, dark mode, componentes)
    ├── data/
    │   └── tools.js              ← 28 ferramentas normalizadas com slug, ícone, métricas
    ├── state/
    │   └── store.js              ← Store reativo: getState / setState / subscribe + localStorage
    ├── lib/
    │   ├── debounce.js           ← Utilitário de debounce genérico
    │   ├── filter.js             ← Lógica de filtragem e ordenação
    │   ├── icons.js              ← Wrapper Lucide Icons (inicialização segura)
    │   └── sanitize.js           ← Sanitização de HTML, URLs e atributos
    ├── ui/
    │   ├── cards.js              ← Renderização do grid de cards
    │   ├── compareBadge.js       ← Badge de comparação no header
    │   ├── filters.js            ← Tabs de categoria + controles de filtro
    │   ├── search.js             ← Input de busca com debounce (300ms)
    │   ├── seo.js                ← JSON-LD dinâmico (Schema.org ItemList)
    │   └── theme.js              ← Dark mode persistente
    └── modals/
        ├── base.js               ← Sistema base de modais (focus trap, ESC, aria)
        ├── detail.js             ← Modal de detalhes da ferramenta
        └── comparison.js         ← Modal de comparação side-by-side (até 3 itens)
```

---

## Checklist de Funcionalidades

### Arquitetura
- [x] Projeto Vite 7 + Vanilla JS ES Modules
- [x] Estrutura modular: `/data`, `/state`, `/ui`, `/modals`, `/lib`
- [x] Zero lógica inline no HTML
- [x] Nenhum arquivo morto ou desconectado (verificado via grep de imports)
- [x] `npm install` → `npm run dev` → `npm run build` funcionando

### Dados
- [x] 28 ferramentas normalizadas em `tools.js`
- [x] Slug único por ferramenta (ex: `chatgpt-5`, `kling-ai`)
- [x] Ícone Lucide por ferramenta
- [x] Métricas: score, qualidade, custo-benefício, facilidade, performance
- [x] Categorias: Vídeo, Imagem, Áudio, Produtividade

### Estado (Store)
- [x] `getState()` — leitura do estado atual
- [x] `setState(partial)` — atualização parcial + notificação de subscribers
- [x] `subscribe(fn)` — inscrição reativa com unsubscribe
- [x] Persistência automática no `localStorage` (chave: `aihub_enterprise_state`)
- [x] Hidratação do estado ao carregar a página

### Busca
- [x] Input com debounce de 300ms
- [x] Busca por nome, empresa, tags e perfil
- [x] Normalização de acentos (NFD)
- [x] Indicador de filtros ativos

### Filtros
- [x] Tabs de categoria (Todas, Vídeo, Imagem, Áudio, Produtividade)
- [x] Toggle PT-BR (aria-pressed)
- [x] Toggle Gratuitas (aria-pressed)
- [x] Botão limpar filtros
- [x] Indicador visual de filtros ativos

### Ordenação
- [x] Melhor Score (padrão)
- [x] A-Z (nome)
- [x] Melhor Custo-Benefício

### Comparação
- [x] Limite de 3 itens
- [x] Badge no header com contador (aria-live)
- [x] Cards destacados quando selecionados
- [x] Modal de comparação side-by-side com tabela
- [x] Botão remover individual dentro do modal
- [x] Persistência da lista de comparação no localStorage

### Modal de Detalhes
- [x] Ícone, nome, empresa, categoria
- [x] Proposta de valor
- [x] Diferenciais competitivos e pontos de atrito
- [x] Especificações (investimento, nível, PT-BR, perfil)
- [x] Score geral destacado
- [x] Análise multicritério com barras de progresso
- [x] Link para website oficial

### Dark Mode
- [x] Toggle com ícone sun/moon
- [x] Aplicado via classe `dark-mode` no `<body>`
- [x] CSS tokens (`--bg`, `--surface`, `--border`, `--text-main`, `--text-muted`)
- [x] Persistência no localStorage

### SEO
- [x] JSON-LD dinâmico (`Schema.org/ItemList`)
- [x] Atualizado a cada mudança de filtro
- [x] Open Graph e Twitter Card no HTML
- [x] `lang="pt-BR"` no `<html>`

### Acessibilidade
- [x] `role="banner"`, `role="main"`, `role="region"` nos elementos semânticos
- [x] `aria-label` em todos os botões interativos
- [x] `aria-pressed` nos toggles de filtro
- [x] `aria-live="polite"` no grid e indicadores
- [x] Focus trap no modal (Tab / Shift+Tab circulares)
- [x] Fechar modal com `Escape`
- [x] `sr-only` para textos de acessibilidade
- [x] `:focus-visible` com outline visível

### Segurança
- [x] Sanitização de HTML antes de `innerHTML` (função `sanitize()`)
- [x] Sanitização de URLs antes de `href` (função `sanitizeUrl()`)
- [x] Sanitização de atributos HTML (função `attr()`)
- [x] Nenhum `eval()` ou `innerHTML` com dados não sanitizados

### Build
- [x] `npm run build` → 19 módulos transformados, sem erros
- [x] Bundle JS: ~34KB (gzip: ~10KB)
- [x] Bundle CSS: ~4KB (gzip: ~1.7KB)
- [x] `vite.config.js` configurado corretamente

---

## Comandos

```bash
# Instalar dependências
npm install

# Servidor de desenvolvimento (http://localhost:5173)
npm run dev

# Build de produção (gera /dist)
npm run build

# Preview do build de produção
npm run preview
```

---

## Notas Técnicas

**Store Reativo:** Implementação simples de pub/sub sem dependências externas. O `setState` faz merge parcial do estado, persiste no localStorage e notifica todos os subscribers. O `main.js` se inscreve uma única vez e delega a renderização para cada módulo de UI.

**Sanitização:** Toda string de dados externos é passada por `sanitize()` (escapa `<>&"'`) antes de ser inserida via `innerHTML`. URLs são validadas para aceitar apenas `http://`, `https://` e `mailto:`.

**Debounce:** Implementação manual com `setTimeout`/`clearTimeout`. O input de busca aguarda 300ms após o último keystroke antes de atualizar o estado.

**Ícones Lucide:** Chamada a `lucide.createIcons()` após cada renderização dinâmica, garantindo que novos ícones injetados via `innerHTML` sejam inicializados corretamente.

**Focus Trap:** O modal captura `Tab` e `Shift+Tab`, circulando entre os elementos focáveis dentro do modal. O foco é restaurado ao elemento que abriu o modal ao fechar.
