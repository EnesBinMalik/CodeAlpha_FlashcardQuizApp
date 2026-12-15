const STORAGE_KEY = 'codealpha_flashcards_v1';
const THEME_KEY = 'codealpha_flashcards_theme_v1';

const DEFAULT_CARDS = [
  {
    id: 'card-default-1',
    question: 'HTTP protokolünde 404 ve 500 durum kodları arasındaki temel fark nedir?',
    answer:
      '404 (Not Found), istenen kaynağın sunucuda bulunamadığını gösteren bir istemci hatasıdır (4xx). 500 (Internal Server Error) ise sunucu tarafında beklenmeyen bir hata oluştuğunu belirten sunucu hatasıdır (5xx).'
  },
  {
    id: 'card-default-2',
    question: "JavaScript'te 'let' ve 'const' anahtar kelimeleri arasındaki temel fark nedir?",
    answer:
      "Her ikisi de blok kapsamlıdır (block-scoped); ancak 'let' ile tanımlanan değişkenlere sonradan yeni bir değer atanabilirken, 'const' ile tanımlanan değişkenlerin referansı yeniden atanamaz."
  },
  {
    id: 'card-default-3',
    question: 'CSS Flexbox ve CSS Grid düzen sistemleri hangi durumlarda tercih edilmelidir?',
    answer:
      'Flexbox tek boyutlu (yatay satır veya dikey sütun) hizalama ve içerik dağıtımı için idealdir. CSS Grid ise aynı anda hem satırları hem sütunları yöneten iki boyutlu sayfa düzenleri için tercih edilir.'
  },
  {
    id: 'card-default-4',
    question: "Git sürüm kontrol sisteminde 'git merge' ile 'git rebase' arasındaki fark nedir?",
    answer:
      "'git merge' iki dalın geçmişini koruyarak yeni bir birleştirme commit'i oluşturur. 'git rebase' ise bir daldaki commit'leri diğer dalın ucuna yeniden yazar ve doğrusal, temiz bir geçmiş sağlar."
  },
  {
    id: 'card-default-5',
    question: 'Web erişilebilirliğinde (a11y) semantik HTML kullanmanın önemi nedir?',
    answer:
      'Semantik etiketler (<header>, <main>, <nav>, <button> gibi) ekran okuyuculara ve klavye navigasyonuna sayfanın yapısını ve etkileşimli öğelerin amacını doğrudan iletir.'
  }
];

const state = {
  cards: [],
  currentIndex: 0,
  isFlipped: false,
  modalMode: 'create', // 'create' | 'edit'
  editingId: null
};

// DOM References
const cardCounterEl = document.getElementById('card-counter');
const cardSideStatusEl = document.getElementById('card-side-status');
const progressTrackEl = document.getElementById('progress-track');
const progressFillEl = document.getElementById('progress-fill');

const cardViewportEl = document.getElementById('card-viewport');
const flashcardEl = document.getElementById('flashcard');
const questionTextEl = document.getElementById('question-text');
const answerTextEl = document.getElementById('answer-text');

const emptyStateEl = document.getElementById('empty-state');
const quizControlsEl = document.getElementById('quiz-controls');

const prevBtn = document.getElementById('prev-btn');
const nextBtn = document.getElementById('next-btn');
const flipBtn = document.getElementById('flip-btn');
const flipBtnLabel = document.getElementById('flip-btn-label');

const openCreateBtn = document.getElementById('open-create-btn');
const emptyCreateBtn = document.getElementById('empty-create-btn');
const restoreDefaultsBtn = document.getElementById('restore-defaults-btn');
const editCardBtn = document.getElementById('edit-card-btn');
const deleteCardBtn = document.getElementById('delete-card-btn');

const deckCountEl = document.getElementById('deck-count');
const deckListEl = document.getElementById('deck-list');

const themeToggleBtn = document.getElementById('theme-toggle-btn');
const themeIconSun = document.getElementById('theme-icon-sun');
const themeIconMoon = document.getElementById('theme-icon-moon');

// Create/Edit Modal
const cardModalEl = document.getElementById('card-modal');
const modalTitleEl = document.getElementById('modal-title');
const cardFormEl = document.getElementById('card-form');
const inputQuestionEl = document.getElementById('input-question');
const inputAnswerEl = document.getElementById('input-answer');
const formErrorEl = document.getElementById('form-error');
const modalCloseBtn = document.getElementById('modal-close-btn');
const modalCancelBtn = document.getElementById('modal-cancel-btn');

