/**
 * ClaimShield / Health Claims Risk System — MongoDB Schema, Validation & Aggregation Script.
 * Run in mongosh:
 *   mongosh "mongodb://localhost:27017/claimshield" db/mongodb/schema_and_seed.js
 * Ideal for flexible GenAI documents, chat logs, raw Kaggle JSON snapshots & semi-structured claims.
 */

/* global db, print */

// 1. Claims Collection with strict JSON Schema validation
db.createCollection('claims', {
  validator: {
    $jsonSchema: {
      bsonType: 'object',
      required: ['claim_number', 'policy_number', 'provider_type', 'provider_specialty', 'billed_amount', 'risk_score', 'risk_level', 'status'],
      properties: {
        claim_number: { bsonType: 'string' },
        policy_number: { bsonType: 'string' },
        provider_type: { enum: ['Hospital', 'Clinic', 'Urgent Care', 'Laboratory', 'Pharmacy', 'Specialist Office'] },
        provider_specialty: { bsonType: 'string' },
        billed_amount: { bsonType: ['double', 'int', 'long'], minimum: 0.01 },
        num_procedures: { bsonType: 'int', minimum: 1 },
        distance_miles: { bsonType: ['double', 'int'], minimum: 0 },
        is_fraudulent: { bsonType: ['bool', 'null'] },
        risk_score: { bsonType: 'int', minimum: 0, maximum: 100 },
        risk_level: { enum: ['Low', 'Medium', 'High', 'Critical'] },
        status: { enum: ['Submitted', 'Under Review', 'Flagged', 'Investigating', 'Approved', 'Denied'] },
        risk_factors: { bsonType: 'array' },
      },
    },
  },
});

db.claims.createIndex({ claim_number: 1 }, { unique: true });
db.claims.createIndex({ policy_number: 1, service_date: -1 });
db.claims.createIndex({ risk_level: 1, risk_score: -1 });
db.claims.createIndex({ provider_type: 1, provider_specialty: 1 });

// 2. GenAI Artifacts & Chat Transcripts (natural document store fit)
db.createCollection('genai_artifacts');
db.genai_artifacts.createIndex({ user_id: 1, created_at: -1 });
db.genai_artifacts.createIndex({ claim_ref: 1 });

db.createCollection('chat_messages');
db.chat_messages.createIndex({ user_id: 1, created_at: 1 });

// 3. ETL Pipeline Run Logs
db.createCollection('etl_runs');
db.etl_runs.createIndex({ run_code: 1 }, { unique: true });
db.etl_runs.createIndex({ created_at: -1 });

// 4. Sample Seed Document (idempotent upsert)
db.claims.updateOne(
  { claim_number: 'CLM-8762' },
  {
    $setOnInsert: {
      claim_number: 'CLM-8762',
      policy_number: 'XAI215993963',
      provider_type: 'Laboratory',
      provider_specialty: 'Cardiology',
      billed_amount: 1883481.3,
      num_procedures: 2,
      distance_miles: 170.4,
      is_fraudulent: true,
      risk_score: 68,
      risk_level: 'High',
      status: 'Flagged',
      service_date: new Date('2025-01-17'),
      risk_factors: [
        { code: 'SPECIALTY_RISK', label: 'Provider Specialty Risk', points: 16 },
        { code: 'CLAIM_AMOUNT', label: 'Billing Amount Tier', points: 9 },
      ],
      created_at: new Date(),
    },
  },
  { upsert: true }
);

// 5. Example Aggregation Pipeline: Fraud Rate by Provider Type
const fraudByProviderTypePipeline = [
  { $match: { is_fraudulent: { $ne: null } } },
  {
    $group: {
      _id: '$provider_type',
      total_claims: { $sum: 1 },
      fraud_count: { $sum: { $cond: ['$is_fraudulent', 1, 0] } },
      avg_billed: { $avg: '$billed_amount' },
    },
  },
  {
    $project: {
      provider_type: '$_id',
      total_claims: 1,
      fraud_count: 1,
      fraud_rate_pct: { $round: [{ $multiply: [{ $divide: ['$fraud_count', '$total_claims'] }, 100] }, 1] },
      avg_billed: { $round: ['$avg_billed', 2] },
    },
  },
  { $sort: { fraud_rate_pct: -1 } },
];

print('ClaimShield MongoDB schema, indexes, and sample seed ready.');
printjson(db.claims.aggregate(fraudByProviderTypePipeline).toArray());
