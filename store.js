/**
 * @module state/store
 * @description Store reativo simples com padrão pub/sub.
 * Fornece getState, setState e subscribe para gerenciamento de estado global.
 */

const STORAGE_KEY = 'aihub_enterprise_state';

/** @typedef {Object} AppState
 * @property {string} filter - Categoria ativa ('all' | 'video' | 'image' | 'audio' | 'productivity')
 * @property {string} search - Termo de busca atual
 * @property {string} sort - Critério de ordenação ('score_desc' | 'name_asc' | 'value_desc')
 * @property {boolean} ptbrOnly - Filtro de suporte PT-BR
 * @property {boolean} freeOnly - Filtro de ferramentas gratuitas
 * @property {string[]} compareList - IDs das ferramentas em comparação (máx. 3)
 * @property {boolean} darkMode - Estado do tema escuro
 */

/** @type {AppState} */
const DEFAULT_STATE = {
  filter: 'all',
  search: '',
  sort: 'score_desc',
  ptbrOnly: false,
  freeOnly: false,
  compareList: [],
  darkMode: false,
};

/**
 * Carrega o estado persistido do localStorage.
 * @returns {AppState}
 */
function loadPersistedState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...DEFAULT_STATE };
    const parsed = JSON.parse(raw);
    // Mescla com defaults para garantir que novos campos existam
    return { ...DEFAULT_STATE, ...parsed };
  } catch {
    return { ...DEFAULT_STATE };
  }
}

/**
 * Persiste o estado atual no localStorage.
 * @param {AppState} state
 */
function persistState(state) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Silencia erros de quota ou modo privado
  }
}

// Estado interno
let _state = loadPersistedState();

// Lista de subscribers
/** @type {Set<Function>} */
const _subscribers = new Set();

/**
 * Retorna uma cópia imutável do estado atual.
 * @returns {Readonly<AppState>}
 */
export function getState() {
  return Object.freeze({ ..._state });
}

/**
 * Atualiza o estado com um patch parcial, persiste e notifica subscribers.
 * @param {Partial<AppState>} patch
 */
export function setState(patch) {
  _state = { ..._state, ...patch };
  persistState(_state);
  _notify();
}

/**
 * Registra um subscriber que será chamado a cada mudança de estado.
 * @param {Function} fn - Callback que recebe o novo estado
 * @returns {Function} Função de unsubscribe
 */
export function subscribe(fn) {
  _subscribers.add(fn);
  return () => _subscribers.delete(fn);
}

/**
 * Notifica todos os subscribers com o estado atual.
 */
function _notify() {
  const snapshot = getState();
  _subscribers.forEach((fn) => fn(snapshot));
}

/**
 * Reseta filtros de busca/categoria sem afetar preferências de tema.
 */
export function resetFilters() {
  setState({
    filter: 'all',
    search: '',
    ptbrOnly: false,
    freeOnly: false,
  });
}

/**
 * Alterna um campo booleano do estado.
 * @param {'ptbrOnly'|'freeOnly'|'darkMode'} key
 */
export function toggleBoolean(key) {
  setState({ [key]: !_state[key] });
}

/**
 * Adiciona ou remove uma ferramenta da lista de comparação.
 * Máximo de 3 itens. Retorna false se o limite foi atingido.
 * @param {string} id
 * @returns {boolean} true se a operação foi bem-sucedida
 */
export function toggleCompare(id) {
  const list = [..._state.compareList];
  const idx = list.indexOf(id);

  if (idx > -1) {
    list.splice(idx, 1);
    setState({ compareList: list });
    return true;
  }

  if (list.length >= 3) {
    return false;
  }

  list.push(id);
  setState({ compareList: list });
  return true;
}