// Delete Modal
const deleteModalEl = document.getElementById('delete-modal');
const deletePreviewEl = document.getElementById('delete-preview');
const deleteCloseBtn = document.getElementById('delete-close-btn');
const deleteCancelBtn = document.getElementById('delete-cancel-btn');
const deleteConfirmBtn = document.getElementById('delete-confirm-btn');

function generateId() {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `card-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

function cloneDefaults() {
  return DEFAULT_CARDS.map((card) => ({ ...card }));
}

function loadCards() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw === null) {
      const defaults = cloneDefaults();
      saveCards(defaults);
      return defaults;
    }
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      const defaults = cloneDefaults();
      saveCards(defaults);
      return defaults;
    }
    return parsed.filter(
      (item) =>
        item &&
        typeof item.question === 'string' &&
        typeof item.answer === 'string' &&
        item.question.trim().length > 0 &&
        item.answer.trim().length > 0
    );
  } catch {
    return cloneDefaults();
  }
}

function saveCards(cards) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(cards));
  } catch {
    // Ignore storage quota errors silently
  }
}

function initTheme() {
  let savedTheme = null;
  try {
    savedTheme = localStorage.getItem(THEME_KEY);
  } catch {
    savedTheme = null;
  }
  const prefersDark =
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-color-scheme: dark)').matches;
  const activeTheme = savedTheme || (prefersDark ? 'dark' : 'light');
  applyTheme(activeTheme);
}

function applyTheme(theme) {
  document.documentElement.setAttribute('data-theme', theme);
  if (theme === 'dark') {
    themeIconSun.classList.remove('hidden');
    themeIconMoon.classList.add('hidden');
    themeToggleBtn.setAttribute('aria-label', 'Açık temaya geç');
  } else {
    themeIconSun.classList.add('hidden');
    themeIconMoon.classList.remove('hidden');
    themeToggleBtn.setAttribute('aria-label', 'Koyu temaya geç');
  }
  try {
    localStorage.setItem(THEME_KEY, theme);
  } catch {
    // Ignore storage errors
  }
}

function toggleTheme() {
  const current = document.documentElement.getAttribute('data-theme');
  applyTheme(current === 'dark' ? 'light' : 'dark');
}

function syncFlipVisuals() {
  if (state.isFlipped) {
    flashcardEl.classList.add('is-flipped');
    flashcardEl.setAttribute('aria-pressed', 'true');
    flipBtnLabel.textContent = 'Show Question';
    cardSideStatusEl.textContent = 'Arka Yüz (Cevap)';
  } else {
    flashcardEl.classList.remove('is-flipped');
    flashcardEl.setAttribute('aria-pressed', 'false');
    flipBtnLabel.textContent = 'Show Answer';
    cardSideStatusEl.textContent = 'Ön Yüz (Soru)';
  }
}

function triggerCardEntranceAnimation() {
  cardViewportEl.classList.remove('card-enter');
  // Force reflow so animation replays cleanly on card switch
  void cardViewportEl.offsetWidth;
  cardViewportEl.classList.add('card-enter');
}

function resetFlipInstantly() {
  state.isFlipped = false;
  flashcardEl.classList.add('no-transition');
  flashcardEl.classList.remove('is-flipped');
  flashcardEl.setAttribute('aria-pressed', 'false');
  void flashcardEl.offsetWidth;
  flashcardEl.classList.remove('no-transition');
}

function renderDeckList() {
  const total = state.cards.length;
  deckCountEl.textContent = `${total} kart`;
  deckListEl.innerHTML = '';

  if (total === 0) {
    const emptyMsg = document.createElement('li');
    emptyMsg.className = 'deck-empty-msg';
    emptyMsg.textContent = 'Destede henüz kart bulunmuyor.';
    deckListEl.appendChild(emptyMsg);
    return;
  }

  state.cards.forEach((card, index) => {
    const li = document.createElement('li');
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `deck-item-btn${index === state.currentIndex ? ' is-active' : ''}`;
    btn.setAttribute('aria-current', index === state.currentIndex ? 'true' : 'false');

    const indexSpan = document.createElement('span');
    indexSpan.className = 'deck-item-index';
    indexSpan.textContent = String(index + 1).padStart(2, '0');

    const titleSpan = document.createElement('span');
    titleSpan.className = 'deck-item-title';
    titleSpan.textContent = card.question;

    btn.appendChild(indexSpan);
    btn.appendChild(titleSpan);

    btn.addEventListener('click', (e) => {
      if (e.detail > 0) btn.blur();
      goToCard(index);
    });

    li.appendChild(btn);
    deckListEl.appendChild(li);
  });
}

function render() {
  const total = state.cards.length;

  if (total === 0) {
    state.currentIndex = 0;
    state.isFlipped = false;

    cardCounterEl.textContent = 'Kart 0 / 0';
    cardSideStatusEl.textContent = 'Deste Boş';
    progressFillEl.style.width = '0%';
    progressTrackEl.setAttribute('aria-valuenow', '0');

    cardViewportEl.classList.add('hidden');
    quizControlsEl.classList.add('hidden');
    emptyStateEl.classList.remove('hidden');

    renderDeckList();
    return;
  }

  if (state.currentIndex >= total) {
    state.currentIndex = total - 1;
  }
  if (state.currentIndex < 0) {
    state.currentIndex = 0;
  }

  const currentCard = state.cards[state.currentIndex];
  const progressPercent = Math.round(((state.currentIndex + 1) / total) * 100);

  cardCounterEl.textContent = `Kart ${state.currentIndex + 1} / ${total}`;
  progressFillEl.style.width = `${progressPercent}%`;
  progressTrackEl.setAttribute('aria-valuenow', String(progressPercent));

  questionTextEl.textContent = currentCard.question;
  answerTextEl.textContent = currentCard.answer;

  emptyStateEl.classList.add('hidden');
  cardViewportEl.classList.remove('hidden');
  quizControlsEl.classList.remove('hidden');

  prevBtn.disabled = total <= 1;
  nextBtn.disabled = total <= 1;

  syncFlipVisuals();
  renderDeckList();
}

function toggleFlip() {
  if (state.cards.length === 0) return;
  state.isFlipped = !state.isFlipped;
  syncFlipVisuals();
}

function goToCard(targetIndex) {
  const total = state.cards.length;
  if (total === 0) return;

  const normalized = ((targetIndex % total) + total) % total;
  if (normalized === state.currentIndex && !state.isFlipped) {
    return;
  }

  resetFlipInstantly();
  state.currentIndex = normalized;
  render();
  triggerCardEntranceAnimation();
}

function goNext() {
  if (state.cards.length <= 1) return;
  goToCard(state.currentIndex + 1);
}

function goPrev() {
  if (state.cards.length <= 1) return;
  goToCard(state.currentIndex - 1);
}

// Modal Management
function isAnyModalOpen() {
  return (
    !cardModalEl.classList.contains('hidden') ||
    !deleteModalEl.classList.contains('hidden')
  );
}

function openCreateModal() {
  state.modalMode = 'create';
  state.editingId = null;
  modalTitleEl.textContent = 'Yeni Kart Ekle';
  inputQuestionEl.value = '';
  inputAnswerEl.value = '';
  formErrorEl.classList.add('hidden');
  formErrorEl.textContent = '';
  cardModalEl.classList.remove('hidden');
  inputQuestionEl.focus();
}

function openEditModal() {
  if (state.cards.length === 0) return;
  const activeCard = state.cards[state.currentIndex];
  state.modalMode = 'edit';
  state.editingId = activeCard.id;
  modalTitleEl.textContent = 'Kartı Düzenle';
  inputQuestionEl.value = activeCard.question;
  inputAnswerEl.value = activeCard.answer;
  formErrorEl.classList.add('hidden');
  formErrorEl.textContent = '';
  cardModalEl.classList.remove('hidden');
  inputQuestionEl.focus();
}

function closeCardModal() {
  cardModalEl.classList.add('hidden');
  formErrorEl.classList.add('hidden');
}

function handleFormSubmit(e) {
  e.preventDefault();
  const question = inputQuestionEl.value.trim();
  const answer = inputAnswerEl.value.trim();

  if (!question || !answer) {
    formErrorEl.textContent = 'Lütfen hem soru hem de cevap alanını doldurun.';
    formErrorEl.classList.remove('hidden');
    if (!question) {
      inputQuestionEl.focus();
    } else {
      inputAnswerEl.focus();
    }
    return;
  }

  if (state.modalMode === 'create') {
    const newCard = {
      id: generateId(),
      question,
      answer
    };
    state.cards.push(newCard);
    saveCards(state.cards);
    resetFlipInstantly();
    state.currentIndex = state.cards.length - 1;
    closeCardModal();
    render();
    triggerCardEntranceAnimation();
  } else if (state.modalMode === 'edit' && state.editingId) {
    const idx = state.cards.findIndex((c) => c.id === state.editingId);
    if (idx !== -1) {
      state.cards[idx] = {
        ...state.cards[idx],
        question,
        answer
      };
      saveCards(state.cards);
      resetFlipInstantly();
      state.currentIndex = idx;
      closeCardModal();
      render();
    }
  }
}

function openDeleteModal() {
  if (state.cards.length === 0) return;
  const activeCard = state.cards[state.currentIndex];
  deletePreviewEl.textContent = `"${activeCard.question}"`;
  deleteModalEl.classList.remove('hidden');
  deleteCancelBtn.focus();
}

function closeDeleteModal() {
  deleteModalEl.classList.add('hidden');
}

function confirmDelete() {
  if (state.cards.length === 0) {
    closeDeleteModal();
    return;
  }

  state.cards.splice(state.currentIndex, 1);
  saveCards(state.cards);

  if (state.currentIndex >= state.cards.length) {
    state.currentIndex = Math.max(0, state.cards.length - 1);
  }

  resetFlipInstantly();
  closeDeleteModal();
  render();
  if (state.cards.length > 0) {
    triggerCardEntranceAnimation();
  }
}

function restoreDefaultCards() {
  state.cards = cloneDefaults();
  state.currentIndex = 0;
  resetFlipInstantly();
  saveCards(state.cards);
  render();
  triggerCardEntranceAnimation();
}

// Event Listeners
flashcardEl.addEventListener('click', (e) => {
  if (e.detail > 0) flashcardEl.blur();
  toggleFlip();
});

flashcardEl.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') {
    e.preventDefault();
    toggleFlip();
  }
});

flipBtn.addEventListener('click', (e) => {
  if (e.detail > 0) flipBtn.blur();
  toggleFlip();
});

prevBtn.addEventListener('click', (e) => {
  if (e.detail > 0) prevBtn.blur();
  goPrev();
});

nextBtn.addEventListener('click', (e) => {
  if (e.detail > 0) nextBtn.blur();
  goNext();
});

openCreateBtn.addEventListener('click', openCreateModal);
emptyCreateBtn.addEventListener('click', openCreateModal);
restoreDefaultsBtn.addEventListener('click', restoreDefaultCards);
editCardBtn.addEventListener('click', openEditModal);
deleteCardBtn.addEventListener('click', openDeleteModal);
themeToggleBtn.addEventListener('click', (e) => {
  if (e.detail > 0) themeToggleBtn.blur();
  toggleTheme();
});

modalCloseBtn.addEventListener('click', closeCardModal);
modalCancelBtn.addEventListener('click', closeCardModal);
cardFormEl.addEventListener('submit', handleFormSubmit);

deleteCloseBtn.addEventListener('click', closeDeleteModal);
deleteCancelBtn.addEventListener('click', closeDeleteModal);
deleteConfirmBtn.addEventListener('click', confirmDelete);

cardModalEl.addEventListener('click', (e) => {
  if (e.target === cardModalEl) closeCardModal();
});

deleteModalEl.addEventListener('click', (e) => {
  if (e.target === deleteModalEl) closeDeleteModal();
});

// Keyboard Shortcuts
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    if (!cardModalEl.classList.contains('hidden')) {
      closeCardModal();
      return;
    }
    if (!deleteModalEl.classList.contains('hidden')) {
      closeDeleteModal();
      return;
    }
  }

  // Disable navigation/flip shortcuts when typing or when modal is open
  const activeTag = document.activeElement ? document.activeElement.tagName : '';
  const isTyping =
    activeTag === 'INPUT' ||
    activeTag === 'TEXTAREA' ||
    activeTag === 'SELECT' ||
    (document.activeElement && document.activeElement.isContentEditable);

  if (isTyping || isAnyModalOpen()) {
    return;
  }

  if (e.code === 'Space') {
    e.preventDefault();
    toggleFlip();
  } else if (e.key === 'ArrowRight') {
    e.preventDefault();
    goNext();
  } else if (e.key === 'ArrowLeft') {
    e.preventDefault();
    goPrev();
  }
});

// Initialize App
initTheme();
state.cards = loadCards();
render();
