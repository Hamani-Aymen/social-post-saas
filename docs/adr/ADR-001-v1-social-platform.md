# ADR-001: v1.0 Social Platform — LinkedIn

**Date**: 2026-05-31  
**Status**: **Superseded** (2026-06-10)  
**Superseded by**: [`docs/product/SCOPE.md`](../product/SCOPE.md), [`docs/product/PRODUCT_DEFINITION.md`](../product/PRODUCT_DEFINITION.md)

---

## Supersession notice

This ADR selected **LinkedIn** as the v1.0 integration platform. That decision was an **engineering spike** and does **not** match the product owner's vision.

**Current product direction (owner-defined 2026-06-10):**

- **Market:** Algeria e-commerce sellers
- **MVP wedge A:** Post only — one video to **Facebook, Instagram, and TikTok**
- **LinkedIn:** Explicitly out of scope

Stashed LinkedIn integration code is **not** the product path. Rewrite `integrations/` for Meta + TikTok on a later implementation branch.

Do not reference this ADR for active product decisions. Use [`SCOPE.md`](../product/SCOPE.md).

---

## Historical record (archived decision)

### Context (2026-05-31)

v1.0 was scoped as real OAuth and synchronous publish to one platform from the Android app.

### Decision (revoked)

LinkedIn was chosen for B2B demo ergonomics.

### Why superseded

Product workshop (2026-06-10): repo purpose is **Algeria social-commerce** (cross-posting for e-commerce), not LinkedIn B2B posting.

---

## References

- [`docs/product/SCOPE.md`](../product/SCOPE.md)
- [`docs/product/PRODUCT_DEFINITION.md`](../product/PRODUCT_DEFINITION.md)
- [`docs/features/integrations.md`](../features/integrations.md) (to be updated for Meta/TikTok)
