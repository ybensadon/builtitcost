#!/usr/bin/env python3
"""
Writes the static location data the per-unit estimator uses. Nothing here runs at request time.

  data/location/zip-cbsa-state.json   ZIP (2020 ZCTA) -> CBSA (metro or micro) and state
  data/location/city-cbsa.json        OMB principal cities -> CBSA and state (the "no ZIP" city box)
  data/location/oews-trade-wages-2025.json  BLS OEWS May 2025 hourly median wage (H_MEDIAN)
                                            for the install trades: national, every state + DC,
                                            and every metropolitan area BLS publishes

Sources (all public US government files, no login, no key):
  Census 2020 ZCTA to county relationship file
    https://www2.census.gov/geo/docs/maps-data/data/rel2020/zcta520/tab20_zcta520_county20_natl.txt
  Census 2020 ZCTA to county subdivision file and the Connecticut town -> planning region crosswalk
    https://www2.census.gov/geo/docs/maps-data/data/rel2020/zcta520/tab20_zcta520_cousub20_natl.txt
    https://www2.census.gov/geo/docs/reference/ct_change/ct_cou_to_cousub_crosswalk.txt
  OMB / Census CBSA delineation files, July 2023 (list 1: county -> CBSA; list 2: principal cities)
    https://www2.census.gov/programs-surveys/metro-micro/geographies/reference-files/2023/delineation-files/list1_2023.xlsx
    https://www2.census.gov/programs-surveys/metro-micro/geographies/reference-files/2023/delineation-files/list2_2023.xlsx
  BLS OEWS May 2025 (released 2026), national / state / metropolitan area files
    https://www.bls.gov/oes/special-requests/oesm25nat.zip
    https://www.bls.gov/oes/special-requests/oesm25st.zip
    https://www.bls.gov/oes/special-requests/oesm25ma.zip

Method (spec section 3.3 route B, 3.5):
  * Each ZCTA goes to the county holding most of its land plus water area; the county gives the state
    and, through list 1, the CBSA. ZCTAs in no CBSA keep only the state.
  * Connecticut: the 2020 relationship file uses the old CT counties, while the 2023 delineations (and
    OEWS) use the nine planning regions. CT ZCTAs are therefore assigned through county subdivisions
    (towns): ZCTA -> town with the most area (tab20_zcta520_cousub20_natl.txt) -> planning region
    (Census ct_cou_to_cousub_crosswalk.txt).
  * A wage BLS does not publish ("*", "#", "**") is stored as null, never filled in.

The script uses only the Python standard library (it reads .xlsx files as zip + XML).
BLS refuses downloads without an identifying User-Agent, so one is sent.
Run:  python3 scripts/gen-estimator-location-data.py [--cache DIR]
"""
import argparse
import datetime
import io
import json
import os
import re
import sys
import urllib.request
import xml.etree.ElementTree as ET
import zipfile

ZCTA_URL = "https://www2.census.gov/geo/docs/maps-data/data/rel2020/zcta520/tab20_zcta520_county20_natl.txt"
ZCTA_COUSUB_URL = "https://www2.census.gov/geo/docs/maps-data/data/rel2020/zcta520/tab20_zcta520_cousub20_natl.txt"
CT_CROSSWALK_URL = "https://www2.census.gov/geo/docs/reference/ct_change/ct_cou_to_cousub_crosswalk.txt"
LIST1_URL = "https://www2.census.gov/programs-surveys/metro-micro/geographies/reference-files/2023/delineation-files/list1_2023.xlsx"
LIST2_URL = "https://www2.census.gov/programs-surveys/metro-micro/geographies/reference-files/2023/delineation-files/list2_2023.xlsx"
OEWS = {
    "nat": "https://www.bls.gov/oes/special-requests/oesm25nat.zip",
    "st": "https://www.bls.gov/oes/special-requests/oesm25st.zip",
    "ma": "https://www.bls.gov/oes/special-requests/oesm25ma.zip",
}
USER_AGENT = "BuildItCost-data-build/1.0 (info@builditcost.com)"

# Install trades (standard SOC 2018 codes as used by OEWS). Keys are stable ids used by the engine.
TRADES = [
    ("roofers", "47-2181", "Roofers"),
    ("painters", "47-2141", "Painters, construction and maintenance"),
    ("carpetInstallers", "47-2041", "Carpet installers"),
    ("floorLayers", "47-2042", "Floor layers, except carpet, wood, and hard tiles"),
    ("tileSetters", "47-2044", "Tile and stone setters"),
    ("carpenters", "47-2031", "Carpenters"),
    ("cementMasons", "47-2051", "Cement masons and concrete finishers"),
    ("drywallInstallers", "47-2081", "Drywall and ceiling tile installers"),
]

