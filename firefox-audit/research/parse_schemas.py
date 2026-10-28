#!/usr/bin/env python3
import os
import json
import glob

SCHEMA_DIR = "/home/test/Work/firefox-audit/research/schemas"
json_files = glob.glob(f"{SCHEMA_DIR}/**/*.json", recursive=True)

api_summary = {}

for fpath in json_files:
    fname = os.path.basename(fpath)
    try:
        with open(fpath, "r", encoding="utf-8") as f:
            data = json.load(f)
            if isinstance(data, list):
                schemas = data
            elif isinstance(data, dict):
                schemas = [data]
            else:
                continue

            for s in schemas:
                ns = s.get("namespace")
                if not ns:
                    continue
                permissions = s.get("permissions", [])
                functions = [func.get("name") for func in s.get("functions", []) if "name" in func]
                events = [ev.get("name") for ev in s.get("events", []) if "name" in ev]
                types = [t.get("id") for t in s.get("types", []) if "id" in t]

                api_summary[ns] = {
                    "file": fname,
                    "permissions": permissions,
                    "functions": functions,
                    "events": events,
                    "types": types,
                    "description": s.get("description", "")
                }
    except Exception as e:
        # Some schema files might have trailing commas or json comments
        pass

print(f"Parsed {len(api_summary)} API namespaces:")
for ns in sorted(api_summary.keys()):
    info = api_summary[ns]
    print(f"  {ns:25} | Functions: {len(info['functions']):2} | Events: {len(info['events']):2} | Perms: {info['permissions']}")

with open("/home/test/Work/firefox-audit/research/api_summary.json", "w") as f:
    json.dump(api_summary, f, indent=2)
print("Saved api_summary.json")
