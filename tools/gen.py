# Builds design/market-rebrand/src/data.js from the live market API snapshot.
import json, sys
home = json.load(open(sys.argv[1]))["data"]
cats = json.load(open(sys.argv[2]))["data"]
IMG = "https://avani.s3.ir-thr-at1.arvanstorage.ir/"
UNIT = {"PER_UNIT": "عدد", "PER_KILOGRAM": "کیلوگرم", "PER_GRAM": "کیلوگرم"}

def prod(x):
    pr = next((p for p in x["prices"] if p["price_type"] == "retail"), x["prices"][0])
    disc = pr.get("discounted_price")
    return {
        "id": x["id"], "n": x["name"], "img": IMG + x["image"] if x.get("image") else "",
        "u": UNIT.get(x["online_sale_unit"], "عدد"), "cat": (x.get("category") or {}).get("name", ""),
        "p": round((disc if disc else pr["price"]) / 10), "o": round(pr["price"] / 10) if disc else 0,
        "off": pr.get("discount_percentage") or 0,
        "max": x.get("max_quantity"),
    }

out = {"slider": [], "packages": [], "branch": None,
       "categories": [{"id": c["id"], "name": c["name"], "img": IMG + c["image"], "color": c.get("color")} for c in cats if c.get("image")]}
for s in sorted(home["sections"], key=lambda s: s["position"]):
    if s.get("visibale") is False: continue
    v = s["value"]
    if s["type"] == "SLIDER": out["slider"] = [i["url"] for i in v]
    elif s["type"] == "PRODUCT_PACKAGE":
        out["packages"].append({"title": v["title"], "special": v["packages_type"] == "special",
            "bg": v.get("background_color"), "titleImg": IMG + v["title_image"] if v.get("title_image") else "",
            "items": [prod(x) for x in v["variants_data"] if x.get("prices")]})
    elif s["type"] == "BRANCH_INFO": out["branch"] = v
print("// Snapshot of the live market API (dynamic/limited + categories). Regenerate with tools/gen.py.")
print("window.MARKET_DATA = " + json.dumps(out, ensure_ascii=False) + ";")
