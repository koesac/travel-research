#!/usr/bin/env python3
import json
from pathlib import Path

dest_path = Path("data/destinations.json")
patch_path = Path("patches/kenya-destination.json")

data = json.loads(dest_path.read_text(encoding="utf-8"))
kenya = json.loads(patch_path.read_text(encoding="utf-8"))

destinations = data["destinations"]
existing_idx = next((i for i, d in enumerate(destinations) if d.get("id") == kenya["id"]), None)

if existing_idx is not None:
    kenya["rank"] = destinations[existing_idx]["rank"]
    destinations[existing_idx] = kenya
    action = "Updated"
else:
    max_rank = max((d.get("rank", 0) for d in destinations), default=0)
    kenya["rank"] = max_rank + 1
    destinations.append(kenya)
    action = "Added"

data["meta"]["last_updated"] = "2027-01-02"
dest_path.write_text(json.dumps(data, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
print(f"{action} '{kenya['id']}' at rank {kenya['rank']} in {dest_path} (total: {len(destinations)} destinations).")
