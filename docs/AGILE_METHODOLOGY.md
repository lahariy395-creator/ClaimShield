# Agile Methodology Documentation (Scrum Framework)

**Project:** Health Insurance Claims Management & Fraud Risk Assessment System  
**Methodology:** Agile Scrum (Iterative 2-week sprints, continuous testing & CI/CD)

---

## 1. Product Vision & Goals
Deliver an intelligent, secure, and user-friendly web platform that enables policyholders to submit medical claims seamlessly while empowering insurance adjusters, SIU investigators, and admins to detect, explain, and prevent healthcare fraud using **Machine Learning**, **RAG AI Chatbots**, **Generative AI**, **ETL Pipelines**, and **AWS Cloud Infrastructure**.

## 2. Scrum Roles & Responsibilities
| Role | Responsibility |
|------|----------------|
| **Product Owner** | Prioritizes backlog, defines acceptance criteria (security, Kaggle accuracy, UI polish). |
| **Scrum Master** | Facilitates sprint planning, daily stand-ups, reviews, and removes blockers. |
| **Backend / Data Engineer** | Node.js REST API, Spring Boot microservice, SQLite/PostgreSQL/MongoDB schemas, ETL pipeline. |
| **AI / ML Engineer** | Feature engineering, Random Forest / LR / GNB / Ensemble training, prompt optimization & RAG. |
| **Frontend Engineer** | Glassmorphic light/dark UI, HD login page, responsive charts, scrollable sidebar & chatbot widget. |
| **QA & DevOps Engineer** | Unit/API/Frontend/Security test suites, Postman/OpenAPI, Docker, AWS CloudFormation & GitHub Actions. |

## 3. Product Backlog & Sprint Plan (6 Sprints)
| Sprint | Goal & Key Deliverables | Story Points | Status |
|--------|-------------------------|--------------|--------|
| **Sprint 1** | Auth (Login/Register), `scrypt` hashing, HMAC tokens, RBAC, Light/Dark theme, HD Login Page | 13 | ✅ Done |
| **Sprint 2** | Kaggle CSV ingestion (39,600 rows), SQLite WAL schema, covering indexes, 1,000 providers | 18 | ✅ Done |
| **Sprint 3** | Supervised ML suite (LR, GNB, RF, Ensemble), evaluation metrics, Confusion Matrix & Accuracy Gate | 21 | ✅ Done |
| **Sprint 4** | ETL Pipeline (`etl_runs`, 6 data-quality checks), Health Benchmarks & Cohort Cost Estimator | 13 | ✅ Done |
| **Sprint 5** | RAG AI Chatbot, GenAI Studio (4 document types), Prompt Engineering v2 & Injection Firewall | 18 | ✅ Done |
| **Sprint 6** | Spring Boot 3.3, Multi-DB (Postgres/Mongo), Automated Tests, Benchmarks, Postman/OpenAPI & AWS CI/CD | 21 | ✅ Done |

**Total Velocity:** 104 Story Points delivered across 6 sprints (~17.3 pts/sprint avg).

## 4. Key User Stories & Acceptance Criteria
- **US-01 (Policyholder):** *As a member, I want to register and submit medical claims with live risk previews so I know my claim status immediately.*
  - AC: Valid email & 8+ char password enforced; auto policy ID assigned; claim scored 0–100 before saving.
- **US-02 (Adjuster):** *As an adjuster, I want to filter 20,100 claims by provider type, specialty, and risk level so I can review high-risk payouts first.*
  - AC: Server-side pagination returns ≤25 rows in <50ms; approve/deny/escalate updates status & audit log.
- **US-03 (SIU Investigator):** *As an investigator, I want ML fraud probabilities and a GenAI SIU Case Brief so I can gather evidence faster.*
  - AC: Ensemble & per-model probabilities displayed; brief preserves exact claim IDs, amounts & codes.
- **US-04 (Admin / DevOps):** *As an admin, I want automated security checks, accuracy gates, and AWS IaC so deployments are safe and repeatable.*
  - AC: `npm test` and `npm run test:accuracy` pass 100% before GitHub Actions deploys to ECR/ECS.

## 5. Scrum Ceremonies
- **Sprint Planning:** Select backlog stories matching team capacity & define sprint goal.
- **Daily Stand-up (15 min):** Yesterday / Today / Blockers.
- **Sprint Review / Demo:** Live walkthrough of dashboard, ML accuracy, chatbot, and test suite results.
- **Sprint Retrospective:** Capture improvements (e.g., replaced low-res login image with 1344×756 HD photo; added scrollable sidebar + topbar settings gear icon; removed verbose prompts for 70%+ token reduction).

## 6. Definition of Done (DoD)
1. Code passes syntax check (`node --check`).
2. Unit, API, Frontend, and Security tests pass (`npm test`).
3. ML Accuracy Gate passes (`npm run test:accuracy`: Acc ≥ 80%, AUC ≥ 82%).
4. Security validation enforced (HttpOnly cookies, RBAC 403, parameterized SQL, prompt firewall, security headers).
5. API contract updated in `tests/api/openapi.yaml` and `claimshield.postman_collection.json`.
6. Responsive UI verified visually in Light and Dark themes.
