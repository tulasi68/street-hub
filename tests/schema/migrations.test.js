#!/usr/bin/env node
/**
 * Schema / migration integrity tests for StreetHub D1 migrations.
 * Runs every SQL file in migrations/ against a fresh SQLite DB and
 * asserts foreign-key integrity + expected core tables.
 *
 * Usage: node tests/schema/migrations.test.js
 * Exit 0 = pass, non-zero = fail.
 */

const { execFileSync, execSync } = require('child_process');
const fs = require('fs');
const path = require('path');
const os = require('os');

const ROOT = path.resolve(__dirname, '../..');
const MIGRATIONS_DIR = path.join(ROOT, 'migrations');
const DB_PATH = path.join(os.tmpdir(), `street-hub-test-${process.pid}.db`);

function fail(msg) {
  console.error('FAIL:', msg);
  process.exitCode = 1;
}

function ok(msg) {
  console.log('  ✓', msg);
}

function runSqlite(sql, db = DB_PATH) {
  return execFileSync('sqlite3', [db], {
    input: sql,
    encoding: 'utf8',
  }).trim();
}

function main() {
  console.log('StreetHub schema / migration tests\n');

  // Ensure sqlite3 is available
  try {
    execSync('sqlite3 -version', { stdio: 'pipe' });
  } catch {
    fail('sqlite3 CLI not found. Install it (e.g. apt install sqlite3 / brew install sqlite).');
    return;
  }

  // Clean slate
  if (fs.existsSync(DB_PATH)) fs.unlinkSync(DB_PATH);

  const files = fs
    .readdirSync(MIGRATIONS_DIR)
    .filter((f) => f.endsWith('.sql'))
    .sort();

  if (files.length === 0) {
    fail('No migration files found in migrations/');
    return;
  }

  console.log(`Applying ${files.length} migration(s)…`);
  for (const file of files) {
    const full = path.join(MIGRATIONS_DIR, file);
    const sql = fs.readFileSync(full, 'utf8');
    try {
      runSqlite(sql);
      ok(`Applied ${file}`);
    } catch (e) {
      fail(`Migration ${file} failed:\n${e.stderr || e.message}`);
      return;
    }
  }

  // Foreign key integrity
  const fkViolations = runSqlite('PRAGMA foreign_key_check;');
  if (fkViolations) {
    fail(`Foreign key violations:\n${fkViolations}`);
  } else {
    ok('No foreign-key violations');
  }

  // Core tables must exist
  const tables = runSqlite(
    "SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%' ORDER BY name;"
  )
    .split('\n')
    .filter(Boolean);

  const required = [
    'users',
    'units',
    'stores',
    'store_categories',
    'orders',
    'messages',
  ];

  for (const t of required) {
    if (tables.includes(t)) ok(`Table present: ${t}`);
    else fail(`Missing required table: ${t}`);
  }

  // Seed categories from 0001
  const catCount = Number(runSqlite('SELECT COUNT(*) FROM store_categories;'));
  if (catCount >= 5) ok(`store_categories seeded (${catCount} rows)`);
  else fail(`Expected seeded store_categories, got ${catCount}`);

  // Role check constraint exists (smoke by inserting invalid role should fail)
  try {
    runSqlite(
      "INSERT INTO users (id, phone, name, role, status) VALUES ('t1', '9999999999', 'T', 'hacker', 'pending');"
    );
    fail('users.role CHECK constraint did not reject invalid role');
  } catch {
    ok('users.role CHECK rejects invalid values');
  }

  // Clean up
  try {
    fs.unlinkSync(DB_PATH);
  } catch (_) {}

  if (process.exitCode) {
    console.log('\nSchema tests FAILED');
  } else {
    console.log('\nSchema tests PASSED');
  }
}

main();
