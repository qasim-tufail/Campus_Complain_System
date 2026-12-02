# CampusCare — Campus Complaint & Maintenance System
Air University, Kharian Campus | Full Stack Development Lab | Fall 2026

## Windows setup (VS Code)
Install Node.js 22 LTS and MongoDB Community Server (run the MongoDB service), or use a MongoDB Atlas database connection string. Open this extracted folder in VS Code. Use two terminals.

Terminal 1 (PowerShell):
```powershell
cd backend
Copy-Item .env.example .env
npm install
npm run seed
npm run dev
```
Edit `.env` before seeding if using Atlas; replace JWT_SECRET with a private random string. API: http://localhost:5000/api/health. Seed only once. `npm run seed -- --reset` deletes all records in the configured database: use only on the dedicated demo database.

Terminal 2 (from project root):
```powershell
cd frontend
Copy-Item .env.local.example .env.local
npm install
npm run dev
```
Open http://localhost:3000. Keep both terminals running. For a production frontend build use `npm run build` then `npm start` in frontend.

## Demo accounts
All use password `Campus123!`. Emails: admin@campus.test, student1@campus.test, student2@campus.test, student3@campus.test, staff1@campus.test, staff2@campus.test. These are fictional accounts. Do not expose this demo publicly with these credentials.

## Demonstration
1. Admin overview shows 4 total, 2 Pending, 1 In Progress, 1 Resolved. Staff 1 has two active assignments.
2. Student 1 opens CMP-001, or submits a new complaint (CMP-005). Other students cannot access it.
3. Admin assigns CMP-001 to Staff 1. Staff 1 now has three active assignments; assigning another is rejected.
4. Staff 1 opens CMP-001 and starts work. Try completing without a note; it is rejected. Enter a repair note and complete.
5. Admin verifies the repair. Status becomes Resolved. Student 1 can see the full history after signing in again.
6. To demonstrate reassignment, use another active complaint before completion. Admin explicitly confirms reassignment to Staff 2.

## Architecture and ownership
Browser (Next.js React) → JSON REST API (Express) → Mongoose → MongoDB. JWT identifies the account; server enforces role and ownership. All six modules are represented in the UI and API.
- Muhammad Qasim Tufail (247225): Complaints and Staff Assignments. `backend/src/server.js` complaint routes and `rules.js` assignmentRule; frontend complaint form, filters, assignment actions.
- Sufyan Amjad (247237): Users and Categories. Login, password hashing, JWT middleware, user/category routes and forms.
- Kaleemullah Mudasar (247351): Status Tracking and Dashboard & Reports. Transition routes, history, dashboard aggregation, overview and activity timeline.

## Data model
User, Category, Complaint, Counter collections. Complaint references its category, student and assigned staff; history is embedded. Counter allocates unique complaint IDs. Password hashes are excluded from normal queries.

## Scope decisions
Assignment reserves capacity but status stays Pending until staff explicitly starts work, following numbered requirement 19. Awaiting verification is a flag within In Progress, not a fourth status. Active means assigned and not Resolved. Seed already includes CMP-001, so new submissions begin CMP-005. Staff 2 starts with zero active assignments (one resolved); workload examples are separate test scenarios. Reports filter status totals by category; workload remains campus-wide. Single API process serializes complaint mutations; multi-instance deployment would need database-level transactional capacity enforcement. This is a local educational application, not a hardened public production service.

## Tests
In backend run `npm test` for pure validation/workflow tests. See TEST-CHECKLIST.md for manual acceptance tests. Full integration requires installed npm dependencies and running MongoDB.
