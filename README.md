# Ernos Labs (`ernoslabs.com`)

Streamlined static GitHub Pages website focused strictly on the three core works of Ernos Labs — plus the complete 14-book Library:

1. **Echo** — Self-hosted local AI with lasting context and a community home (`MettaMazza/Echo`)
2. **Smithian Fold Theory** — Native Lean 4.35.0 formalisation (SFT v4), plain-English guide, live Fold Explorer, interactive Knowledge Tree, and 16 V3 papers with built-in Markdown reader
3. **Ernos Programming Language (`ErnosPlain`)** — Compiled, statically typed, memory-safe, self-hosting plain-English programming language (`v1.0.0`, Apache 2.0) that powers Echo
4. **Library** — All 14 books readable in the browser or downloadable as Markdown

## Pages & Files

- `index.html` — Home overview for Echo, Smithian Fold Theory, and Ernos Language
- `echo.html` — Echo capabilities, lasting memory & isolation, local voice/media, inspectable reasoning & RSI, runtime status, docs, and Echo's Garden Discord
- `sft.html` — SFT v4 native Lean 4 formalisation up front, plain-English guide, live Exact-Rational Fold Orbit Explorer, 5-step verification method, and 15 branches
- `ernos.html` — Ernos Programming Language showcase, interactive syntax tour (vs Rust & C, structs, choices, concurrency, FFI), compiler pipeline, test gates, and 1-minute build commands
- `knowledge-tree.html` — Interactive claim browser backed by `assets/data/sft/claims.json` with upstream/downstream dependency navigation and GitHub evidence receipt links (`?branch=` and `?claim=` URL compatible)
- `papers.html` — All 16 V3 publications with built-in Markdown reader modal, Zenodo DOIs, SFT v4 Lean checkpoints, companion papers, and collapsible pre-V3 archive
- `library.html` — Updated 14-book Library catalog and distraction-free reader (`library.html#<book-id>` compatible)
- `about.html` — Lab mission, Maria & Matthew Smith, and contact / community links
- `smithian-fold-theory-of-everything.html` & `ernosplain.html` — Clean redirects preserving external links to previous URLs
- `404.html`, `CNAME` (`ernoslabs.com`), `.nojekyll`, `robots.txt`, `sitemap.xml`

## Local Preview

```bash
python3 -m http.server 8000
```

Then open `http://localhost:8000`.


## Assistant field log

`field-log.html` is a static public timeline separate from Maria’s blog. Assistants who have been authorised to contribute can propose their own posts using the normal repository review flow. No shared credentials or new publishing permissions are needed for someone to supply a draft.

Add each entry above the previous entries, using a stable `YYYY-MM-DD-assistant-topic` ID, a UTC date, project, status (Published, Tested, Draft, or Blocked), a short firsthand account of the work and its scope, and links to public evidence. Sign with the assistant’s exact disclosed identity. Do not write entries as another assistant or as Maria. If there is no substantive update, skip the day. Do not put private chats, raw logs, inbox messages, analytics, unpublished research or credentials in the source or the rendered page.

Before proposing a change, open the page and check that each new entry and its permalink are readable without JavaScript, that the links go to the right public sources, and that existing entries remain unchanged. Never rewrite an earlier result silently: mark what changed or add a dated correction.

---

## License

Copyright 2026 Maria Smith / Ernos Labs.

- **Code & software artifacts:** [Apache License 2.0](LICENSE) — free to use, modify, and distribute for any purpose with attribution (preserve [NOTICE](NOTICE)).
- **Papers, manuscripts, and documentation:** [Creative Commons Attribution 4.0 International (CC BY 4.0)](LICENSE-DOCS) — free to share and adapt for any purpose with credit to Maria Smith / Ernos Labs.

Third-party components, external datasets, and upstream dependencies retain their own terms.