FIPS = {
    "01": "AL", "02": "AK", "04": "AZ", "05": "AR", "06": "CA", "08": "CO", "09": "CT", "10": "DE", "11": "DC",
    "12": "FL", "13": "GA", "15": "HI", "16": "ID", "17": "IL", "18": "IN", "19": "IA", "20": "KS", "21": "KY",
    "22": "LA", "23": "ME", "24": "MD", "25": "MA", "26": "MI", "27": "MN", "28": "MS", "29": "MO", "30": "MT",
    "31": "NE", "32": "NV", "33": "NH", "34": "NJ", "35": "NM", "36": "NY", "37": "NC", "38": "ND", "39": "OH",
    "40": "OK", "41": "OR", "42": "PA", "44": "RI", "45": "SC", "46": "SD", "47": "TN", "48": "TX", "49": "UT",
    "50": "VT", "51": "VA", "53": "WA", "54": "WV", "55": "WI", "56": "WY",
}
STATE_NAMES = {
    "AL": "Alabama", "AK": "Alaska", "AZ": "Arizona", "AR": "Arkansas", "CA": "California", "CO": "Colorado",
    "CT": "Connecticut", "DE": "Delaware", "DC": "District of Columbia", "FL": "Florida", "GA": "Georgia",
    "HI": "Hawaii", "ID": "Idaho", "IL": "Illinois", "IN": "Indiana", "IA": "Iowa", "KS": "Kansas",
    "KY": "Kentucky", "LA": "Louisiana", "ME": "Maine", "MD": "Maryland", "MA": "Massachusetts",
    "MI": "Michigan", "MN": "Minnesota", "MS": "Mississippi", "MO": "Missouri", "MT": "Montana",
    "NE": "Nebraska", "NV": "Nevada", "NH": "New Hampshire", "NJ": "New Jersey", "NM": "New Mexico",
    "NY": "New York", "NC": "North Carolina", "ND": "North Dakota", "OH": "Ohio", "OK": "Oklahoma",
    "OR": "Oregon", "PA": "Pennsylvania", "RI": "Rhode Island", "SC": "South Carolina", "SD": "South Dakota",
    "TN": "Tennessee", "TX": "Texas", "UT": "Utah", "VT": "Vermont", "VA": "Virginia", "WA": "Washington",
    "WV": "West Virginia", "WI": "Wisconsin", "WY": "Wyoming",
}
NAME_TO_ABBR = {v: k for k, v in STATE_NAMES.items()}

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
OUT = os.path.join(ROOT, "data", "location")


def fetch(url, cache):
    name = url.rsplit("/", 1)[1]
    if cache:
        path = os.path.join(cache, name)
        if os.path.exists(path) and os.path.getsize(path) > 10000:
            with open(path, "rb") as f:
                return f.read()
    req = urllib.request.Request(url, headers={"User-Agent": USER_AGENT})
    with urllib.request.urlopen(req, timeout=300) as resp:
        data = resp.read()
    if cache:
        os.makedirs(cache, exist_ok=True)
        with open(os.path.join(cache, name), "wb") as f:
            f.write(data)
    return data


NS = "{http://schemas.openxmlformats.org/spreadsheetml/2006/main}"


def col_index(ref):
    letters = re.match(r"[A-Z]+", ref).group(0)
    n = 0
    for ch in letters:
        n = n * 26 + (ord(ch) - 64)
    return n - 1


def xlsx_rows(data, sheet_name_hint=None):
    """Yields each row of the first worksheet (or the first whose path contains sheet_name_hint) as a list."""
    z = zipfile.ZipFile(io.BytesIO(data))
    shared = []
    if "xl/sharedStrings.xml" in z.namelist():
        for _, el in ET.iterparse(z.open("xl/sharedStrings.xml")):
            if el.tag == NS + "si":
                shared.append("".join(t.text or "" for t in el.iter(NS + "t")))
                el.clear()
    sheets = sorted(n for n in z.namelist() if n.startswith("xl/worksheets/sheet"))
    sheet = sheets[0]
    for _, el in ET.iterparse(z.open(sheet)):
        if el.tag != NS + "row":
            continue
        row = []
        for c in el.iter(NS + "c"):
            i = col_index(c.get("r"))
            while len(row) < i:
                row.append(None)
            t = c.get("t")
            v = c.find(NS + "v")
            if t == "s" and v is not None:
                val = shared[int(v.text)]
            elif t == "inlineStr":
                val = "".join(x.text or "" for x in c.iter(NS + "t"))
            else:
                val = v.text if v is not None else None
            row.append(val)
        el.clear()
        yield row


