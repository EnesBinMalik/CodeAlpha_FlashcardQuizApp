/**
 * CodeAlpha Flashcard Quiz App — application controller.
 *
 * A single immutable-ish state object drives four render targets
 * (chrome, category chips, study stage, deck index). Flipping the card is the
 * only interaction that patches the DOM in place, because rebuilding the card
 * would interrupt the 3D transform.
 *
 * Author: Enes Öztürk
 */

import { DIFFICULTY_LEVELS, STARTER_CATEGORIES, validateDeckImport } from './data.js';
import {
  exportDeckAsJson,
  loadFlashcardsFromStorage,
  loadThemePreference,
  resetFlashcardsToDefaults,
  saveFlashcardsToStorage,
  saveThemePreference,
} from './storage.js';

/* -------------------------------------------------------------------------
   Icon set (Lucide outline geometry, inlined to keep the app dependency-free)
   ------------------------------------------------------------------------- */

const ICON_PATHS = {
  plus: '<path d="M5 12h14"/><path d="M12 5v14"/>',
  moon: '<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/>',
  sun:
    '<circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/>' +
    '<path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/>' +
    '<path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/>' +
    '<path d="m19.07 4.93-1.41 1.41"/>',
  shuffle:
    '<path d="M2 18h1.4c1.3 0 2.5-.6 3.3-1.7l6.1-8.6c.8-1.1 2-1.7 3.3-1.7H22"/>' +
    '<path d="m18 2 4 4-4 4"/><path d="M2 6h1.9c1.5 0 2.9.9 3.6 2.2"/>' +
    '<path d="M22 18h-5.9c-1.3 0-2.6-.7-3.3-1.8l-.5-.8"/><path d="m18 14 4 4-4 4"/>',
  upload:
    '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>' +
    '<path d="m7 8 5-5 5 5"/><path d="M12 3v12"/>',
  download:
    '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>' +
    '<path d="m7 10 5 5 5-5"/><path d="M12 15V3"/>',
  pencil:
    '<path d="M21.17 6.81a1 1 0 0 0-3.98-3.98L3.84 16.17a2 2 0 0 0-.5.83l-1.32 4.35a.5.5 0 0 0 .62.62l4.35-1.32a2 2 0 0 0 .83-.5z"/>' +
    '<path d="m15 5 4 4"/>',
  trash:
    '<path d="M3 6h18"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"/>' +
    '<path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>' +
    '<path d="M10 11v6"/><path d="M14 11v6"/>',
  chevronLeft: '<path d="m15 18-6-6 6-6"/>',
  chevronRight: '<path d="m9 18 6-6-6-6"/>',
  eye:
    '<path d="M2.06 12.35a1 1 0 0 1 0-.7 10.75 10.75 0 0 1 19.88 0 1 1 0 0 1 0 .7 10.75 10.75 0 0 1-19.88 0"/>' +
    '<circle cx="12" cy="12" r="3"/>',
  eyeOff:
    '<path d="M10.73 5.08a10.74 10.74 0 0 1 11.21 6.57 1 1 0 0 1 0 .7 10.75 10.75 0 0 1-1.45 2.49"/>' +
    '<path d="M14.08 14.16a3 3 0 0 1-4.24-4.24"/>' +
    '<path d="M17.48 17.5a10.75 10.75 0 0 1-15.42-5.15 1 1 0 0 1 0-.7 10.75 10.75 0 0 1 4.45-5.14"/>' +
    '<path d="m2 2 20 20"/>',
  checkCircle: '<circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/>',
  rotate:
    '<path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/>',
  x: '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
  alert:
    '<path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3"/>' +
    '<path d="M12 9v4"/><path d="M12 17h.01"/>',
  layers:
    '<path d="m12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83Z"/>' +
    '<path d="m6.08 9.5-3.5 1.6a1 1 0 0 0 0 1.81l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9a1 1 0 0 0 0-1.83l-3.5-1.59"/>' +
    '<path d="m6.08 14.5-3.5 1.6a1 1 0 0 0 0 1.81l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9a1 1 0 0 0 0-1.83l-3.5-1.59"/>',
};

/**
 * @param {keyof typeof ICON_PATHS} name
 * @param {string} [extraClass]
 * @returns {string}
 */
function icon(name, extraClass = '') {
  const cls = extraClass ? `icon ${extraClass}` : 'icon';
  return `<svg class="${cls}" viewBox="0 0 24 24" aria-hidden="true">${ICON_PATHS[name]}</svg>`;
}

/**
 * Escapes untrusted text before it is interpolated into an HTML template.
 * @param {unknown} value
 * @returns {string}
 */
function esc(value) {
  return String(value ?? '').replace(
    /[&<>"']/g,
    (char) =>
      ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char] ?? char
  );
}

/* -------------------------------------------------------------------------
   DOM references
   ------------------------------------------------------------------------- */

