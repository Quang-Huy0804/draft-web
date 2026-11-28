"""Render the Bát Tràng map from OpenStreetMap .osm extracts covering village-map-area.json.

Pass one or more extracts from https://api.openstreetmap.org/api/0.6/map?bbox=w,s,e,n.
Use adjacent extracts when the area exceeds the API limit. The artwork uses Leaflet's
Web Mercator projection, with the same bounds as the interactive map.
"""
import argparse
from collections import defaultdict
from html import escape
import json
import math
from pathlib import Path
import xml.etree.ElementTree as ET

FRONTEND = Path(__file__).resolve().parents[1]
AREA = json.loads((FRONTEND / "lib/village-map-area.json").read_text())
(SOUTH, WEST), (NORTH, EAST) = AREA["bounds"]
SCALE = 40_000
WIDTH = (EAST - WEST) * SCALE

# In increasing order of road hierarchy. Values are casing and surface widths.
ROADS = {
    "trail": (2.4, 1.6),
    "lane": (3.8, 2.8),
    "local": (5.8, 4.6),
    "collector": (8, 6.2),
    "arterial": (10, 8),
    "highway": (13, 10.4),
}


def mercator(latitude):
    return math.degrees(math.asinh(math.tan(math.radians(latitude))))


HEIGHT = (mercator(NORTH) - mercator(SOUTH)) * SCALE


def project(latitude, longitude):
    return (longitude - WEST) * SCALE, (mercator(NORTH) - mercator(latitude)) * SCALE


def number(value):
    return f"{value:.1f}".removesuffix(".0")


def point(coordinates):
    return " ".join(map(number, coordinates))


def path(points, closed=False):
    return "M" + " ".join(map(point, points)) + ("Z" if closed else "")


def tags(element):
    return {tag.get("k"): tag.get("v") for tag in element.findall("tag")}


def read_osm(files):
    nodes, ways, relations = {}, {}, {}
    for name in files:
        root = ET.parse(name).getroot()
        for element in root:
            identifier = element.get("id")
            if element.tag == "node":
                nodes[identifier] = project(float(element.get("lat")), float(element.get("lon")))
            elif element.tag == "way":
                ways[identifier] = ([nd.get("ref") for nd in element.findall("nd")], tags(element))
            elif element.tag == "relation":
                relations[identifier] = element
    return nodes, ways, relations


def area_kind(properties):
    natural = properties.get("natural")
    landuse = properties.get("landuse")
    if natural == "water" or properties.get("waterway") == "riverbank":
        return "water"
    if natural in {"wood", "scrub"} or landuse == "forest":
        return "grove"
    if natural in {"grassland", "heath", "wetland"} or landuse in {
        "grass", "meadow", "orchard", "village_green", "cemetery",
    } or properties.get("leisure") in {"park", "garden", "pitch", "recreation_ground"}:
        return "green"
    if landuse in {"farmland", "allotments", "plant_nursery"}:
        return "field"
    if landuse in {"residential", "retail", "industrial", "commercial"}:
        return "block"
    if "building" in properties and properties["building"] not in {"no", "ruins"}:
        return "roof"
    return None


def road_kind(highway):
    if not highway or highway in {"proposed", "construction", "raceway", "bus_stop"}:
        return None
    highway = highway.removesuffix("_link")
    if highway in {"motorway", "trunk"}:
        return "highway"
    if highway in {"primary", "secondary"}:
        return "arterial"
    if highway == "tertiary":
        return "collector"
    if highway in {"residential", "living_street", "unclassified", "road", "pedestrian"}:
        return "local"
    if highway == "service":
        return "lane"
    if highway in {"footway", "steps", "track", "path", "cycleway", "bridleway"}:
        return "trail"
    return None


