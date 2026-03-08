"""
Data generator for CS4804 final project

Reads your 5 source files:
  - GDPperCapita.csv (WDI wide format)
  - unemployment.csv  (WDI wide format)
  - education.csv     (WDI wide format)
  - daily-median-income.csv (OWID tidy)
  - poverty.csv (PIP tidy)

Outputs (by default) two single-year, page-specific merged CSVs:
  - page1_<YEAR>.csv  (GDP + median + derived metrics)
  - page2_<YEAR>.csv  (poverty + unemployment + education + GDP + median + derived metrics)

Also prints overlap counts by year for Page 1 and Page 2, and chooses the best year for each page.
"""

from __future__ import annotations

import re
import numpy as np
import pandas as pd
from pathlib import Path

# -----------------------------
# CONFIG: set your input paths
# -----------------------------
INPUT_GDP = Path("data/GDPperCapita.csv")
INPUT_UNEMP = Path("data/unemployment.csv")
INPUT_EDU = Path("data/education.csv")
INPUT_MEDIAN = Path("data/daily-median-income.csv")
INPUT_POVERTY = Path("data/poverty.csv")

OUT_DIR = Path(__file__).resolve().parent / "output"
OUT_DIR.mkdir(parents=True, exist_ok=True)

# Poverty line choice (2021 PPP)
# World Bank 2021 PPP global extreme poverty line is $3.00/day.
POVERTY_LINE = 3.0

# ---------------------------------
# Helpers: read WDI wide -> tidy
# ---------------------------------
def read_wdi_wide_to_tidy(path: Path, value_name: str) -> pd.DataFrame:
    """
    WDI downloads have a few metadata rows then a wide table with year columns.
    This converts them into: country, iso3, year, <value_name>
    """
    df = pd.read_csv(path, skiprows=4, encoding="utf-8-sig")

    base_cols = ["Country Name", "Country Code", "Indicator Name", "Indicator Code"]
    year_cols = [c for c in df.columns if re.fullmatch(r"\d{4}", str(c))]
    keep_cols = [c for c in base_cols if c in df.columns] + year_cols
    df = df[keep_cols].copy()

    tidy = df.melt(
        id_vars=["Country Name", "Country Code"],
        value_vars=year_cols,
        var_name="year",
        value_name=value_name,
    )

    tidy.rename(
        columns={"Country Name": "country", "Country Code": "iso3"},
        inplace=True,
    )

    tidy["year"] = pd.to_numeric(tidy["year"], errors="coerce").astype("Int64")
    tidy[value_name] = pd.to_numeric(tidy[value_name], errors="coerce")

    tidy = tidy.dropna(subset=["iso3", "year", value_name])
    tidy["year"] = tidy["year"].astype(int)

    return tidy[["country", "iso3", "year", value_name]]


# ---------------------------------
# Helpers: read OWID median tidy
# ---------------------------------
def read_owid_median(path: Path) -> pd.DataFrame:
    """
    daily-median-income.csv (OWID) typically has:
      Entity, Code, Year, Median
    Returns: country, iso3, year, median_daily
    """
    df = pd.read_csv(path, encoding="utf-8-sig")
    df = df.rename(columns={"Entity": "country", "Code": "iso3", "Year": "year", "Median": "median_daily"})
    df["year"] = pd.to_numeric(df["year"], errors="coerce").astype("Int64")
    df["median_daily"] = pd.to_numeric(df["median_daily"], errors="coerce")
    df = df.dropna(subset=["iso3", "year", "median_daily"])
    df["year"] = df["year"].astype(int)
    return df[["country", "iso3", "year", "median_daily"]]


# ---------------------------------
# Helpers: read PIP poverty tidy
# ---------------------------------
def read_pip_poverty(path: Path, poverty_line: float) -> pd.DataFrame:
    """
    poverty.csv (PIP) is tidy. Expected columns include:
      country_name, country_code, reporting_year, poverty_line, headcount, survey_year
    We keep the requested poverty_line and select one row per country-year
    by taking the latest survey_year.
    Returns: country, iso3, year, poverty_rate (percent 0..100)
    """
    df = pd.read_csv(path, encoding="utf-8-sig")

    df = df.rename(columns={
        "country_name": "country",
        "country_code": "iso3",
        "reporting_year": "year",
        "headcount": "poverty_rate",
        "survey_year": "survey_year",
        "poverty_line": "poverty_line",
    })

    df["year"] = pd.to_numeric(df["year"], errors="coerce")
    df["poverty_line"] = pd.to_numeric(df["poverty_line"], errors="coerce")
    df["poverty_rate"] = pd.to_numeric(df["poverty_rate"], errors="coerce")
    df["survey_year"] = pd.to_numeric(df["survey_year"], errors="coerce")

    df = df[df["poverty_line"].round(2) == round(poverty_line, 2)].copy()
    df = df.dropna(subset=["iso3", "year", "poverty_rate"])
    df["year"] = df["year"].astype(int)

    df = df.sort_values(["iso3", "year", "survey_year"], ascending=[True, True, False])
    df = df.drop_duplicates(subset=["iso3", "year"], keep="first")

    # Convert 0..1 to percent if needed
    if df["poverty_rate"].max() <= 1.0:
        df["poverty_rate"] = df["poverty_rate"] * 100.0

    return df[["country", "iso3", "year", "poverty_rate"]]


def drop_country(df: pd.DataFrame) -> pd.DataFrame:
    """Drop country column to prevent country_x/country_y merge collisions."""
    return df.drop(columns=["country"], errors="ignore")


