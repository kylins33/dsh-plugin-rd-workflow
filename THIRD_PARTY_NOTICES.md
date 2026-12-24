# Third-party notices

## Matt Pocock skills

This bundle includes the skills from [mattpocock/skills](https://github.com/mattpocock/skills) version 1.3.2, commit `6634aff3416b6cd9cc6ac825ab68349096ff35eb` (2026-12-19).

- Upstream license: MIT
- Copyright (c) 2026 Matt Pocock
- License copy: [licenses/mattpocock-skills-LICENSE.txt](./licenses/mattpocock-skills-LICENSE.txt)

The 39 skill directories are copied from the upstream `skills/<bucket>/<name>/` layout into a flat `skills/<name>/` layout so DSH's one-level skill discovery can find them. Their `SKILL.md`, references, and auxiliary files are otherwise unmodified. All 20 `engineering`, 7 `productivity`, 9 `in-progress`, and 3 `misc` skills are included; the upstream `deprecated` bucket contains no skills. The upstream repository's own `README.md`, plugin manifests, scripts, and documentation are not included.

Upstream project metadata is recorded in [upstream.json](./upstream.json).

## pstack (design reference)

The new verification, rule-enforcement, and agent-facing documentation-audit workflows in this bundle were informed by [pstack](https://github.com/cursor/plugins/tree/main/pstack) by Lauren Tan (Poteto).

- Upstream license: MIT
- Copyright (c) 2026 Lauren Tan
- License copy: [licenses/pstack-LICENSE.txt](./licenses/pstack-LICENSE.txt)

No pstack skill files are copied verbatim into this bundle; the `rd-verify`, `rd-correct`, and `rd-audit` skill texts are written for DSH and the `docs/rd/` workflow.
