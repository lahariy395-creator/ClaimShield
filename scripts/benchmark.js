'use strict';

/**
 * Code & Prompt Optimization Benchmark Script.
 * Measures real ML inference latency, SQLite indexed query speed, and prompt token reduction.
 */

const { performance } = require('node:perf_hooks');
const { getDb } = require('../db/database');
const { predictClaim } = require('../lib/mlPredictor');
const { getPromptOptimizationReport } = require('../lib/prompts');

function percentile(arr, p) {
  const sorted = [...arr].sort((a, b) => a - b);
  return sorted[Math.min(sorted.length - 1, Math.floor((p / 100) * sorted.length))];
}

function main() {
  const db = getDb();

  // 1. ML Ensemble Inference Latency (500 runs)
  const sample = {
    provider_type: 'Specialist Office',
    provider_specialty: 'Cardiology',
    claim_type: 'Laboratory',
    admission_type: 'Elective',
    billed_amount: 980000,
    num_procedures: 9,
    distance_miles: 720,
    length_of_stay: 0,
    submitted_late: true,
  };
  const mlTimes = [];
  for (let i = 0; i < 500; i += 1) {
    const t0 = performance.now();
    predictClaim(sample);
    mlTimes.push(performance.now() - t0);
  }

  // 2. Indexed SQLite Filtered Query Latency (100 runs over 20,100 rows)
  const stmt = db.prepare(`SELECT id, claim_number, billed_amount, risk_score FROM claims WHERE provider_type = ? AND risk_level = ? ORDER BY risk_score DESC LIMIT 25`);
  const sqlTimes = [];
  for (let i = 0; i < 100; i += 1) {
    const t0 = performance.now();
    stmt.all('Specialist Office', 'Critical');
    sqlTimes.push(performance.now() - t0);
  }

  // 3. Prompt Token Optimization Report
  const promptReport = getPromptOptimizationReport();

  console.log('=== PERFORMANCE & OPTIMIZATION BENCHMARK ===');
  console.log(`ML Ensemble Inference (500 runs):  p50=${percentile(mlTimes, 50).toFixed(3)}ms  p95=${percentile(mlTimes, 95).toFixed(3)}ms`);
  console.log(`SQLite Indexed Query (100 runs):   p50=${percentile(sqlTimes, 50).toFixed(3)}ms  p95=${percentile(sqlTimes, 95).toFixed(3)}ms`);
  console.log(`Prompt Optimization (v1 -> v2):    ${promptReport.total_v1_tokens} -> ${promptReport.total_v2_tokens} tokens (${promptReport.overall_reduction_pct}% saved)`);
}

main();
