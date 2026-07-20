# SPS-9 PR draft (owner: push + open/update)

Use after committing local test/doc deltas and aligning remote (`git push --force-with-lease` if history was rewritten).

**Title:** `SPS-9: APK demo — OpenAPI, ADR-009 Flutter, auth/posts CRUD`

**Base:** `main` · **Head:** `feature/SPS-9-apk-demo-auth-posts-crud-end-to-end`

## Summary

- **SPS-9** closes the v0.2 path: OpenAPI export + Swagger DTOs, hand-maintained `packages/api_client`, ADR-009 Flutter migration (get_it, go_router, domain/use-cases, SessionNotifier), backend E2E for `/auth/me`, GET/DELETE posts.
- Flutter verification gaps filled: `LoginUseCase`, `SessionNotifier`, `AuthRepositoryImpl` clear-on-DioException, login → posts widget happy path.
- Authority: [`SPS-9-v02-apk-demo-verification.md`](./SPS-9-v02-apk-demo-verification.md).

## Test plan

- [x] `npm run verify:backend`
- [x] `flutter analyze` + `flutter test`
- [x] `flutter build apk --dart-define=API_BASE_URL=http://10.0.2.2:3000/api/v1`
- [ ] Owner: §5 device demo (register → CRUD → logout → kill/relaunch)
- [ ] After demo: check APK exit box in `PRODUCT_ROADMAP.md`

## Owner push commands (agent does not run git)

```powershell
# After staging the new tests + docs:
git add frontend/test docs/ai/SPS-9-v02-apk-demo-verification.md docs/ai/SPS-9-PR-DRAFT.md docs/product/PRODUCT_ROADMAP.md AGENTS_LOG.md CHANGELOG.md
git commit -m "test(frontend): close SPS-9 verification checklist coverage"
git fetch origin
git push --force-with-lease origin HEAD
gh pr create --draft --title "SPS-9: APK demo — OpenAPI, ADR-009 Flutter, auth/posts CRUD" --body-file docs/ai/SPS-9-PR-DRAFT.md
```
