# Comprehensive Test Case Matrix (Frontend, Backend, Security, ML & ETL)

| Test ID | Category | Test Case Description | Expected Result | Automated Coverage |
|---------|----------|----------------------|-----------------|--------------------|
| **FE-01** | Frontend | Open `http://127.0.0.1:3456/` (even with active cookie) | Redirects `302` to `/login.html` | `tests/api.test.js` |
| **FE-02** | Frontend | Login page renders HD background image, form IDs & theme icon | Loads `login-bg-hq.jpg`, `#login-form`, Sun/Moon toggle | `tests/frontend.test.js` |
| **FE-03** | Frontend | Register page renders password meter & role selector | `#pw-meter-bar` and `name="role"` present | `tests/frontend.test.js` |
| **FE-04** | Frontend | Dashboard contains all 14 view panels + floating chatbot | All required IDs present; no `Extract → Transform` text | `tests/frontend.test.js` |
| **FE-05** | Frontend | Sidebar scroll slider + topbar Settings gear icon | `.sidebar` has `overflow-y: auto` & `data-nav="profile"` | `tests/frontend.test.js` |
| **FE-06** | Frontend | CSS structural integrity | Balanced `{` and `}` braces | `tests/frontend.test.js` |
| **BE-01** | Backend | `GET /api/health` | `200 OK` with `status: "ok"` | `tests/api.test.js` |
| **BE-02** | Backend | `GET /api/dashboard/summary` | Returns 20,100+ fraud, 4,500 enhanced, 15,000 health, 1,000 hospitals | `tests/api.test.js` |
| **BE-03** | Backend | Claims CRUD (`POST` → `GET` → `PATCH /review` → `DELETE`) | Full lifecycle succeeds (`201`, `200`, `200`, `200`) | `tests/api.test.js` |
| **BE-04** | Backend | Multi-DB status (`GET /api/databases/status`) | Reports SQLite (Active), PostgreSQL 16, MongoDB 7 | `tests/api.test.js` |
| **BE-05** | Backend | Prompt optimization report (`GET /api/prompts/report`) | Overall token reduction > 50% | `tests/api.test.js` |
| **BE-06** | Backend | RAG AI Chatbot (`POST /api/ai/chat`) | Answers accurately with live SQLite/ML context | `tests/api.test.js` |
| **SEC-01** | Security | Salted `scrypt` password hashing & timing-safe verification | Unique hashes; wrong password rejected | `tests/unit.backend.test.js` |
| **SEC-02** | Security | Tampered HMAC session token | `verifyToken()` returns `null`; API returns `401` | `tests/unit.backend.test.js`, `tests/security.test.js` |
| **SEC-03** | Security | Unauthenticated access to protected APIs | Returns `401 Unauthorized` | `tests/security.test.js` |
| **SEC-04** | Security | Policyholder tries staff endpoints (`/alerts`, `/audit-logs`, `/etl/run`) | Returns `403 Forbidden` | `tests/api.test.js` |
| **SEC-05** | Security | SQL injection payload in search query (`' OR '1'='1' --`) | Neutralized safely; returns `0` matches | `tests/security.test.js` |
| **SEC-06** | Security | Path traversal (`GET /../../server.js`) | Blocked (`403`/`404`) | `tests/security.test.js` |
| **SEC-07** | Security | HTTP security headers & cookie flags | `nosniff`, `DENY`, `HttpOnly`, `SameSite=Lax` | `tests/security.test.js` |
| **SEC-08** | Security | Prompt-injection attack on AI Chatbot | Blocked by Prompt-Firewall (`blocked: true`) | `tests/unit.backend.test.js`, `tests/api.test.js` |
| **ML-01** | ML | High-risk Specialist Office Cardiology profile | Risk level `Critical`, score ≥ 70, ML verdict `Likely Fraudulent` | `tests/unit.backend.test.js`, `tests/api.test.js` |
| **ML-02** | ML | Low-risk Inpatient Emergency Hospital profile | Risk level `Low`, score < 28 | `tests/unit.backend.test.js` |
| **ML-03** | ML | Automated Accuracy Quality Gate (`npm run test:accuracy`) | Ensemble Acc ≥ 80%, RF AUC ≥ 82%, Recall ≥ 75%, F1 ≥ 62% | `ml/accuracy_check.js` |
| **ETL-01** | ETL | Run pipeline over 3 Kaggle CSVs | 39,600 rows validated, quality ≥ 90%, JSON exported | `etl/pipeline.js` |