const dom = {
  html: document.documentElement,
  body: document.body,
  navStudy: /** @type {HTMLButtonElement} */ (document.getElementById('nav-study')),
  navLibrary: /** @type {HTMLButtonElement} */ (document.getElementById('nav-library')),
  addCardBtn: /** @type {HTMLButtonElement} */ (document.getElementById('add-card-btn')),
  fileInput: /** @type {HTMLInputElement} */ (document.getElementById('file-input')),
  modeStudy: /** @type {HTMLButtonElement} */ (document.getElementById('mode-study')),
  modeQuiz: /** @type {HTMLButtonElement} */ (document.getElementById('mode-quiz')),
  shuffleBtn: /** @type {HTMLButtonElement} */ (document.getElementById('shuffle-btn')),
  themeToggle: /** @type {HTMLButtonElement} */ (document.getElementById('theme-toggle')),
  themeIcon: /** @type {HTMLElement} */ (document.getElementById('theme-icon')),
  themeLabel: /** @type {HTMLElement} */ (document.getElementById('theme-label')),
  categoryChips: /** @type {HTMLElement} */ (document.getElementById('category-chips')),
  quizFilter: /** @type {HTMLButtonElement} */ (document.getElementById('quiz-filter')),
  difficulty: /** @type {HTMLSelectElement} */ (document.getElementById('difficulty-filter')),
  search: /** @type {HTMLInputElement} */ (document.getElementById('search-input')),
  noticeRegion: /** @type {HTMLElement} */ (document.getElementById('notice-region')),
  stage: /** @type {HTMLElement} */ (document.getElementById('study-stage')),
  library: /** @type {HTMLElement} */ (document.getElementById('library')),
  modalRoot: /** @type {HTMLElement} */ (document.getElementById('modal-root')),
};

/* -------------------------------------------------------------------------
   State
   ------------------------------------------------------------------------- */

const state = {
  /** @type {import('./data.js').Flashcard[]} */
  cards: loadFlashcardsFromStorage(),
  /** @type {import('./storage.js').ThemePreference} */
  theme: loadThemePreference(),
  /** @type {'study' | 'library'} */
  activeSection: 'study',
  /** @type {'study' | 'quiz'} */
  studyMode: 'study',
  /** @type {string} */
  selectedCategory: 'All',
  /** @type {'All' | import('./data.js').DifficultyLevel} */
  selectedDifficulty: 'All',
  /** @type {string} */
  searchQuery: '',
  /** @type {boolean} */
  quizOnlyReview: false,
  /** @type {number} */
  currentIndex: 0,
  /** @type {boolean} */
  isFlipped: false,
  /** @type {{ type: 'success' | 'error', message: string } | null} */
  notice: null,
  /**
   * @type {null | {
   *   mode: 'create' | 'edit',
   *   cardId: string | null,
   *   difficulty: import('./data.js').DifficultyLevel
   * }}
   */
  modal: null,
  /** @type {null | { type: 'delete' | 'reset', cardId: string | null }} */
  confirm: null,
};

/* -------------------------------------------------------------------------
   Derived selectors
   ------------------------------------------------------------------------- */

/** @returns {{ name: string, count: number }[]} */
function getCategories() {
  /** @type {Map<string, number>} */
  const counts = new Map();
  for (const card of state.cards) {
    counts.set(card.category, (counts.get(card.category) ?? 0) + 1);
  }
  return [...counts.entries()]
    .sort((a, b) => a[0].localeCompare(b[0]))
    .map(([name, count]) => ({ name, count }));
}

/** @returns {import('./data.js').Flashcard[]} */
function getFilteredCards() {
  const query = state.searchQuery.trim().toLowerCase();
  return state.cards.filter((card) => {
    if (state.selectedCategory !== 'All' && card.category !== state.selectedCategory) return false;
    if (state.selectedDifficulty !== 'All' && card.difficulty !== state.selectedDifficulty) {
      return false;
    }
    if (state.studyMode === 'quiz' && state.quizOnlyReview && card.mastery === 'mastered') {
      return false;
    }
    if (query.length > 0) {
      const haystack = `${card.question} ${card.answer} ${card.category}`.toLowerCase();
      if (!haystack.includes(query)) return false;
    }
    return true;
  });
}

/**
 * Keeps the cursor inside the visible deck after filtering, deleting or
 * grading cards.
 * @param {number} total
 */
function clampIndex(total) {
  if (total === 0) {
    state.currentIndex = 0;
    state.isFlipped = false;
    return;
  }
  if (state.currentIndex > total - 1) {
    state.currentIndex = total - 1;
    state.isFlipped = false;
  }
  if (state.currentIndex < 0) state.currentIndex = 0;
}

function persist() {
  saveFlashcardsToStorage(state.cards);
}

/**
 * @param {'success' | 'error'} type
 * @param {string} message
 */
function notify(type, message) {
  state.notice = { type, message };
  renderNotice();
}

function resetFilters() {
  state.selectedCategory = 'All';
  state.selectedDifficulty = 'All';
  state.searchQuery = '';
  state.quizOnlyReview = false;
  state.currentIndex = 0;
  state.isFlipped = false;
}

/* -------------------------------------------------------------------------
   Rendering
   ------------------------------------------------------------------------- */

let noticeTimer = 0;

function renderNotice() {
  window.clearTimeout(noticeTimer);

  if (!state.notice) {
    dom.noticeRegion.innerHTML = '';
    return;
  }

  const tone = state.notice.type === 'error' ? 'notice notice--error' : 'notice';
  dom.noticeRegion.innerHTML = `
    <div class="${tone}">
      <span>${esc(state.notice.message)}</span>
      <button type="button" class="notice__dismiss" data-action="dismiss-notice">Dismiss</button>
    </div>`;

  noticeTimer = window.setTimeout(() => {
    state.notice = null;
    renderNotice();
  }, 4500);
}

