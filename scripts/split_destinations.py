#!/usr/bin/env python3
"""Split monolithic data/destinations.json into data/index.json + data/destinations/<id>.json."""
import json
import os
import sys

SRC = os.path.join("data", "destinations.json")
OUT_DIR = os.path.join("data", "destinations")
INDEX_PATH = os.path.join("data", "index.json")

if not os.path.exists(SRC):
    print(f"Error: {SRC} not found.", file=sys.stderr)
    sys.exit(1)

with open(SRC, "r", encoding="utf-8") as f:
    raw = json.load(f)

destinations = raw.get("destinations", [])
if not destinations:
    print("Error: No destinations found in data/destinations.json.", file=sys.stderr)
    sys.exit(1)

os.makedirs(OUT_DIR, exist_ok=True)
ids = []
for dest in destinations:
    dest_id = dest.get("id")
    if not dest_id:
        print(f"Error: Destination missing 'id': {dest.get('name')}", file=sys.stderr)
        sys.exit(1)
    ids.append(dest_id)
    out_path = os.path.join(OUT_DIR, f"{dest_id}.json")
    with open(out_path, "w", encoding="utf-8") as out:
        json.dump(dest, out, indent=2, ensure_ascii=False)
        out.write("\n")

index_payload = {
    "last_updated": raw.get("last_updated", ""),
    "destinations": ids,
}
with open(INDEX_PATH, "w", encoding="utf-8") as f:
    json.dump(index_payload, f, indent=2, ensure_ascii=False)
    f.write("\n")

print(f"Successfully split {len(ids)} destinations into {OUT_DIR}/ and wrote {INDEX_PATH}.")
