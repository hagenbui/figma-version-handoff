# Board format ("Màn thay đổi")

The board is for developers. They scan it group by group, click a screen number to jump to the real frame, and read one note per cell. Keep it that simple.

## Placement

- A new SECTION on the same page, to the right of the new-version section (x = right edge + 200, same top). Check nothing else is there.
- Name: `Màn thay đổi · v1 → v1.1 · DD/MM/YY` (use the real version names).
- One auto-layout FRAME inside the section (vertical, fill bg-secondary or the file's equivalent, padding card-padding, gap section-gap, radius radius-surface, stroke border-subtle). Resize the section to the frame + 200 after every change.

## Order of groups

1. Title text: `Màn thay đổi · v1 → v1.1 · cập nhật DD/MM/YY (bấm số màn để mở màn v1.1)`.
2. One group per compared flow, in flow-number order. Heading = flow number and name, hyperlinked to the new-version flow section. Under it, a group note: the unchanged screens ("Không đổi: …") and anything the developer must know for the whole flow (a renumbering table, "bỏ toàn bộ bản (ads)").
3. "Mới · N …" groups for flows that exist only in the new version.
4. "Cần chốt và ghi chú cho dev": one text line per open item, starting with "• ".

## Cells

| Cell | Thumbnails | Number links to | Name |
|---|---|---|---|
| changed | old + new, labels "v1" / "v1.1" | new frame | screen name; add "(v1: 4.10)" if renumbered |
| new | new only | new frame | name + " · mới" |
| removed | old only | old frame | name + " · đã bỏ" |
| new in a "Mới" group or a long list | one thumbnail, no note (compact) | that frame | name |
| no old version exists | snapshot taken just before your edit, label "trước" | new frame | name |

Each full cell: thumbnails row, screen number (title style, accent color, underline, `hyperlink = {type:'NODE', value:id}`), screen name (label style, secondary color), change note (body style). Width = two 160 px thumbnails + gap + padding; compact cells = one thumbnail + padding. Rows are horizontal auto layout with wrap, fixed width about 3000 px, so long flows break into lines.

Split a big flow into labeled rows ("Màn giữ lại, đổi nội dung", "Câu hỏi v1 · đã bỏ", "Câu hỏi v1.1 · mới") rather than one long row.

## Style rules

- Every fill, stroke, padding, gap and radius bound to the file's variables; every text on a local text style. Set each bound paint's stored color to the variable's resolved value.
- Name every frame (no "Frame"): "Row", "Before after", "Thumbnail column", the cell as "<number> <name>".
- Thumbnail: rectangle 160 wide, height from the frame's ratio, IMAGE fill scaleMode FIT, stroke border-subtle. Export at 0.5 scale.
- Text that wraps: `textAutoResize = 'HEIGHT'` and FILL width, set after appending.
- Set cell width after its children are in, then `counterAxisSizingMode = 'FIXED'`, `primaryAxisSizingMode = 'AUTO'`. A cell narrower than its thumbnails clips them (done check "content cropped").

## Updating an existing board

Find cells by name prefix and change only the text nodes named "Screen number", "Screen name", "Change note". Refresh a thumbnail by exporting the frame again in the same call. Rewrite "Cần chốt" lines in place (clone the first line as a template when you need more). Remove items that are fixed.