def rings(segments):
    """Join OSM multipolygon members by their endpoints; skip incomplete rings."""
    remaining = list(segments)
    while remaining:
        ring = remaining.pop()
        while ring[0] != ring[-1]:
            for index, segment in enumerate(remaining):
                if segment[0] == ring[-1] or segment[-1] == ring[-1]:
                    segment = remaining.pop(index)
                    if segment[-1] == ring[-1]:
                        segment = segment[::-1]
                    ring = ring + segment[1:]
                    break
            else:
                break
        if ring[0] == ring[-1]:
            yield ring


def geometry(nodes, ways, relations):
    areas = defaultdict(list)
    roads = defaultdict(list)
    waterways = defaultdict(list)
    relation_members = set()
    for relation in relations.values():
        properties = tags(relation)
        kind = area_kind(properties)
        if not kind or properties.get("type") != "multipolygon":
            continue
        members = defaultdict(list)
        for member in relation.findall("member"):
            identifier = member.get("ref")
            if member.get("type") == "way" and identifier in ways:
                members[member.get("role")].append(identifier)

        outer = list(rings(ways[ref][0] for ref in members["outer"]))
        if not outer:
            continue
        inner = list(rings(ways[ref][0] for ref in members["inner"]))
        drawing = "".join(path([nodes[ref] for ref in ring], True) for ring in outer + inner)
        areas[kind].append(drawing)
        relation_members.update(members["outer"] + members["inner"])

    for identifier, (refs, properties) in sorted(ways.items()):
        if len(refs) < 2:
            continue
        points = [nodes[ref] for ref in refs]
        kind = area_kind(properties)
        if kind and refs[0] == refs[-1] and identifier not in relation_members:
            if kind == "roof":
                # Nearby roofs get subtle tile-to-tile variation under a shared palette.
                kind += str(int(identifier) % 3)
            areas[kind].append(path(points[:-1], True))

        kind = road_kind(properties.get("highway"))
        if kind and properties.get("tunnel") not in {"yes", "building_passage"} and properties.get("area") != "yes":
            bridge = properties.get("bridge", "no") != "no"
            roads[(bridge, kind)].append(path(points))

        if properties.get("waterway") in {"canal", "stream", "ditch", "drain"} and properties.get("tunnel", "no") == "no":
            width = 5 if properties["waterway"] == "canal" else 1.9
            waterways[width].append(path(points))
    return areas, roads, waterways


def path_element(paths, attributes=""):
    return f'<path {attributes} d="{"".join(paths)}"/>' if paths else ""


def landscape(areas, roads, waterways):
    parts = [
        '<g id="bt-landscape" stroke-linejoin="round" stroke-linecap="round">',
        f'<rect width="{number(WIDTH)}" height="{number(HEIGHT)}" fill="var(--bt-land)"/>',
    ]
    for kind in ("block", "field", "green", "grove"):
        parts.append(path_element(areas[kind], f'fill="var(--bt-{kind})" fill-rule="evenodd"'))
    # Tint the Red River separately from lakes and keep its glaze inside the real shore.
    parts.append('<use href="#bt-water" fill="var(--bt-water)"/>')
    for width, lines in waterways.items():
        parts.append(path_element(lines, f'fill="none" stroke="var(--bt-water)" stroke-width="{width}"'))
    for kind in ("roof0", "roof1", "roof2"):
        parts.append(path_element(areas[kind], f'fill="var(--bt-{kind})" stroke="var(--bt-roof-edge)" stroke-width=".43"'))
    for bridge in (False, True):
        for paint in (0, 1):
            for kind, widths in ROADS.items():
                color = f"var(--bt-road-{kind})" if paint else "var(--bt-road-edge)"
                parts.append(path_element(roads[(bridge, kind)], f'fill="none" stroke="{color}" stroke-width="{widths[paint]}"'))
    parts.append("</g>")
    return "\n".join(filter(None, parts))


