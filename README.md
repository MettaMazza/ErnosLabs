# Ernos Labs (`ernoslabs.com`)

Streamlined static GitHub Pages website focused strictly on the three core works of Ernos Labs — plus the complete 14-book Library:

1. **Echo** — Local-first AI agents with lasting memory (`Echo`, `EchoLite`, `EchoOffGrid`)
2. **Smithian Fold Theory** — Native Lean 4.35.0 formalisation (SFT v4), plain-English guide, live Fold Explorer, interactive Knowledge Tree, and 16 V3 papers with built-in Markdown reader
3. **Ernos Programming Language (`ErnosPlain`)** — Compiled, statically typed, memory-safe, self-hosting plain-English programming language (`v1.0.0`, MIT) that powers Echo and EchoLite
4. **Library** — All 14 books readable in the browser or downloadable as Markdown

## Pages & Files

- `index.html` — Home overview for Echo, Smithian Fold Theory, and Ernos Language
- `echo.html` — Echo software suite (`Echo`, `EchoLite`, `EchoOffGrid`), comparison table, architecture commitments, and Echo's Garden Discord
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