function renderChrome() {
  const isQuiz = state.studyMode === 'quiz';

  dom.modeStudy.setAttribute('aria-pressed', String(!isQuiz));
  dom.modeQuiz.setAttribute('aria-pressed', String(isQuiz));
  dom.shuffleBtn.disabled = state.cards.length < 2;

  dom.quizFilter.hidden = !isQuiz;
  dom.quizFilter.setAttribute('aria-pressed', String(state.quizOnlyReview));
  dom.quizFilter.textContent = state.quizOnlyReview ? 'Showing Unmastered Only' : 'Filter Unmastered';

  if (dom.difficulty.value !== state.selectedDifficulty) {
    dom.difficulty.value = state.selectedDifficulty;
  }
  if (dom.search.value !== state.searchQuery) {
    dom.search.value = state.searchQuery;
  }

  dom.navStudy.setAttribute('aria-current', String(state.activeSection === 'study'));
  dom.navLibrary.setAttribute('aria-current', String(state.activeSection === 'library'));

  const isDark = state.theme === 'dark';
  dom.themeIcon.innerHTML = icon(isDark ? 'sun' : 'moon');
  dom.themeLabel.textContent = isDark ? 'Light' : 'Dark';
  dom.themeToggle.setAttribute('aria-label', `Switch to ${isDark ? 'light' : 'dark'} theme`);
}

function renderChips() {
  const categories = getCategories();
  const total = state.cards.length;

  const chip = (name, count) => {
    const active = state.selectedCategory === name;
    const label = name === 'All' ? 'All Decks' : name;
    return `
      <button type="button" class="chip" data-action="filter-category"
        data-category="${esc(name)}" aria-pressed="${active}">
        ${esc(label)}<span class="chip__count">${count}</span>
      </button>`;
  };

  dom.categoryChips.innerHTML =
    chip('All', total) + categories.map((item) => chip(item.name, item.count)).join('');
}

/**
 * @param {import('./data.js').Flashcard} card
 * @param {boolean} isBack
 */
function cardFaceMarkup(card, isBack) {
  const masteryLabel =
    card.mastery === 'review' ? 'Needs Review' : card.mastery === 'mastered' ? 'Mastered' : '';

  const masteryTone =
    card.mastery === 'mastered'
      ? ' card-meta__mastery--mastered'
      : card.mastery === 'review'
        ? ' card-meta__mastery--review'
        : '';

  const metaTags = `
    <div class="card-meta__tags">
      <span class="card-meta__category">${esc(card.category)}</span>
      <span class="card-meta__dot" aria-hidden="true">·</span>
      <span>${esc(card.difficulty)}</span>
      ${
        isBack
          ? `<span class="card-meta__dot" aria-hidden="true">·</span>
             <span class="card-meta__mastery${masteryTone}">Answer</span>`
          : masteryLabel
            ? `<span class="card-meta__dot" aria-hidden="true">·</span>
               <span class="card-meta__mastery${masteryTone}">${masteryLabel}</span>`
            : ''
      }
    </div>`;

  const actions = `
    <div class="card-actions">
      <button type="button" class="icon-btn" data-action="edit-card" data-id="${esc(card.id)}"
        aria-label="Edit current flashcard">${icon('pencil')}</button>
      <button type="button" class="icon-btn icon-btn--danger" data-action="delete-card"
        data-id="${esc(card.id)}" aria-label="Delete current flashcard">${icon('trash')}</button>
    </div>`;

  if (!isBack) {
    return `
      <div class="flashcard__face flashcard__face--front">
        <div class="card-meta">${metaTags}${actions}</div>
        <div class="card-body">
          <p class="eyebrow">Question</p>
          <h2 class="question-text">${esc(card.question)}</h2>
        </div>
        <div class="card-foot">
          <span>Click the card or press Space to reveal the answer</span>
          <span class="face-label">Front face</span>
        </div>
      </div>`;
  }

  return `
    <div class="flashcard__face flashcard__face--back">
      <div class="card-meta">${metaTags}${actions}</div>
      <div class="card-body">
        <p class="eyebrow eyebrow--answer">Answer</p>
        <p class="answer-text">${esc(card.answer)}</p>
      </div>
      <div class="mastery">
        <span class="mastery__label">${
          state.studyMode === 'quiz' ? 'Rate your recall:' : 'Self-check status:'
        }</span>
        <div class="mastery__actions">
          <button type="button" class="mastery__btn mastery__btn--review" data-action="mastery"
            data-id="${esc(card.id)}" data-mastery="review"
            aria-pressed="${card.mastery === 'review'}">
            ${icon('rotate')}<span>Needs Review</span>
          </button>
          <button type="button" class="mastery__btn mastery__btn--mastered" data-action="mastery"
            data-id="${esc(card.id)}" data-mastery="mastered"
            aria-pressed="${card.mastery === 'mastered'}">
            ${icon('checkCircle')}<span>Mastered</span>
          </button>
        </div>
      </div>
    </div>`;
}

