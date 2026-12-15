/**
 * Static flashcard domain data, shared constants and payload validation.
 *
 * The starter deck is a curated set of software-engineering interview
 * concepts grouped into four categories. Everything else in the deck is
 * user-authored at runtime.
 *
 * @typedef {'Beginner' | 'Intermediate' | 'Advanced'} DifficultyLevel
 * @typedef {'unreviewed' | 'review' | 'mastered'} MasteryStatus
 *
 * @typedef {object} Flashcard
 * @property {string} id
 * @property {string} question
 * @property {string} answer
 * @property {string} category
 * @property {DifficultyLevel} difficulty
 * @property {MasteryStatus} mastery
 * @property {string} createdAt
 * @property {string} updatedAt
 *
 * @typedef {object} FlashcardFormInput
 * @property {string} question
 * @property {string} answer
 * @property {string} category
 * @property {DifficultyLevel} difficulty
 */

/** @type {readonly string[]} */
export const STARTER_CATEGORIES = [
  'Software Engineering',
  'Algorithms & DS',
  'Web & Mobile Dev',
  'System Design',
];

/** @type {readonly DifficultyLevel[]} */
export const DIFFICULTY_LEVELS = ['Beginner', 'Intermediate', 'Advanced'];

/** @type {readonly MasteryStatus[]} */
export const MASTERY_STATUSES = ['unreviewed', 'review', 'mastered'];

