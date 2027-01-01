'use strict';

/**
 * Automated ML Accuracy Gate Check.
 * Validates trained models against strict minimum production quality thresholds.
 * Exits with code 0 on PASS, code 1 on FAIL (CI/CD ready).
 */

const { getModelSummary } = require('../lib/mlPredictor');

const THRESHOLDS = {
  ensemble_accuracy_min: 90.0,
  rf_auc_min: 82.0,
  rf_recall_min: 75.0,
  rf_f1_min: 62.0,
};

function main() {
  const summary = getModelSummary();
  if (!summary.available) {
    console.error('FAIL: ML models.json not found. Run `node ml/train_models.js` first.');
    process.exit(1);
  }

  const ens = summary.metrics.ensemble;
  const rf = summary.metrics.random_forest;

  const checks = [
    { name: 'Ensemble Holdout Accuracy', actual: ens.accuracy, min: THRESHOLDS.ensemble_accuracy_min },
    { name: 'Random Forest ROC-AUC', actual: rf.auc, min: THRESHOLDS.rf_auc_min },
    { name: 'Random Forest Recall', actual: rf.recall, min: THRESHOLDS.rf_recall_min },
    { name: 'Random Forest F1 Score', actual: rf.f1, min: THRESHOLDS.rf_f1_min },
  ];

  let allPassed = true;
  console.log('=== ML ACCURACY & QUALITY GATE ===');
  for (const c of checks) {
    const ok = c.actual >= c.min;
    if (!ok) allPassed = false;
    console.log(`${ok ? 'PASS' : 'FAIL'} | ${c.name.padEnd(28)} actual=${c.actual}%  min=${c.min}%`);
  }

  if (!allPassed) {
    console.error('QUALITY GATE FAILED.');
    process.exit(1);
  }
  console.log('QUALITY GATE PASSED — Models approved for production deployment.');
}

main();
