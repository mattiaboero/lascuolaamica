#!/usr/bin/env node

const fs = require('fs');
const path = require('path');

const SUBJECTS = ['matematica', 'problemi', 'italiano', 'inglese', 'civica', 'geografia', 'storia', 'scienze'];
const JSON_DIR = path.join(__dirname, '..', 'json');

// I controlli stanno in scripts/lint_content/, uno per argomento; i dati che
// usano (errori comuni, liste di nomi, GRAMMATICA) in regole.js. checkQuestion
// li chiama in fila con i campi della domanda e la lista errors.
const controlliBase = require('./lint_content/controlli-base');
const controlliTesto = require('./lint_content/controlli-testo');
const controlliGrammatica = require('./lint_content/controlli-grammatica');
const controlliConsegna = require('./lint_content/controlli-consegna');
const controlliOpzioni = require('./lint_content/controlli-opzioni');
const controlliSpiegazioni = require('./lint_content/controlli-spiegazioni');
const controlliMatematica = require('./lint_content/controlli-matematica');
const controlliInglese = require('./lint_content/controlli-inglese');

function checkQuestion(subject, classNum, area, question, options, answer, explanation, difficulty, active) {
  const errors = [];
  controlliBase(subject, classNum, area, question, options, answer, explanation, difficulty, active, errors);
  controlliTesto(subject, classNum, area, question, options, answer, explanation, difficulty, active, errors);
  controlliGrammatica(subject, classNum, area, question, options, answer, explanation, difficulty, active, errors);
  controlliConsegna(subject, classNum, area, question, options, answer, explanation, difficulty, active, errors);
  controlliOpzioni(subject, classNum, area, question, options, answer, explanation, difficulty, active, errors);
  controlliSpiegazioni(subject, classNum, area, question, options, answer, explanation, difficulty, active, errors);
  controlliMatematica(subject, classNum, area, question, options, answer, explanation, difficulty, active, errors);
  controlliInglese(subject, classNum, area, question, options, answer, explanation, difficulty, active, errors);

  return errors;
}

function processSubject(subject) {
  const jsonFile = path.join(JSON_DIR, `${subject}.json`);

  if (!fs.existsSync(jsonFile)) {
    return { subject, total: 0, errors: 0, warnings: 0, details: [] };
  }

  const data = JSON.parse(fs.readFileSync(jsonFile, 'utf-8'));

  let questions = [];
  for (const v of Object.values(data)) {
    if (Array.isArray(v)) {
      questions = v;
      break;
    }
  }

  let totalErrors = 0;
  let totalWarnings = 0;
  const errorDetails = [];

  questions.forEach((q, idx) => {
    const errs = checkQuestion(
      subject,
      q.class,
      q.area,
      q.question,
      q.options,
      q.answer,
      q.explanation,
      q.difficulty,
      q.active
    );

    errs.forEach(err => {
      if (err.level === 'error') {
        totalErrors++;
      } else if (err.level === 'warn') {
        totalWarnings++;
      }

      // Store first few errors per subject for reporting
      if (errorDetails.length < 10) {
        errorDetails.push({
          idx,
          id: q.id,
          field: err.field,
          msg: err.msg,
          level: err.level,
        });
      }
    });
  });

  return {
    subject,
    total: questions.length,
    errors: totalErrors,
    warnings: totalWarnings,
    details: errorDetails,
  };
}

function main() {
  console.log('\n=== Content Linting Report ===\n');

  let totalErrors = 0;
  let totalWarnings = 0;

  console.log(`${'Subject'.padEnd(15)} ${'Total'.padEnd(8)} ${'Errors'.padEnd(8)} ${'Warnings'.padEnd(8)}`);
  console.log('='.repeat(50));

  const results = [];

  SUBJECTS.forEach(subject => {
    const result = processSubject(subject);
    results.push(result);

    console.log(`${result.subject.padEnd(15)} ${String(result.total).padEnd(8)} ${String(result.errors).padEnd(8)} ${String(result.warnings).padEnd(8)}`);

    totalErrors += result.errors;
    totalWarnings += result.warnings;
  });

  console.log('='.repeat(50));
  console.log(`${'TOTAL'.padEnd(15)} ${''.padEnd(8)} ${String(totalErrors).padEnd(8)} ${String(totalWarnings).padEnd(8)}\n`);

  // Print error details
  if (totalErrors > 0 || totalWarnings > 0) {
    console.log('=== First errors/warnings (per subject) ===\n');
    results.forEach(result => {
      if (result.details.length > 0) {
        console.log(`${result.subject}:`);
        result.details.slice(0, 3).forEach(detail => {
          const prefix = detail.level === 'error' ? '❌' : '⚠️ ';
          console.log(`  ${prefix} [id: ${detail.id}] ${detail.field}: ${detail.msg}`);
        });
        console.log();
      }
    });
  }

  if (totalErrors > 0) {
    console.log(`\n❌ ${totalErrors} blocking error(s) found.\n`);
    process.exit(1);
  } else if (totalWarnings > 0) {
    console.log(`\n⚠️  ${totalWarnings} warning(s) found (not blocking).\n`);
    process.exit(0);
  } else {
    console.log('✅ All content checks passed.\n');
    process.exit(0);
  }
}

main();