/** @type {readonly Flashcard[]} */
export const STARTER_FLASHCARDS = [
  {
    id: 'card-se-01',
    question: 'What does the Dependency Inversion Principle (DIP) in SOLID state?',
    answer:
      'High-level modules should not depend on low-level modules; both should depend on abstractions (interfaces). Abstractions should not depend on details — details should depend on abstractions.',
    category: 'Software Engineering',
    difficulty: 'Intermediate',
    mastery: 'unreviewed',
    createdAt: '2026-01-10T09:00:00.000Z',
    updatedAt: '2026-01-10T09:00:00.000Z',
  },
  {
    id: 'card-se-02',
    question: 'Explain the difference between unit testing and integration testing.',
    answer:
      'Unit testing verifies individual functions or classes in isolation (often using mocks or stubs), whereas integration testing validates how multiple modules, databases, or external services work together as a cohesive group.',
    category: 'Software Engineering',
    difficulty: 'Beginner',
    mastery: 'unreviewed',
    createdAt: '2026-01-10T09:05:00.000Z',
    updatedAt: '2026-01-10T09:05:00.000Z',
  },
  {
    id: 'card-se-03',
    question: 'What is idempotency in RESTful API design, and which HTTP methods are idempotent?',
    answer:
      'An operation is idempotent if executing it multiple times produces the same server state as executing it once. GET, HEAD, PUT, DELETE, OPTIONS and TRACE are idempotent; POST is not.',
    category: 'Software Engineering',
    difficulty: 'Intermediate',
    mastery: 'unreviewed',
    createdAt: '2026-01-10T09:10:00.000Z',
    updatedAt: '2026-01-10T09:10:00.000Z',
  },
  {
    id: 'card-algo-01',
    question: 'Why does QuickSort degrade to O(n²) in the worst case, and how is this mitigated?',
    answer:
      'QuickSort hits O(n²) when the chosen pivot consistently produces maximally unbalanced partitions (for example, already-sorted input with a naive first or last pivot). Mitigation relies on randomized pivot selection, median-of-three, or an Introsort fallback to HeapSort.',
    category: 'Algorithms & DS',
    difficulty: 'Intermediate',
    mastery: 'unreviewed',
    createdAt: '2026-01-10T09:15:00.000Z',
    updatedAt: '2026-01-10T09:15:00.000Z',
  },
  {
    id: 'card-algo-02',
    question: 'When should you choose Breadth-First Search (BFS) over Depth-First Search (DFS)?',
    answer:
      'Choose BFS when finding the shortest path in an unweighted graph or exploring nodes level by level. Choose DFS for topological sorting, cycle detection, connected components, or memory-constrained deep traversals.',
    category: 'Algorithms & DS',
    difficulty: 'Beginner',
    mastery: 'unreviewed',
    createdAt: '2026-01-10T09:20:00.000Z',
    updatedAt: '2026-01-10T09:20:00.000Z',
  },
  {
    id: 'card-algo-03',
    question:
      'How does an LRU Cache achieve O(1) time complexity for both get and put operations?',
    answer:
      'By combining a hash map (O(1) key-to-node lookup) with a doubly linked list (O(1) promotion of a node to the head on access and O(1) eviction of the tail node once capacity is reached).',
    category: 'Algorithms & DS',
    difficulty: 'Advanced',
    mastery: 'unreviewed',
    createdAt: '2026-01-10T09:25:00.000Z',
    updatedAt: '2026-01-10T09:25:00.000Z',
  },
  {
    id: 'card-web-01',
    question: 'What is the purpose of the Critical Rendering Path in web browsers?',
    answer:
      'It is the sequence of steps a browser executes to convert HTML, CSS and JavaScript into pixels on screen: building the DOM and CSSOM, combining them into a render tree, running layout (reflow), and painting composited layers.',
    category: 'Web & Mobile Dev',
    difficulty: 'Intermediate',
    mastery: 'unreviewed',
    createdAt: '2026-01-10T09:30:00.000Z',
    updatedAt: '2026-01-10T09:30:00.000Z',
  },
  {
    id: 'card-web-02',
    question: 'How do CSS Grid and Flexbox differ in primary layout intent?',
    answer:
      'Flexbox is one-dimensional — it distributes space along a single row or column axis. CSS Grid is two-dimensional — it controls rows and columns at the same time to define explicit tracks and named areas.',
    category: 'Web & Mobile Dev',
    difficulty: 'Beginner',
    mastery: 'unreviewed',
    createdAt: '2026-01-10T09:35:00.000Z',
    updatedAt: '2026-01-10T09:35:00.000Z',
  },
  {
    id: 'card-web-03',
    question: 'Why does React require stable, unique key props when rendering lists?',
    answer:
      'Keys let the reconciliation algorithm identify which items changed, were added or were removed between renders. Stable keys preserve component state and prevent unnecessary DOM destruction caused by index-based key shifting.',
    category: 'Web & Mobile Dev',
    difficulty: 'Beginner',
    mastery: 'unreviewed',
    createdAt: '2026-01-10T09:40:00.000Z',
    updatedAt: '2026-01-10T09:40:00.000Z',
  },
  {
    id: 'card-web-04',
    question: 'What separates GPU-composited animations from expensive layout thrashing in CSS?',
    answer:
      'Animating transform and opacity runs on the GPU compositor thread without triggering layout or paint. Animating width, height, top or margin forces continuous layout recalculation and paint cycles.',
    category: 'Web & Mobile Dev',
    difficulty: 'Advanced',
    mastery: 'unreviewed',
    createdAt: '2026-01-10T09:45:00.000Z',
    updatedAt: '2026-01-10T09:45:00.000Z',
  },
  {
    id: 'card-sys-01',
    question: 'What trade-off does the CAP Theorem describe for distributed data stores?',
    answer:
      'During a network partition (P), a distributed system must choose between linearizable consistency (C — every read receives the latest write or an error) and availability (A — every non-failing node returns a non-error response).',
    category: 'System Design',
    difficulty: 'Intermediate',
    mastery: 'unreviewed',
    createdAt: '2026-01-10T09:50:00.000Z',
    updatedAt: '2026-01-10T09:50:00.000Z',
  },
  {
    id: 'card-sys-02',
    question:
      'How does Consistent Hashing minimize cache invalidation when scaling cluster nodes?',
    answer:
      'Keys and server nodes are mapped onto the same hash ring. Adding or removing a node only redistributes roughly K/N keys (the ones adjacent to that node on the ring) instead of remapping nearly every key as modulo hashing does.',
    category: 'System Design',
    difficulty: 'Advanced',
    mastery: 'unreviewed',
    createdAt: '2026-01-10T09:55:00.000Z',
    updatedAt: '2026-01-10T09:55:00.000Z',
  },
];

