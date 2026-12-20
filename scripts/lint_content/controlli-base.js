// Controlli di scripts/lint_content.js: campi presenti e tipi, testo del generatore, riferimenti ad altre domande, opzioni, risposta, difficoltà e area.
// checkQuestion chiama questa funzione con i campi della domanda e la lista
// errors da riempire; i controlli sono quelli che stavano in checkQuestion,
// identici e nello stesso ordine relativo.

const { GENERATOR_META, SELF_CONTRADICTION, DANGLING_REFERENCE } = require('./regole');

module.exports = function controlliBase(subject, classNum, area, question, options, answer, explanation, difficulty, active, errors) {
  // Check field presence and type
  if (!question || typeof question !== 'string' || !question.trim()) {
    errors.push({ level: 'error', field: 'question', msg: 'question is empty' });
  }

  // F3 QA red flags — these are blocking because they signal broken or leaked content.
  const fullText = `${question || ''} ${explanation || ''} ${(options || []).join(' ')}`;
  if (GENERATOR_META.test(fullText)) {
    errors.push({ level: 'error', field: 'text', msg: 'generator meta-text leaked into content' });
  }
  if (explanation && SELF_CONTRADICTION.test(explanation)) {
    errors.push({ level: 'error', field: 'explanation', msg: 'self-contradictory "all options qualify" explanation' });
  }
  if (question && DANGLING_REFERENCE.test(question)) {
    errors.push({ level: 'error', field: 'question', msg: 'dangling cross-reference in question (e.g. "domanda n.X" / "vedi sopra") — quiz questions must be self-contained' });
  }

  if (!Array.isArray(options) || options.length !== 4) {
    errors.push({ level: 'error', field: 'options', msg: `options must be array of 4 items, got ${options ? options.length : 'null'}` });
  }

  if (!answer || typeof answer !== 'string' || !answer.trim()) {
    errors.push({ level: 'error', field: 'answer', msg: 'answer is empty' });
  } else if (options && Array.isArray(options) && !options.includes(answer)) {
    errors.push({ level: 'error', field: 'answer', msg: 'answer not in options' });
  }

  if (!explanation || typeof explanation !== 'string' || !explanation.trim()) {
    errors.push({ level: 'warn', field: 'explanation', msg: 'explanation is empty or missing' });
  }

  if (difficulty === null || difficulty === undefined || ![1, 2, 3].includes(difficulty)) {
    errors.push({ level: 'error', field: 'difficulty', msg: `difficulty must be 1, 2, or 3, got ${difficulty}` });
  }

  if (!area || typeof area !== 'string' || !area.trim()) {
    errors.push({ level: 'warn', field: 'area', msg: 'area is empty or missing' });
  }
};
