# Proposed Shared Memory Promotions (`memory/proposed-promotions.md`)

Staging queue managed by `scripts/promote-memory.js` (`/promote-memory`). Candidates staged here have passed deterministic denylist and PII scanning against `profile/denylist.json` (`INV-PRIVACY`) and await explicit Principal approval (`--approve <ID>`) or rejection (`--reject <ID>`).

- **Schema Version**: `2.1`
- **Privacy Class**: `SHARED_SCRUBBED_STAGING`

---

## Promotion Queue

| ID | Date | Source Matter (Scrubbed Archetype) | Target | Category | Privacy Class | Status | Summary |
|---|---|---|---|---|---|---|---|