/**
 * @param {unknown} value
 * @returns {value is DifficultyLevel}
 */
export function isDifficultyLevel(value) {
  return value === 'Beginner' || value === 'Intermediate' || value === 'Advanced';
}

/**
 * @param {unknown} value
 * @returns {value is MasteryStatus}
 */
export function isMasteryStatus(value) {
  return value === 'unreviewed' || value === 'review' || value === 'mastered';
}

/**
 * Normalizes one untrusted record into a valid flashcard, or returns null.
 * Missing identifiers and timestamps are generated rather than rejected so
 * that hand-written import files stay convenient to author.
 *
 * @param {unknown} raw
 * @returns {Flashcard | null}
 */
export function validateFlashcardRecord(raw) {
  if (!raw || typeof raw !== 'object') return null;

  const candidate = /** @type {Record<string, unknown>} */ (raw);
  const question = typeof candidate.question === 'string' ? candidate.question.trim() : '';
  const answer = typeof candidate.answer === 'string' ? candidate.answer.trim() : '';
  const category = typeof candidate.category === 'string' ? candidate.category.trim() : '';

  if (question.length < 3 || answer.length < 1 || category.length < 1) {
    return null;
  }

  const nowIso = new Date().toISOString();
  const id =
    typeof candidate.id === 'string' && candidate.id.trim().length > 0
      ? candidate.id.trim()
      : `card-${crypto.randomUUID()}`;

  return {
    id,
    question,
    answer,
    category,
    difficulty: isDifficultyLevel(candidate.difficulty) ? candidate.difficulty : 'Intermediate',
    mastery: isMasteryStatus(candidate.mastery) ? candidate.mastery : 'unreviewed',
    createdAt: typeof candidate.createdAt === 'string' ? candidate.createdAt : nowIso,
    updatedAt: typeof candidate.updatedAt === 'string' ? candidate.updatedAt : nowIso,
  };
}

/**
 * Accepts either a bare array of cards or a stored envelope with a `cards`
 * array, then normalizes and de-duplicates the entries.
 *
 * @param {unknown} payload
 * @returns {{ valid: boolean, cards: Flashcard[], error?: string }}
 */
export function validateDeckImport(payload) {
  let rawList;

  if (Array.isArray(payload)) {
    rawList = payload;
  } else if (
    payload &&
    typeof payload === 'object' &&
    Array.isArray(/** @type {Record<string, unknown>} */ (payload).cards)
  ) {
    rawList = /** @type {Record<string, unknown>} */ (payload).cards;
  } else {
    return {
      valid: false,
      cards: [],
      error:
        'Invalid JSON format. Expected an array of flashcards or an object with a "cards" array.',
    };
  }

  /** @type {Flashcard[]} */
  const parsedCards = [];
  const seenIds = new Set();

  for (const item of /** @type {unknown[]} */ (rawList)) {
    const validated = validateFlashcardRecord(item);
    if (!validated) continue;

    let uniqueId = validated.id;
    while (seenIds.has(uniqueId)) {
      uniqueId = `${validated.id}-${Math.random().toString(36).slice(2, 6)}`;
    }
    seenIds.add(uniqueId);
    parsedCards.push({ ...validated, id: uniqueId });
  }

  if (parsedCards.length === 0) {
    return {
      valid: false,
      cards: [],
      error:
        'No valid flashcards were found in the imported file. Each card needs a question, an answer and a category.',
    };
  }

  return { valid: true, cards: parsedCards };
}
