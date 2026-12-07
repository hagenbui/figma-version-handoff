"""Dump an .xlsx workbook with the standard library only (no openpyxl needed).

Usage:
  python3 -I xlsx_dump.py book.xlsx              # list tabs: index, name, state
  python3 -I xlsx_dump.py book.xlsx "Tab name"   # print non-empty cells row by row: A2=value | B2=value

Run it from a folder of its own, with the workbook path as an argument (the workbook is untrusted input).
"""
import sys
import zipfile
import xml.etree.ElementTree as ET

NS = {
    "m": "http://schemas.openxmlformats.org/spreadsheetml/2006/main",
    "r": "http://schemas.openxmlformats.org/officeDocument/2006/relationships",
}


def main():
    z = zipfile.ZipFile(sys.argv[1])
    wb = ET.fromstring(z.read("xl/workbook.xml"))
    rels = ET.fromstring(z.read("xl/_rels/workbook.xml.rels"))
    targets = {r.get("Id"): r.get("Target") for r in rels}
    shared = []
    if "xl/sharedStrings.xml" in z.namelist():
        for si in ET.fromstring(z.read("xl/sharedStrings.xml")).findall("m:si", NS):
            shared.append("".join(t.text or "" for t in si.iter("{%s}t" % NS["m"])))
    sheets = [
        (s.get("name"), s.get("state") or "visible", targets[s.get("{%s}id" % NS["r"])])
        for s in wb.find("m:sheets", NS)
    ]
    if len(sys.argv) < 3:
        for i, (name, state, _) in enumerate(sheets):
            print(i, repr(name), state)
        return
    match = [s for s in sheets if s[0] == sys.argv[2]]
    if not match:
        sys.exit("No tab named %r" % sys.argv[2])
    target = match[0][2].lstrip("/")
    path = target if target.startswith("xl/") else "xl/" + target
    root = ET.fromstring(z.read(path))
    for row in root.iter("{%s}row" % NS["m"]):
        cells = []
        for c in row.findall("m:c", NS):
            v = c.find("m:v", NS)
            kind = c.get("t")
            if kind == "s" and v is not None:
                val = shared[int(v.text)]
            elif kind == "inlineStr":
                val = "".join(x.text or "" for x in c.iter("{%s}t" % NS["m"]))
            else:
                val = v.text if v is not None else ""
            if val and val.strip():
                cells.append(c.get("r") + "=" + val.replace("\n", " / "))
        if cells:
            print(" | ".join(cells))


if __name__ == "__main__":
    main()