function renderStage() {
  const filtered = getFilteredCards();
  clampIndex(filtered.length);
  const card = filtered[state.currentIndex] ?? null;

  if (!card) {
    const hasCards = state.cards.length > 0;
    dom.stage.innerHTML = `
      <div class="empty">
        <span class="empty__icon">${icon('layers')}</span>
        <h2 class="empty__title">${
          hasCards ? 'No flashcards match your filters' : 'Your flashcard deck is empty'
        }</h2>
        <p class="empty__text">${
          hasCards
            ? 'Adjust the category, difficulty or search query to see matching cards, or add a new flashcard directly.'
            : 'Create your first custom flashcard or restore the curated starter deck to begin studying.'
        }</p>
        <div class="empty__actions">
          <button type="button" class="btn btn--primary" data-action="add-card">
            ${icon('plus')}<span>Add Flashcard</span>
          </button>
          ${
            hasCards
              ? '<button type="button" class="btn btn--outline" data-action="reset-filters">Reset Filters</button>'
              : `<button type="button" class="btn btn--outline" data-action="reset-deck">${icon(
                  'rotate'
                )}<span>Restore Starter Deck</span></button>`
          }
        </div>
      </div>`;
    return;
  }

  const total = filtered.length;
  const percent = Math.round(((state.currentIndex + 1) / total) * 100);
  const isFirst = state.currentIndex <= 0;
  const isLast = state.currentIndex >= total - 1;
  const modeLabel = state.studyMode === 'quiz' ? 'Quiz Mode' : 'Study Mode';
  const flipLabel = state.isFlipped ? 'Hide Answer' : 'Show Answer';
  const flipIcon = state.isFlipped ? 'eyeOff' : 'eye';

  dom.stage.innerHTML = `
    <div class="progress">
      <div class="progress__meta">
        <p class="progress__position">Card ${state.currentIndex + 1} of ${total}</p>
        <p class="progress__note">
          <strong>${modeLabel}</strong>
          <span aria-hidden="true"> · </span>
          <span class="mono">${percent}% through deck</span>
        </p>
      </div>
      <div class="progress__track" role="progressbar" aria-valuenow="${percent}"
        aria-valuemin="0" aria-valuemax="100" aria-label="Deck progress">
        <div class="progress__bar" style="transform: scaleX(${percent / 100})"></div>
      </div>
    </div>

    <div class="flashcard">
      <div class="flashcard__inner${state.isFlipped ? ' is-flipped' : ''}" role="button"
        tabindex="0" data-action="flip" aria-pressed="${state.isFlipped}"
        aria-label="${
          state.isFlipped
            ? `Answer side of the flashcard: ${esc(card.answer)}. Press Space to show the question.`
            : `Question side of the flashcard: ${esc(card.question)}. Press Space to show the answer.`
        }">
        ${cardFaceMarkup(card, false)}
        ${cardFaceMarkup(card, true)}
      </div>
    </div>

    <div class="stage-controls">
      <button type="button" class="btn btn--outline btn--nav" data-action="previous"
        ${isFirst ? 'disabled' : ''}>
        ${icon('chevronLeft')}<span>Previous</span>
      </button>

      <button type="button" class="btn btn--primary btn--flip" id="flip-btn" data-action="flip">
        ${icon(flipIcon)}<span>${flipLabel}</span>
      </button>

      <div class="stage-controls__cluster">
        ${
          isLast && total > 1
            ? `<button type="button" class="btn btn--outline btn--nav" data-action="restart">
                 ${icon('rotate')}<span>Restart</span>
               </button>`
            : ''
        }
        <button type="button" class="btn btn--outline btn--nav" data-action="next"
          ${isLast ? 'disabled' : ''}>
          <span>Next</span>${icon('chevronRight')}
        </button>
      </div>
    </div>`;
}

function renderSidebar() {
  const filtered = getFilteredCards();
  const mastered = state.cards.filter((card) => card.mastery === 'mastered').length;
  const review = state.cards.filter((card) => card.mastery === 'review').length;

  const items = filtered
    .map((card, index) => {
      const active = index === state.currentIndex;
      return `
        <div class="index-item${active ? ' is-active' : ''}">
          <button type="button" class="index-item__main" data-action="select-card"
            data-index="${index}" ${active ? 'aria-current="true"' : ''}>
            <span class="index-item__meta">
              <span class="index-item__num">${String(index + 1).padStart(2, '0')}</span>
              <span aria-hidden="true">·</span>
              <span class="index-item__category">${esc(card.category)}</span>
              <span aria-hidden="true">·</span>
              <span>${esc(card.difficulty)}</span>
            </span>
            <span class="index-item__question">${esc(card.question)}</span>
          </button>
          <div class="index-item__actions">
            <button type="button" class="icon-btn" data-action="edit-card" data-id="${esc(card.id)}"
              aria-label="Edit card ${index + 1}">${icon('pencil')}</button>
            <button type="button" class="icon-btn icon-btn--danger" data-action="delete-card"
              data-id="${esc(card.id)}" aria-label="Delete card ${index + 1}">${icon('trash')}</button>
          </div>
        </div>`;
    })
    .join('');

  dom.library.innerHTML = `
    <aside class="panel" aria-label="Deck summary and card index">
      <div class="panel__head">
        <h2 class="panel__title">${icon('layers')}<span>Deck Index</span></h2>
        <span class="panel__count">${filtered.length} shown · ${state.cards.length} total</span>
      </div>

      <dl class="metrics">
        <div class="metric">
          <dt class="metric__label">Total</dt>
          <dd class="metric__value">${state.cards.length}</dd>
        </div>
        <div class="metric">
          <dt class="metric__label">Mastered</dt>
          <dd class="metric__value metric__value--mastered">${mastered}</dd>
        </div>
        <div class="metric">
          <dt class="metric__label">Review</dt>
          <dd class="metric__value metric__value--review">${review}</dd>
        </div>
      </dl>

      <div class="index">
        ${items || '<p class="index__empty">No cards in the active filter.</p>'}
      </div>

      <div class="panel__footer">
        <p class="panel__footer-title">Keyboard Shortcuts</p>
        <div class="shortcuts">
          <div class="shortcut"><span>Flip card</span><kbd>Space</kbd></div>
          <div class="shortcut"><span>Navigate</span><kbd>← / →</kbd></div>
          <div class="shortcut"><span>New card</span><kbd>N</kbd></div>
          <div class="shortcut"><span>Edit card</span><kbd>E</kbd></div>
        </div>
        <button type="button" class="btn btn--quiet btn--block" data-action="reset-deck"
          style="margin-top: 1rem">
          ${icon('rotate')}<span>Reset Deck to Defaults</span>
        </button>
      </div>
    </aside>`;

  const indexList = dom.library.querySelector('.index');
  if (indexList && indexList.scrollHeight > indexList.clientHeight + 2) {
    indexList.classList.add('is-scrollable');
  }
  syncIndexScrollState();
}

