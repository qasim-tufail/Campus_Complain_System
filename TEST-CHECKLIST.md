# Acceptance checklist (27 proposal jobs)
Reset demo database between independent scenarios if needed. These are manual tests to perform, not claims of executed integration tests.

1. Admin creates a student with a fresh roll (247001 already exists in seed); verify list.
2. Repeat same roll; expect duplicate error.
3. Student sees own complaints only; admin sees all.
4. Create staff; verify assignment dropdown excludes students.
5. Verify five initial categories.
6. Add Equipment again; expect duplicate error.
7. Submit without category; browser/API rejects.
8. Open seeded CMP-001; verify Pending. Submit another complaint; expect unique CMP-005.
9. Leave location blank; expect rejection.
10. Open detail; verify title, location, category, description, date, status.
11. Student 2 searches Lab 2; cannot see Student 1 complaint; admin can.
12. Filter Pending; only Pending rows.
13. Start CMP-001 as staff; student cannot edit; API rejects direct PUT.
14. Assign CMP-001 to Staff 1; verify staff work list.
15. With three active assignments, attempt fourth; expect rejection (create extra complaint if needed).
16. Send POST /complaints/:id/assign with reassign:false on assigned complaint; expect rejection.
17. Explicitly reassign to Staff 2; verify both lists.
18. Send assignment request with student JWT; expect 403.
19. Submit, assign, then start as assigned staff; verify status.
20. Complete with empty note; expect rejection.
21. Complete with repair note; remains In Progress, awaiting verification.
22. Admin verifies; Resolved and history updated.
23. Sign out and back in as student; verify history persists.
24. Fresh seed overview: 4 total, 2 Pending, 1 In Progress, 1 Resolved.
25. Filter Equipment; only Equipment counts and rows.
26. Fresh seed Staff 1 active 2, Staff 2 active 0; assign an unassigned complaint to Staff 2 and verify 2 and 1.
27. Resolve a complaint; verify updated counts.
