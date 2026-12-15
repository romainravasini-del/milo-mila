"""Script d'extraction depuis l'API Open Data Éducation Nationale (IPS des écoles).

Source : https://data.education.gouv.fr/explore/dataset/fr-en-ips-ecoles-ap2022/
Licence : Licence Ouverte 2.0 (Etalab) — aucune clé API requise.

L'IPS (Indice de Position Sociale) est calculé à partir des catégories
socioprofessionnelles (PCS) des parents et croisé avec la géographie
(région, académie, département, code INSEE commune, UAI).
"""

from __future__ import annotations

import argparse
import json
from pathlib import Path
from typing import Any
from urllib.parse import urlencode
from urllib.request import urlopen

API_URL = (
    "https://data.education.gouv.fr/api/explore/v2.1/"
    "catalog/datasets/fr-en-ips-ecoles-ap2022/records"
)
EXPORT_URL = (
    "https://data.education.gouv.fr/api/explore/v2.1/"
    "catalog/datasets/fr-en-ips-ecoles-ap2022/exports/json"
)
DEFAULT_OUTPUT = Path(__file__).resolve().parents[2] / "data" / "contexte" / "ips_ecoles.json"


def _build_where_clause(
    *,
    departement: str | None = None,
    ips_max: float | None = None,
    rentree: str | None = None,
) -> str | None:
    clauses: list[str] = []
    if departement:
        clauses.append(f'code_du_departement="{departement}"')
    if ips_max is not None:
        clauses.append(f"ips <= {ips_max}")
    if rentree:
        clauses.append(f'rentree_scolaire="{rentree}"')
    return " AND ".join(clauses) if clauses else None


def export_all_ips_ecoles(
    *,
    departement: str | None = None,
    ips_max: float | None = None,
    rentree: str | None = None,
) -> list[dict[str, Any]]:
    """Télécharge l'ensemble des écoles correspondantes en une requête (France + DOM)."""
    where_clause = _build_where_clause(
        departement=departement,
        ips_max=ips_max,
        rentree=rentree,
    )
    params: dict[str, Any] = {}
    if where_clause:
        params["where"] = where_clause

    url = f"{EXPORT_URL}?{urlencode(params)}" if params else EXPORT_URL
    with urlopen(url, timeout=60) as response:
        return json.loads(response.read().decode("utf-8"))


def fetch_ips_ecoles(
    *,
    departement: str | None = None,
    ips_max: float | None = None,
    rentree: str | None = None,
    max_records: int = 100,
    page_size: int = 100,
) -> list[dict[str, Any]]:
    """Récupère les enregistrements IPS des écoles avec gestion de la pagination."""
    where_clause = _build_where_clause(
        departement=departement,
        ips_max=ips_max,
        rentree=rentree,
    )
    results: list[dict[str, Any]] = []
    offset = 0

    while len(results) < max_records:
        batch_limit = min(page_size, max_records - len(results), 100)
        params: dict[str, Any] = {
            "limit": batch_limit,
            "offset": offset,
            "order_by": "ips ASC",
        }
        if where_clause:
            params["where"] = where_clause

        url = f"{API_URL}?{urlencode(params)}"
        with urlopen(url, timeout=15) as response:
            payload = json.loads(response.read().decode("utf-8"))

        batch = payload.get("results", [])
        if not batch:
            break

        results.extend(batch)
        offset += len(batch)

        total_count = payload.get("total_count", len(results))
        if offset >= total_count:
            break

    return results


def main() -> None:
    parser = argparse.ArgumentParser(
        description="Interroge l'API IPS des écoles (CSP + géographie) et sauvegarde en JSON."
    )
    parser.add_argument("--departement", help="Code département (ex: 069, 075, 013)")
    parser.add_argument("--ips-max", type=float, help="Filtrer les écoles avec IPS <= valeur")
    parser.add_argument("--rentree", help='Année scolaire (ex: "2023-2024")')
    parser.add_argument("--max-records", type=int, default=100, help="Nombre max de résultats")
    parser.add_argument(
        "--export-all",
        action="store_true",
        help="Télécharger toutes les écoles correspondantes (France + DOM)",
    )
    parser.add_argument("--output", type=Path, default=DEFAULT_OUTPUT, help="Fichier JSON de sortie")
    args = parser.parse_args()

    if args.export_all:
        records = export_all_ips_ecoles(
            departement=args.departement,
            ips_max=args.ips_max,
            rentree=args.rentree,
        )
    else:
        records = fetch_ips_ecoles(
            departement=args.departement,
            ips_max=args.ips_max,
            rentree=args.rentree,
            max_records=args.max_records,
        )

    args.output.parent.mkdir(parents=True, exist_ok=True)
    args.output.write_text(
        json.dumps(records, ensure_ascii=False, indent=2),
        encoding="utf-8",
    )
    print(f"{len(records)} écoles enregistrées dans {args.output}")


if __name__ == "__main__":
    main()
