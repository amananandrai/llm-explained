"""Build assets/data.js from data/curriculum.json and data/paper-links.json.
Run: python3 scripts/build_data.py

data/curriculum.json holds the parts, each page's title and outline (what it covers, its animation,
its widgets, tables and core maths) and each page's reference list.
data/paper-links.json maps a reference's text to its URL, or to a list of [label, url] pairs.
"""
import json, re, pathlib

root = pathlib.Path(__file__).resolve().parent.parent
course = json.loads((root / "data/curriculum.json").read_text(encoding="utf-8"))
links = json.loads((root / "data/paper-links.json").read_text(encoding="utf-8"))

A = lambda label, url: f'<a href="{url}" target="_blank" rel="noopener">{label}</a>'
missing = set()
for rows in course["papers"].values():
    for row in rows:
        out_refs = []
        for ref in row["refs"].split("; "):
            plain = re.sub(r"<[^>]+>", "", ref)
            v = links.get(plain)
            if v is None:
                if "<a " not in ref: missing.add(plain)
                out_refs.append(ref)
            elif isinstance(v, str):
                out_refs.append(A(plain, v))
            else:
                out_refs.append("; ".join(A(l, u) for l, u in v))
        row["refs"] = "; ".join(out_refs)
if missing:
    print("WARNING: no link for:", *sorted(missing), sep="\n  ")

out = {"parts": course["parts"], "modules": course["modules"], "papers": course["papers"]}
(root / "assets/data.js").write_text("window.PLAN = " + json.dumps(out, ensure_ascii=False) + ";\n", encoding="utf-8")
print(len(out["parts"]), "parts,", len(out["modules"]), "pages,", len(out["papers"]), "reference rows")