# -----------------------------
# Read inputs
# -----------------------------
gdp = read_wdi_wide_to_tidy(INPUT_GDP, "gdp_pc")
unemp = read_wdi_wide_to_tidy(INPUT_UNEMP, "unemployment")
edu = read_wdi_wide_to_tidy(INPUT_EDU, "bachelors_plus")
median = read_owid_median(INPUT_MEDIAN)
poverty = read_pip_poverty(INPUT_POVERTY, POVERTY_LINE)

# Convert 0..1 to percent for unemployment/education if needed
for col, df in [("unemployment", unemp), ("bachelors_plus", edu)]:
    if len(df) and df[col].max() <= 1.0:
        df[col] = df[col] * 100.0


# -----------------------------
# Overlap counts by year
# -----------------------------
def overlap_counts_page1(gdp_df: pd.DataFrame, median_df: pd.DataFrame) -> pd.Series:
    m = gdp_df.merge(drop_country(median_df), on=["iso3", "year"], how="inner")
    return m.groupby("year")["iso3"].nunique().sort_values(ascending=False)


def overlap_counts_page2(
    gdp_df: pd.DataFrame,
    median_df: pd.DataFrame,
    poverty_df: pd.DataFrame,
    unemp_df: pd.DataFrame,
    edu_df: pd.DataFrame,
) -> pd.Series:
    m = gdp_df.merge(drop_country(median_df), on=["iso3", "year"], how="inner")
    m = m.merge(drop_country(poverty_df), on=["iso3", "year"], how="inner")
    m = m.merge(drop_country(unemp_df), on=["iso3", "year"], how="inner")
    m = m.merge(drop_country(edu_df), on=["iso3", "year"], how="inner")
    return m.groupby("year")["iso3"].nunique().sort_values(ascending=False)


page1_counts = overlap_counts_page1(gdp, median)
page2_counts = overlap_counts_page2(gdp, median, poverty, unemp, edu)

best_year_page1 = int(page1_counts.index[0])
best_year_page2 = int(page2_counts.index[0])

print("Top overlap years (Page 1: GDP + Median):")
print(page1_counts.head(15).to_string())

print("\nTop overlap years (Page 2: GDP + Median + Poverty + Unemployment + Education):")
print(page2_counts.head(15).to_string())

print(f"\nBest year for Page 1: {best_year_page1} (countries={page1_counts.iloc[0]})")
print(f"Best year for Page 2: {best_year_page2} (countries={page2_counts.iloc[0]})")


# -----------------------------
# Build snapshots
# -----------------------------
def build_page2_snapshot(year: int) -> pd.DataFrame:
    base = gdp[gdp["year"] == year].copy()  # keep country names from GDP as canonical

    df = (
        base
        .merge(drop_country(median[median["year"] == year]), on=["iso3", "year"], how="inner")
        .merge(drop_country(poverty[poverty["year"] == year]), on=["iso3", "year"], how="inner")
        .merge(drop_country(unemp[unemp["year"] == year]), on=["iso3", "year"], how="inner")
        .merge(drop_country(edu[edu["year"] == year]), on=["iso3", "year"], how="inner")
    )

    df["median_annual"] = df["median_daily"] * 365.0
    df["gap_ratio"] = df["gdp_pc"] / df["median_annual"]

    df = df.replace([np.inf, -np.inf], np.nan).dropna(
        subset=["gdp_pc", "median_daily", "poverty_rate", "unemployment", "bachelors_plus"]
    )

    df = df[[
        "iso3", "country", "year",
        "gdp_pc", "median_daily", "median_annual", "gap_ratio",
        "poverty_rate", "unemployment", "bachelors_plus"
    ]].sort_values("country")

    return df


def build_page1_snapshot(year: int, page2_snapshot: pd.DataFrame) -> pd.DataFrame:
    base = gdp[gdp["year"] == year].copy()

    df = base.merge(drop_country(median[median["year"] == year]), on=["iso3", "year"], how="inner")

    df["median_annual"] = df["median_daily"] * 365.0
    df["gap_ratio"] = df["gdp_pc"] / df["median_annual"]

    page2_elig = set(page2_snapshot["iso3"].unique())
    df["has_page2_data"] = df["iso3"].isin(page2_elig)

    df = df.replace([np.inf, -np.inf], np.nan).dropna(subset=["gdp_pc", "median_daily"])

    df = df[[
        "iso3", "country", "year",
        "gdp_pc", "median_daily", "median_annual", "gap_ratio",
        "has_page2_data"
    ]].sort_values("country")

    return df


# -----------------------------
# Write outputs (best year per page)
# -----------------------------
page2_year = best_year_page2
page2_out = build_page2_snapshot(page2_year)

page1_year = best_year_page1
page1_out = build_page1_snapshot(page1_year, page2_out)

page1_path = OUT_DIR / f"page1_{page1_year}.csv"
page2_path = OUT_DIR / f"page2_{page2_year}.csv"

page1_out.to_csv(page1_path, index=False)
page2_out.to_csv(page2_path, index=False)

print(f"\nWrote: {page1_path}")
print(f"Wrote: {page2_path}")

# Optional: if they match, also write a combined snapshot
if page1_year == page2_year:
    snapshot_path = OUT_DIR / f"snapshot_{page1_year}.csv"
    page2_out.to_csv(snapshot_path, index=False)
    print(f"Wrote: {snapshot_path}")