---
name: figma-version-handoff
description: Compare two versions of an app's screens in Figma (v1 vs v1.1, old vs new section, "before/after") and hand the differences to developers as a "Màn thay đổi" change board, a written change list, or a check against a product/BA sheet. Use this whenever the user asks for a version comparison, dev handoff, "what changed between v1 and v1.1", "màn thay đổi", "so sánh version", "soát xem còn thiếu", or pastes a product sheet (As-is / To-be / Status) to check against Figma, even if they only give a Figma link and a version name.
---

# Figma version handoff

Turn "here is v1, here is v1.1" into something a developer can build from without opening every frame: which screens changed, what changed on each, which are new or gone, which are untouched, and what is still undecided.

The hard part is not drawing the board. It is being right about the differences. Every lesson below comes from a real handoff where a quick text diff missed a change, or a screen looked identical but was not.

## Before you start

- If the file belongs to the design-hagent system (it has a page AGENT RULES or AGENT RULES (PROJECT)), load `design-hagent` first and follow its process: claim before writing, notes in Vietnamese, done check after each batch, a CHANGELOG line, release the claim. Load `figma-use` before the first `use_figma` call either way.
- Ask only what you cannot find: which file, which two versions, and whether a reference board exists. If the user gives a reference board link (often in another file), read its structure and copy its layout, not its colors or fonts. The board uses the target file's own text styles and color variables.
- Writing is a separate step from finding. If the user asked for a list or a check, report it and do not touch the canvas until they say so.

## 1. Find the pairs

List the page's top-level sections and their child sections in one read. Versions usually live as sibling sections (`v1`, `v1.1`) with flow sections inside (`3. Scan Hand` and `3. Scan Hand v1.1`). Pair flows by their number and topic, not by exact name.

Watch for:
- A flow section parented inside the wrong version section. It can sit over the v1 area on the canvas but belong to `v1.1` in the layer tree. Compare absolute positions, and say so instead of assuming.
- Two sections with the same name inside one version. One of them is usually a copy meant for the other version.
- Flows with no partner. A flow with only a new version is "Mới" (new). A flow with only an old version is either removed or not copied yet; ask.
- The "v1" copy may already contain some of the new changes (someone updated it before copying). If a sheet says a change is Done but the diff shows no difference, this is usually why. Say so on the board.

## 2. Diff every pair

Run `scripts/diff_sections.js` (paste into `use_figma`, set the pair ids). For each new-version screen it finds the old screen by path and name, then:

1. exports both at 0.25 scale and compares the PNG bytes. Identical bytes mean unchanged. This catches visual-only changes (art, order, icons, layout) that a text diff misses.
2. for changed pairs, lists added and removed visible texts and app parts, and the height change.
3. lists screens only in the new version (NEW) and only in the old one (REMOVED).

Then look before you write. Screenshot every changed pair (at most five `node.screenshot()` images per call; a sixth is dropped silently, and sometimes fewer come back, so re-shoot missing ones in a call of their own). Small byte differences (a few hundred bytes) are often only the status bar time or a background; confirm with a screenshot and list them as unchanged with that reason.

Read the diff with judgment:
- A NEW and a REMOVED screen are often one screen renamed or renumbered. Pair them by role (Review, Result, Leave dialog) and say "v1: 4.10 → 4.23".
- Text that moved into a part's own text, or a new part version (`App/FeatureTile Version=1 → 1.1`), is a real change even when the screenshot looks similar.
- Removed `(ads)` variants are a change worth one line, not one cell each.

## 3. Write the change notes

One short note per changed screen, in the team's language (Vietnamese for design-hagent files), saying what a developer must do differently: what was added, removed, renamed, reordered, resized. Quote changed copy exactly, before → after. Name the part when it changed (`App/SelectField`, `New Badge 1.2`). Say when a change also applies to the ads copy, so ads copies do not need their own cells.

Also collect, for each flow, the screens that did not change ("Không đổi: 2.3, 2.4 …"), so the developer knows the list is complete.

## 4. Build the board (only when asked to write)

Follow `references/board-format.md` and use `scripts/build_board.js` as the starting point. In short: a new section to the right of the new-version section, one frame inside, title with the date and "(bấm số màn để mở màn …)", one group per flow, cells with old and new thumbnails, a linked screen number, the screen name and the note; "Mới" groups for flows with no old version; a "Cần chốt" list at the end.

Thumbnails are images, so build them in the same call that exports them. An image created in one call and attached in a later call can come back blank; if a thumbnail is blank, export again at a slightly different scale (for a new image hash) and attach it at once.

After building: run the done check (design-hagent files), take one small screenshot of the board and of any group you changed, and fix cropped cells and generic layer names ("Frame") before you report.

## 5. Check against a product sheet

When the user pastes a sheet link (BA / PO "function order", As-is / To-be / Status), read `references/sheet-crosscheck.md`. Check every row against Figma, not just the board, and sort each row into: done and on the board, done but invisible in the diff (and why), different from the sheet, missing, or not checkable (dead link, behavior only). Report first. When the user decides, the usual rule is: where design and sheet differ, keep the design; where the sheet asks for something design lacks, add it.

## 6. Cần chốt (open items)

End every handoff with the things a developer would otherwise guess, each one line with the screen number:
- duplicate screen names (two frames both named "3.3 …"), and a screen name that disagrees with the label drawn on it
- copy typos found while diffing
- spec documents (PRD, event tables) that still point at a removed screen, for example a limit check on a consent screen that no longer exists
- conflicts between the sheet and the design rules
- stale notes: Dev Mode annotations (`node.annotations`) and sticky notes that still describe the old design (a "Not sure" button that is now a grid tile, "Steps=9" on an 8-step flow). Search annotations as well as text layers; they are not text nodes.
- flows not compared and why

Do not fix these silently. Fixing a screen, renaming a frame or rewriting a note is a design change: list it, and do it when the user says so. After a fix, update the board cell and its thumbnail, and remove the item from "Cần chốt".

## Report

Lead with what changed per flow in a few lines, then what was not compared, then the open items. Link the board section. Say which checks ran (done check counts, screenshots) and anything you could not verify.