def compose(files):
    nodes, ways, relations = read_osm(files)
    areas, roads, waterways = geometry(nodes, ways, relations)
    village = path([project(*location) for location in AREA["boundary"]], True)
    river_nodes, _ = ways["471485747"]  # Sông Hồng, mapped riverbank polygon.
    river = path([nodes[ref] for ref in river_nodes[:-1]], True)
    artwork = (FRONTEND / "scripts/village-map-artwork.svg").read_text()
    return artwork.format(
        width=number(WIDTH),
        height=number(HEIGHT),
        village=village,
        river=river,
        water="".join(areas["water"]),
        landscape=landscape(areas, roads, waterways),
        illustrations=illustrations(),
        village_labels="\n".join([
            label("Sông Hồng", 20.97927, 105.90957, -61, "red-river"),
            label("Đường tỉnh 378", 20.9786, 105.92005, 87),
        ]),
        labels=labels(),
    )


def place(symbol, latitude, longitude, scale=1, angle=0):
    return f'<use href="#bt-{symbol}" transform="translate({point(project(latitude, longitude))}) rotate({angle}) scale({scale})"/>'


def illustrations():
    river_details = [
        place("boat", 20.98236, 105.91068, 0.9, -12),
        place("wave", 20.98356, 105.91182, 1.15, -35),
        place("wave", 20.98054, 105.91008, 1.02, -34),
        place("wave", 20.97817, 105.90933, 0.86, -37),
        place("wave", 20.97718, 105.90755, 1.03, -16),
        place("wave", 20.97598, 105.90799, 0.85, -20),
        place("wave", 20.97432, 105.91005, 0.74, 45),
    ]
    trees = [
        (20.98429, 105.9135, .78), (20.98247, 105.91322, .57),
        (20.98115, 105.91495, .86), (20.97945, 105.91812, 1.03),
        (20.9788, 105.91903, .6), (20.97765, 105.91838, .83),
        (20.97642, 105.91906, .7), (20.9773, 105.91768, .65),
        (20.9758, 105.91652, .84), (20.97506, 105.91622, .54),
        (20.97756, 105.91106, .73), (20.97618, 105.91051, .58),
        (20.97388, 105.91231, .66), (20.97506, 105.923, .74),
        (20.98205, 105.92408, .83), (20.98147, 105.92442, .66),
        (20.98144, 105.92366, .73),
    ]
    return ('<g clip-path="url(#bt-river-clip)">' + "".join(river_details) + "</g>\n"
            + "".join(place("tree", lat, lng, scale) for lat, lng, scale in trees))


def label(name, latitude, longitude, angle=0, kind="road"):
    return (f'<text class="bt-label-{kind}" transform="translate({point(project(latitude, longitude))}) rotate({angle})">'
            f'{escape(name)}</text>')


def labels():
    return "\n".join([
        label("Sông Bắc Hưng Hải", 20.97242, 105.9161, 4, "water"),
        label("Hồ Bát Tràng", 20.98375, 105.91857, 0, "water"),
        label("Đường Bát Tràng", 20.97416, 105.91853, 1),
        label("Đường Giáp Hải", 20.9810, 105.92605, 57),
        label("Đường Bát Khối", 20.9835, 105.91548, -59),
        label("Đường Đa Tốn", 20.98731, 105.92721, -34),
        label("Đa Tốn", 20.9865, 105.93015, 0, "place"),
        label("Khoan Tế", 20.98127, 105.93005, 0, "place"),
        label("Phố Thúy Lĩnh", 20.98428, 105.89555, -24),
        label("Đê Hữu Hồng", 20.97395, 105.89955, -68),
        label("Xuân Quan", 20.96923, 105.92591, 0, "place"),
        label("Kim Lan", 20.9653, 105.91075, 0, "place"),
        label("Hồ San Hô", 20.99333, 105.9369, 0, "water"),
    ])


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("extracts", nargs="+", type=Path)
    arguments = parser.parse_args()
    output = FRONTEND / "public/media/bat-trang-village-map.svg"
    output.write_text(compose(arguments.extracts), encoding="utf-8")
