# figma-version-handoff

A Claude skill that compares two versions of an app's screens in Figma (v1 vs v1.1) and hands the differences to developers:
a "Màn thay đổi" change board on the canvas, a written change list, or a row-by-row check of a product sheet.

- Skill: `skills/figma-version-handoff/SKILL.md`
- Board layout: `skills/figma-version-handoff/references/board-format.md`
- Sheet check: `skills/figma-version-handoff/references/sheet-crosscheck.md`
- Scripts: `diff_sections.js` and `build_board.js` (paste into `use_figma`), `xlsx_dump.py` (read an .xlsx with the standard library)

Works with design-hagent: in a design-hagent file it follows that skill's claims, done check and changelog.

Local only: `skills/*/evals/` (real test inputs) and `workspace/` (test runs) are git-ignored.