/** Fades the index edges only while the list can actually be scrolled. */
function syncIndexScrollState() {
  const list = dom.library.querySelector('.index');
  if (!list) return;
  list.classList.toggle('is-scrolled', list.scrollTop > 2);
}

/**
 * Keeps the highlighted row inside the scrollable card index without moving
 * the page itself (scrollIntoView would also scroll the window on mobile).
 */
function ensureActiveIndexVisible() {
  const list = dom.library.querySelector('.index');
  const active = list?.querySelector('.index-item.is-active');
  if (!list || !active) return;

  // offsetTop is scroll-independent and, because .index is positioned, it is
  // measured from the list's own padding box.
  const itemTop = active.offsetTop;
  const itemBottom = itemTop + active.offsetHeight;
  const viewTop = list.scrollTop;
  const viewBottom = viewTop + list.clientHeight;

  if (itemTop < viewTop) {
    list.scrollTop = itemTop - 2;
  } else if (itemBottom > viewBottom) {
    list.scrollTop = itemBottom - list.clientHeight + 2;
  }
  syncIndexScrollState();
}

function render() {
  clampIndex(getFilteredCards().length);
  renderChrome();
  renderChips();
  renderStage();
  renderSidebar();
}

/* -------------------------------------------------------------------------
   Flip animation & small DOM patches
   ------------------------------------------------------------------------- */

function paintFlip() {
  const inner = dom.stage.querySelector('.flashcard__inner');
  if (!inner) return;

  inner.classList.toggle('is-flipped', state.isFlipped);
  inner.setAttribute('aria-pressed', String(state.isFlipped));

  const flipBtn = document.getElementById('flip-btn');
  if (flipBtn) {
    flipBtn.innerHTML = state.isFlipped
      ? `${icon('eyeOff')}<span>Hide Answer</span>`
      : `${icon('eye')}<span>Show Answer</span>`;
  }
}

function toggleFlip() {
  const total = getFilteredCards().length;
  if (total === 0) return;
  state.isFlipped = !state.isFlipped;
  paintFlip();
}

/* -------------------------------------------------------------------------
   Card modal
   ------------------------------------------------------------------------- */

let lastFocused = /** @type {HTMLElement | null} */ (null);

function lockScroll(locked) {
  dom.body.style.overflow = locked ? 'hidden' : '';
}

/**
 * @param {'create' | 'edit'} mode
 * @param {import('./data.js').Flashcard | null} card
 */
function openCardModal(mode, card) {
  state.modal = {
    mode,
    cardId: card ? card.id : null,
    difficulty: card ? card.difficulty : 'Intermediate',
  };
  lastFocused = /** @type {HTMLElement | null} */ (document.activeElement);

  const title = mode === 'edit' ? 'Edit Flashcard' : 'Add New Flashcard';
  const categoryValue = card ? card.category : currentCategoryFallback();
  const mergedCategories = [...new Set([...STARTER_CATEGORIES, ...getCategories().map((c) => c.name)])].sort(
    (a, b) => a.localeCompare(b)
  );

  dom.modalRoot.innerHTML = `
    <div class="modal-backdrop" data-action="backdrop">
      <div class="modal" role="dialog" aria-modal="true" aria-labelledby="card-modal-title">
        <div class="modal__head">
          <h2 class="modal__title" id="card-modal-title">${title}</h2>
          <button type="button" class="icon-btn" data-action="close-modal" aria-label="Close dialog">
            ${icon('x')}
          </button>
        </div>

        <form class="form" id="card-form" novalidate>
          <div class="form__row">
            <div class="field">
              <label class="field__label" for="flashcard-category">Category / Deck</label>
              <input class="input" id="flashcard-category" type="text"
                list="category-suggestions" value="${esc(categoryValue)}"
                placeholder="e.g. Algorithms &amp; DS" autocomplete="off" />
              <datalist id="category-suggestions">
                ${mergedCategories.map((name) => `<option value="${esc(name)}"></option>`).join('')}
              </datalist>
              <p class="field__error" id="category-error" hidden></p>
            </div>

            <div class="field">
              <span class="field__label" id="difficulty-label">Difficulty Level</span>
              <div class="difficulty" role="group" aria-labelledby="difficulty-label">
                ${DIFFICULTY_LEVELS.map(
                  (level) => `
                  <button type="button" class="difficulty__btn" data-action="set-difficulty"
                    data-difficulty="${level}" aria-pressed="${level === state.modal?.difficulty}">
                    ${level}
                  </button>`
                ).join('')}
              </div>
            </div>
          </div>

          <div class="field">
            <label class="field__label" for="flashcard-question">Question (front face)</label>
            <textarea class="textarea" id="flashcard-question" rows="3"
              placeholder="Enter the prompt or concept question…">${esc(card ? card.question : '')}</textarea>
            <p class="field__error" id="question-error" hidden></p>
          </div>

          <div class="field">
            <label class="field__label" for="flashcard-answer">Answer (back face)</label>
            <textarea class="textarea" id="flashcard-answer" rows="4"
              placeholder="Write a clear, concise explanation…">${esc(card ? card.answer : '')}</textarea>
            <p class="field__error" id="answer-error" hidden></p>
          </div>

          <div class="modal__foot">
            <button type="button" class="btn btn--outline" data-action="close-modal">Cancel</button>
            <button type="submit" class="btn btn--primary">
              ${mode === 'edit' ? 'Save Changes' : 'Create Flashcard'}
            </button>
          </div>
        </form>
      </div>
    </div>`;

  lockScroll(true);
  window.setTimeout(() => {
    const field = document.getElementById(
      card ? 'flashcard-question' : 'flashcard-category'
    );
    /** @type {HTMLInputElement | HTMLTextAreaElement | null} */ (field)?.focus();
  }, 30);
}

