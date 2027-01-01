'use strict';

/**
 * Multi-Database Architecture Descriptor & Adapter Registry.
 * Active live runtime engine defaults to SQLite (`node:sqlite`), while
 * PostgreSQL 16 (RDS) and MongoDB 7 (document store) schemas, indexes,
 * and Docker profiles are ready for production deployment.
 */

const fs = require('node:fs');
const path = require('node:path');

function getDatabaseStatus(sqliteDb) {
  const activeEngine = (process.env.DB_ENGINE || 'sqlite').toLowerCase();
  const pgSchemaPath = path.join(__dirname, 'postgres', 'schema.sql');
  const mongoSchemaPath = path.join(__dirname, 'mongodb', 'schema_and_seed.js');

  let sqliteTables = 0;
  try {
    sqliteTables = sqliteDb
      .prepare(`SELECT COUNT(*) AS c FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%'`)
      .get().c;
  } catch {
    sqliteTables = 0;
  }

  return {
    active_engine: activeEngine,
    engines: [
      {
        engine: 'SQLite (SQL)',
        status: 'Active',
        role: 'Primary live relational store (zero-config local runtime)',
        tables: sqliteTables,
        location: 'db/claimshield_kaggle.db',
      },
      {
        engine: 'PostgreSQL 16',
        status: fs.existsSync(pgSchemaPath) ? (process.env.DATABASE_URL ? 'Configured' : 'Schema Ready') : 'Missing',
        role: 'Production PostgreSQL relational database + Spring Boot JPA target',
        schema_file: 'db/postgres/schema.sql',
        docker_profile: 'docker compose --profile databases up postgres',
      },
      {
        engine: 'MongoDB 7 (NoSQL)',
        status: fs.existsSync(mongoSchemaPath) ? (process.env.MONGODB_URI ? 'Configured' : 'Schema Ready') : 'Missing',
        role: 'Document store for GenAI artifacts, chat transcripts & JSON aggregations',
        schema_file: 'db/mongodb/schema_and_seed.js',
        docker_profile: 'docker compose --profile databases up mongodb',
      },
    ],
  };
}

module.exports = { getDatabaseStatus };