def rows_with_header(rows, first_header):
    header = None
    for row in rows:
        if header is None:
            if row and row[0] == first_header:
                header = row
            continue
        yield dict(zip(header, row + [None] * (len(header) - len(row))))


def wage(value):
    try:
        number = float(value)
    except (TypeError, ValueError):
        return None
    return round(number, 2) if number > 0 else None


def oews_rows(data):
    z = zipfile.ZipFile(io.BytesIO(data))
    name = next(n for n in z.namelist() if re.search(r"(national|state|MSA)_M2025_dl\.xlsx$", n))
    yield from rows_with_header(xlsx_rows(z.read(name)), "AREA")


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--cache", help="directory to keep downloaded source files")
    args = parser.parse_args()
    today = datetime.datetime.now(datetime.timezone(datetime.timedelta(hours=-8))).date().isoformat()
    os.makedirs(OUT, exist_ok=True)

    # 1. County -> CBSA (OMB list 1, July 2023)
    county_cbsa = {}
    cbsa_info = {}
    for row in rows_with_header(xlsx_rows(fetch(LIST1_URL, args.cache)), "CBSA Code"):
        code, st, co = row.get("CBSA Code"), row.get("FIPS State Code"), row.get("FIPS County Code")
        if not code or not st or not co or not code.isdigit():
            continue
        kind = "metro" if "Metropolitan" in (row.get("Metropolitan/Micropolitan Statistical Area") or "") else "micro"
        county_cbsa[st.zfill(2) + co.zfill(3)] = code
        cbsa_info[code] = (row["CBSA Title"], kind)

    # 2. ZCTA -> county with the largest land + water area -> state and CBSA
    text = fetch(ZCTA_URL, args.cache).decode("utf-8-sig")
    lines = text.strip().splitlines()
    cols = lines[0].split("|")
    iz, ic = cols.index("GEOID_ZCTA5_20"), cols.index("GEOID_COUNTY_20")
    il, iw = cols.index("AREALAND_PART"), cols.index("AREAWATER_PART")
    best = {}
    for line in lines[1:]:
        cells = line.split("|")
        z, county = cells[iz], cells[ic]
        if not z or not county or county[:2] not in FIPS:
            continue
        area = int(cells[il] or 0) + int(cells[iw] or 0)
        if z not in best or area > best[z][1] or (area == best[z][1] and county < best[z][0]):
            best[z] = (county, area)
    # Connecticut: town -> planning region, then ZCTA -> region with the most area.
    import csv
    xwalk = list(csv.reader(io.StringIO(fetch(CT_CROSSWALK_URL, args.cache).decode("utf-8-sig")), delimiter="|"))
    head = [h.split("\n")[0].strip() for h in xwalk[0]]
    i_old, i_new = head.index("OLD_COUSUB_GEOID"), head.index("NEW_COUNTYFP")
    town_region = {row[i_old]: "09" + row[i_new] for row in xwalk[1:] if len(row) > i_new}
    sub = fetch(ZCTA_COUSUB_URL, args.cache).decode("utf-8-sig").strip().splitlines()
    scols = sub[0].split("|")
    sz, sc = scols.index("GEOID_ZCTA5_20"), scols.index("GEOID_COUSUB_20")
    sl, sw = scols.index("AREALAND_PART"), scols.index("AREAWATER_PART")
    ct_best = {}
    for line in sub[1:]:
        cells = line.split("|")
        town = cells[sc]
        if not cells[sz] or not town.startswith("09") or town not in town_region:
            continue
        region = town_region[town]
        tally = ct_best.setdefault(cells[sz], {})
        tally[region] = tally.get(region, 0) + int(cells[sl] or 0) + int(cells[sw] or 0)
    for z, tally in ct_best.items():
        if z in best and best[z][0].startswith("09"):
            region = sorted(tally.items(), key=lambda kv: (-kv[1], kv[0]))[0][0]
            best[z] = (region, best[z][1])
    zips = sorted(best)
    states = sorted(set(FIPS.values()))
    cbsa_codes = sorted({county_cbsa[best[z][0]] for z in zips if best[z][0] in county_cbsa})
    cbsa_index = {c: i for i, c in enumerate(cbsa_codes)}
    state_index = {s: i for i, s in enumerate(states)}
    zip_cbsa, zip_state = [], []
    for z in zips:
        county = best[z][0]
        zip_state.append(state_index[FIPS[county[:2]]])
        code = county_cbsa.get(county)
        zip_cbsa.append(cbsa_index[code] if code else -1)
    zip_doc = {
        "about": "ZIP (2020 ZCTA) -> CBSA and state. Generated by scripts/gen-estimator-location-data.py. Do not edit by hand.",
        "sources": [ZCTA_URL, ZCTA_COUSUB_URL, CT_CROSSWALK_URL, LIST1_URL],
        "retrieved": today,
        "method": "Each ZCTA is assigned to the county holding most of its land and water area; the county gives the state and its July 2023 OMB CBSA. Connecticut ZCTAs go to the planning region of the town holding most of their area.",
        "states": states,
        "cbsas": [[c, cbsa_info[c][0], cbsa_info[c][1]] for c in cbsa_codes],
        "zips": "".join(zips),
        "cbsa": zip_cbsa,
        "state": zip_state,
    }
    with open(os.path.join(OUT, "zip-cbsa-state.json"), "w") as f:
        json.dump(zip_doc, f, separators=(",", ":"))

    # 3. Principal cities -> CBSA (OMB list 2)
    cities = []
    for row in rows_with_header(xlsx_rows(fetch(LIST2_URL, args.cache)), "CBSA Code"):
        code, city, st = row.get("CBSA Code"), row.get("Principal City Name"), row.get("FIPS State Code")
        if not code or not city or not st or not code.isdigit() or st.zfill(2) not in FIPS:
            continue
        cities.append([city, FIPS[st.zfill(2)], code])
    cities.sort(key=lambda c: (c[0], c[1], c[2]))
    city_doc = {
        "about": "OMB July 2023 principal cities -> CBSA. Generated by scripts/gen-estimator-location-data.py. Do not edit by hand.",
        "sources": [LIST2_URL],
        "retrieved": today,
        "cbsas": {c: [cbsa_info[c][0], cbsa_info[c][1]] for c in sorted({c[2] for c in cities}) if c in cbsa_info},
        "cities": cities,
    }
    with open(os.path.join(OUT, "city-cbsa.json"), "w") as f:
        json.dump(city_doc, f, separators=(",", ":"))

    # 4. OEWS May 2025 H_MEDIAN for the install trades
    socs = {soc: key for key, soc, _ in TRADES}
    national = {key: None for key, _, _ in TRADES}
    for row in oews_rows(fetch(OEWS["nat"], args.cache)):
        if row.get("OCC_CODE") in socs and row.get("I_GROUP") == "cross-industry" and row.get("OWN_CODE") == "1235":
            national[socs[row["OCC_CODE"]]] = wage(row.get("H_MEDIAN"))
    state_w = {s: {key: None for key, _, _ in TRADES} for s in states}
    for row in oews_rows(fetch(OEWS["st"], args.cache)):
        st = NAME_TO_ABBR.get(row.get("AREA_TITLE") or "")
        if st and row.get("OCC_CODE") in socs:
            state_w[st][socs[row["OCC_CODE"]]] = wage(row.get("H_MEDIAN"))
    metros = {}
    for row in oews_rows(fetch(OEWS["ma"], args.cache)):
        if row.get("OCC_CODE") not in socs:
            continue
        area = (row.get("AREA") or "").zfill(5)
        entry = metros.setdefault(area, {"title": row.get("AREA_TITLE"), "wages": {key: None for key, _, _ in TRADES}})
        entry["wages"][socs[row["OCC_CODE"]]] = wage(row.get("H_MEDIAN"))
    # Areas with no published wage for any of these trades add nothing.
    metros = {a: m for a, m in sorted(metros.items()) if any(v is not None for v in m["wages"].values())}
    wage_doc = {
        "about": "BLS OEWS May 2025 hourly median wage (H_MEDIAN), all industries. null = not published by BLS. Generated by scripts/gen-estimator-location-data.py. Do not edit by hand.",
        "sources": list(OEWS.values()),
        "reference": "May 2025",
        "retrieved": today,
        "trades": [{"key": k, "soc": s, "title": t} for k, s, t in TRADES],
        "national": national,
        "states": {s: {"name": STATE_NAMES[s], "wages": state_w[s]} for s in states},
        "metros": metros,
    }
    with open(os.path.join(OUT, "oews-trade-wages-2025.json"), "w") as f:
        json.dump(wage_doc, f, separators=(",", ":"))

    matched = sum(1 for c in cbsa_codes if c in metros)
    print(f"{len(zips)} ZCTAs, {len(cbsa_codes)} CBSAs ({matched} with OEWS metro wages), {len(cities)} principal cities, {len(metros)} OEWS metro areas")


if __name__ == "__main__":
    sys.exit(main())