function currentCategoryFallback() {
  if (state.selectedCategory !== 'All') return state.selectedCategory;
  return getCategories()[0]?.name ?? STARTER_CATEGORIES[0];
}

function closeModal() {
  state.modal = null;
  state.confirm = null;
  dom.modalRoot.innerHTML = '';
  lockScroll(false);
  lastFocused?.focus?.();
  lastFocused = null;
}

function setDifficulty(level) {
  if (!state.modal) return;
  const next = /** @type {import('./data.js').DifficultyLevel} */ (level);
  if (!DIFFICULTY_LEVELS.includes(next)) return;
  state.modal.difficulty = next;

  dom.modalRoot.querySelectorAll('[data-action="set-difficulty"]').forEach((btn) => {
    btn.setAttribute('aria-pressed', String(btn.getAttribute('data-difficulty') === next));
  });
}

function showFieldError(id, message) {
  const el = document.getElementById(id);
  if (!el) return;
  el.textContent = message;
  el.hidden = message.length === 0;
}

function submitCardForm() {
  const modal = state.modal;
  if (!modal) return;

  const categoryInput = /** @type {HTMLInputElement | null} */ (
    document.getElementById('flashcard-category')
  );
  const questionInput = /** @type {HTMLTextAreaElement | null} */ (
    document.getElementById('flashcard-question')
  );
  const answerInput = /** @type {HTMLTextAreaElement | null} */ (
    document.getElementById('flashcard-answer')
  );
  if (!categoryInput || !questionInput || !answerInput) return;

  const question = questionInput.value.trim();
  const answer = answerInput.value.trim();
  const category = categoryInput.value.trim();

  const errors = {
    category:
      category.length < 2 ? 'Category / deck name must be at least 2 characters.' : '',
    question: question.length < 3 ? 'Question must be at least 3 characters long.' : '',
    answer: answer.length < 1 ? 'Answer cannot be empty.' : '',
  };

  showFieldError('category-error', errors.category);
  showFieldError('question-error', errors.question);
  showFieldError('answer-error', errors.answer);

  if (errors.category || errors.question || errors.answer) {
    const firstInvalid = /** @type {HTMLElement | null} */ (
      document.getElementById(
        errors.category ? 'flashcard-category' : errors.question ? 'flashcard-question' : 'flashcard-answer'
      )
    );
    firstInvalid?.focus();
    return;
  }

  const nowIso = new Date().toISOString();

  if (modal.mode === 'edit' && modal.cardId) {
    const targetId = modal.cardId;
    state.cards = state.cards.map((card) =>
      card.id === targetId
        ? {
            ...card,
            question,
            answer,
            category,
            difficulty: modal.difficulty,
            updatedAt: nowIso,
          }
        : card
    );
    persist();
    closeModal();
    render();
    notify('success', 'Flashcard updated.');
    return;
  }

  state.cards = [
    ...state.cards,
    {
      id: `card-${crypto.randomUUID()}`,
      question,
      answer,
      category,
      difficulty: modal.difficulty,
      mastery: 'unreviewed',
      createdAt: nowIso,
      updatedAt: nowIso,
    },
  ];
  persist();

  // Reveal the freshly created card: clear filters and jump to the last item.
  resetFilters();
  state.currentIndex = state.cards.length - 1;

  closeModal();
  render();
  notify('success', 'New flashcard added to your deck.');
}

/* -------------------------------------------------------------------------
   Confirmation dialogs
   ------------------------------------------------------------------------- */

/**
 * @param {'delete' | 'reset'} type
 * @param {string | null} cardId
 */
function openConfirm(type, cardId = null) {
  state.confirm = { type, cardId };
  lastFocused = /** @type {HTMLElement | null} */ (document.activeElement);

  const isDelete = type === 'delete';
  const target = isDelete ? state.cards.find((card) => card.id === cardId) ?? null : null;
  if (isDelete && !target) {
    state.confirm = null;
    return;
  }

  const title = isDelete ? 'Delete Flashcard' : 'Reset Deck to Starter Defaults';
  const description = isDelete
    ? 'Are you sure you want to remove this flashcard from your deck? This action cannot be undone.'
    : 'This will replace your current flashcards and recall ratings with the curated 12-card starter deck.';
  const confirmLabel = isDelete ? 'Delete Card' : 'Restore Defaults';

  dom.modalRoot.innerHTML = `
    <div class="modal-backdrop" data-action="backdrop">
      <div class="modal modal--narrow" role="dialog" aria-modal="true"
        aria-labelledby="confirm-modal-title">
        <div class="modal__head">
          <h2 class="modal__title modal__title--${isDelete ? 'danger' : 'neutral'}"
            id="confirm-modal-title">
            ${icon('alert')}<span>${title}</span>
          </h2>
          <button type="button" class="icon-btn" data-action="close-modal" aria-label="Close dialog">
            ${icon('x')}
          </button>
        </div>

        <p class="modal__text">${description}</p>
        ${target ? `<div class="modal__preview">${esc(target.question)}</div>` : ''}

        <div class="modal__foot">
          <button type="button" class="btn btn--outline" data-action="close-modal">Cancel</button>
          <button type="button" class="btn ${isDelete ? 'btn--danger' : 'btn--primary'}"
            data-action="${isDelete ? 'confirm-delete' : 'confirm-reset'}">
            ${confirmLabel}
          </button>
        </div>
      </div>
    </div>`;

  lockScroll(true);
  window.setTimeout(() => {
    dom.modalRoot.querySelector('.modal__foot .btn')?.focus();
  }, 30);
}

