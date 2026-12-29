# More job sites and a wider filter

**Goal:** see every new entry-level IT support, light computer or customer support job in Kosovo in one Telegram chat.

**Sources:** KosovaJob (already there), ePunësimi (state portal, newest 10 pages), PortalPune (homepage lists every job).
Checked and skipped: OfertaPune (repeats KosovaJob), Telegrafi Jobs (nothing relevant), Duapune (mostly Tirana), OfertaSuksesi (classifieds).

**Groups:** ⭐ IT support, helpdesk, technician, admin, networks, junior security · 💻 data entry, e-commerce, back office, testing · 🎧 customer support and call centre.
**Dropped:** programming, data/AI engineering, DevOps, senior and management roles, sales, jobs needing German, French etc., jobs abroad.
A title that mixes support and programming is still sent.

**Approaches:** (1) extend the one workflow, chosen: one memory, so repeats across sites are easy to drop. (2) One workflow per site: isolated, but no shared memory. (3) Rewrite outside n8n: more to maintain for no gain.

**Rules**
- The same title at the same company on two sites is sent once.
- One broken site never stops the others. Six failed checks in a row (6 hours) send a warning, then one a week.
- A job counts as sent only after Telegram accepts the message.
- IDs already sent by the old version stay remembered.

**Not doing:** LinkedIn, automatic applications, konkursi.rks-gov.net (PortalPune carries some of its jobs).