function confirmDelete() {
  const id = state.confirm?.cardId;
  if (!id) return;
  state.cards = state.cards.filter((card) => card.id !== id);
  persist();
  closeModal();
  render();
  notify('success', 'Flashcard deleted.');
}

function confirmReset() {
  state.cards = resetFlashcardsToDefaults();
  resetFilters();
  closeModal();
  render();
  notify('success', 'Deck restored to the starter flashcards.');
}

/* -------------------------------------------------------------------------
   Deck actions
   ------------------------------------------------------------------------- */

function shuffleDeck() {
  if (state.cards.length < 2) return;
  const next = [...state.cards];
  for (let i = next.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [next[i], next[j]] = [next[j], next[i]];
  }
  state.cards = next;
  persist();
  state.currentIndex = 0;
  state.isFlipped = false;
  render();
  notify('success', 'Deck order shuffled.');
}

/**
 * @param {string} cardId
 * @param {import('./data.js').MasteryStatus} mastery
 */
function updateMastery(cardId, mastery) {
  const nowIso = new Date().toISOString();
  state.cards = state.cards.map((card) =>
    card.id === cardId ? { ...card, mastery, updatedAt: nowIso } : card
  );
  persist();
  render();
  ensureActiveIndexVisible();
}

/** @param {number} index */
function selectCard(index) {
  state.currentIndex = index;
  state.isFlipped = false;
  renderStage();
  renderSidebar();
  ensureActiveIndexVisible();
}

function goToSection(section) {
  state.activeSection = section;
  renderChrome();
  const target = section === 'study' ? dom.stage : dom.library;
  target.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function applyTheme(persistTheme = true) {
  const isDark = state.theme === 'dark';
  dom.html.classList.toggle('dark', isDark);
  if (persistTheme) saveThemePreference(state.theme);
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) {
    meta.setAttribute('content', isDark ? '#020617' : '#f8fafc');
  }
}

function toggleTheme() {
  state.theme = state.theme === 'dark' ? 'light' : 'dark';
  applyTheme(true);
  renderChrome();
}

/** @param {File} file */
function importJsonFile(file) {
  const reader = new FileReader();

  reader.onload = () => {
    try {
      const rawText = typeof reader.result === 'string' ? reader.result : '';
      const result = validateDeckImport(JSON.parse(rawText));

      if (!result.valid) {
        notify('error', result.error ?? 'Could not import the JSON file.');
        return;
      }

      state.cards = result.cards;
      persist();
      resetFilters();
      render();
      notify('success', `Imported ${result.cards.length} flashcards successfully.`);
    } catch {
      notify('error', 'Failed to parse the JSON file. Make sure it contains valid JSON.');
    }
  };

  reader.onerror = () => notify('error', 'The selected file could not be read.');
  reader.readAsText(file);
}

function exportJson() {
  exportDeckAsJson(state.cards);
  notify('success', `Exported ${state.cards.length} flashcards as JSON.`);
}

/* -------------------------------------------------------------------------
   Event handling (single delegated listener)
   ------------------------------------------------------------------------- */

/** @param {MouseEvent} event */
function onDocumentClick(event) {
  const target = /** @type {HTMLElement | null} */ (event.target);
  if (!target) return;

  // Backdrop clicks close the dialog. Clicks inside the dialog bubble up to the
  // backdrop, so compare against the actual event target.
  if (target.classList.contains('modal-backdrop')) {
    closeModal();
    return;
  }

  const trigger = /** @type {HTMLElement | null} */ (target.closest('[data-action]'));
  if (!trigger) return;

  const action = trigger.getAttribute('data-action');
  const id = trigger.getAttribute('data-id');

  switch (action) {
    case 'flip':
      toggleFlip();
      break;
    case 'previous': {
      if (state.currentIndex <= 0) break;
      state.currentIndex -= 1;
      state.isFlipped = false;
      renderStage();
      renderSidebar();
      ensureActiveIndexVisible();
      break;
    }
    case 'next': {
      const total = getFilteredCards().length;
      if (state.currentIndex >= total - 1) break;
      state.currentIndex += 1;
      state.isFlipped = false;
      renderStage();
      renderSidebar();
      ensureActiveIndexVisible();
      break;
    }
    case 'restart':
      state.currentIndex = 0;
      state.isFlipped = false;
      renderStage();
      renderSidebar();
      ensureActiveIndexVisible();
      break;
    case 'select-card':
      selectCard(Number(trigger.getAttribute('data-index')));
      break;
    case 'add-card':
      openCardModal('create', null);
      break;
    case 'edit-card': {
      const card = state.cards.find((item) => item.id === id);
      if (card) openCardModal('edit', card);
      break;
    }
    case 'delete-card':
      if (id) openConfirm('delete', id);
      break;
    case 'mastery': {
      const mastery = trigger.getAttribute('data-mastery');
      if (id && (mastery === 'review' || mastery === 'mastered')) {
        updateMastery(id, mastery);
      }
      break;
    }
    case 'filter-category': {
      const category = trigger.getAttribute('data-category') ?? 'All';
      state.selectedCategory = category;
      state.currentIndex = 0;
      state.isFlipped = false;
      render();
      dom.categoryChips
        .querySelector(`[data-category="${CSS.escape(category)}"]`)
        ?.focus();
      break;
    }
    case 'toggle-quiz-filter':
      state.quizOnlyReview = !state.quizOnlyReview;
      state.currentIndex = 0;
      state.isFlipped = false;
      render();
      break;
    case 'mode-study':
      state.studyMode = 'study';
      state.quizOnlyReview = false;
      state.currentIndex = 0;
      state.isFlipped = false;
      render();
      break;
    case 'mode-quiz':
      state.studyMode = 'quiz';
      state.currentIndex = 0;
      state.isFlipped = false;
      render();
      break;
    case 'shuffle':
      shuffleDeck();
      break;
    case 'toggle-theme':
      toggleTheme();
      break;
    case 'go-study':
      event.preventDefault();
      goToSection('study');
      break;
    case 'go-library':
      goToSection('library');
      break;
    case 'reset-filters':
      resetFilters();
      render();
      break;
    case 'reset-deck':
      openConfirm('reset');
      break;
    case 'import-json':
      dom.fileInput.click();
      break;
    case 'export-json':
      exportJson();
      break;
    case 'close-modal':
      closeModal();
      break;
    case 'set-difficulty':
      setDifficulty(trigger.getAttribute('data-difficulty') ?? '');
      break;
    case 'confirm-delete':
      confirmDelete();
      break;
    case 'confirm-reset':
      confirmReset();
      break;
    case 'dismiss-notice':
      state.notice = null;
      renderNotice();
      break;
    default:
      break;
  }
}

/** @param {KeyboardEvent} event */
function onDocumentKeyDown(event) {
  if (state.modal || state.confirm) {
    if (event.key === 'Escape') {
      event.preventDefault();
      closeModal();
    }
    return;
  }

  const target = /** @type {HTMLElement | null} */ (event.target);
  const isTyping =
    !!target &&
    (target.tagName === 'INPUT' ||
      target.tagName === 'TEXTAREA' ||
      target.tagName === 'SELECT' ||
      target.isContentEditable);

  if (isTyping || event.ctrlKey || event.metaKey || event.altKey) return;

  const isNativeActivation =
    !!target && (target.tagName === 'BUTTON' || target.tagName === 'A');

  switch (event.key) {
    case 'ArrowLeft':
      if (state.currentIndex > 0) {
        event.preventDefault();
        state.currentIndex -= 1;
        state.isFlipped = false;
        renderStage();
        renderSidebar();
        ensureActiveIndexVisible();
      }
      break;
    case 'ArrowRight': {
      const total = getFilteredCards().length;
      if (state.currentIndex < total - 1) {
        event.preventDefault();
        state.currentIndex += 1;
        state.isFlipped = false;
        renderStage();
        renderSidebar();
        ensureActiveIndexVisible();
      }
      break;
    }
    case ' ':
    case 'Spacebar':
      if (isNativeActivation) break;
      event.preventDefault();
      toggleFlip();
      break;
    case 'n':
    case 'N':
      event.preventDefault();
      openCardModal('create', null);
      break;
    case 'e':
    case 'E': {
      const active = getFilteredCards()[state.currentIndex];
      if (active) {
        event.preventDefault();
        openCardModal('edit', active);
      }
      break;
    }
    case 's':
    case 'S':
      event.preventDefault();
      shuffleDeck();
      break;
    default:
      break;
  }
}

/* -------------------------------------------------------------------------
   Wiring & boot
   ------------------------------------------------------------------------- */

document.addEventListener('click', onDocumentClick);
document.addEventListener('keydown', onDocumentKeyDown);

document.addEventListener('submit', (event) => {
  if (event.target instanceof HTMLFormElement && event.target.id === 'card-form') {
    event.preventDefault();
    submitCardForm();
  }
});

dom.search.addEventListener('input', () => {
  state.searchQuery = dom.search.value;
  state.currentIndex = 0;
  state.isFlipped = false;
  renderStage();
  renderSidebar();
  renderChips();
  renderChrome();
});

dom.difficulty.addEventListener('change', () => {
  const value = dom.difficulty.value;
  state.selectedDifficulty =
    value === 'Beginner' || value === 'Intermediate' || value === 'Advanced' ? value : 'All';
  state.currentIndex = 0;
  state.isFlipped = false;
  renderStage();
  renderSidebar();
});

dom.fileInput.addEventListener('change', () => {
  const file = dom.fileInput.files && dom.fileInput.files[0];
  if (file) importJsonFile(file);
  dom.fileInput.value = '';
});

// Re-sync with other tabs that share the same localStorage bucket.
window.addEventListener('storage', (event) => {
  if (event.key !== 'codealpha_flashcards_store_v1') return;
  state.cards = loadFlashcardsFromStorage();
  render();
});

// Scroll events do not bubble, so listen in the capture phase.
dom.library.addEventListener('scroll', syncIndexScrollState, true);

applyTheme(false);
render();
