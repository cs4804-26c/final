from pathlib import Path
import pandas as pd

BASE_DIR = Path(__file__).resolve().parent.parent
DATA_DIR = BASE_DIR / "imdb_data"
OUT_DIR = BASE_DIR / "data"
OUT_DIR.mkdir(exist_ok=True)

basics_path = DATA_DIR / "title.basics.tsv"
ratings_path = DATA_DIR / "title.ratings.tsv"

print("Basics:", basics_path)
print("Ratings:", ratings_path)

basics = pd.read_csv(basics_path, sep="\t", low_memory=False)
ratings = pd.read_csv(ratings_path, sep="\t")

df = basics.merge(ratings, on="tconst")

df = df[df["titleType"] == "movie"]

df = df[df["isAdult"] == 0]

df = df[df["startYear"] != "\\N"]
df["startYear"] = df["startYear"].astype(int)

df = df[df["runtimeMinutes"] != "\\N"]
df["runtimeMinutes"] = df["runtimeMinutes"].astype(int)

df = df[df["genres"] != "\\N"]

df = df[~df["genres"].str.contains("Adult", na=False)]

df = df[
    (df["startYear"] >= 1980) &
    (df["averageRating"] >= 6.0) &
    (df["numVotes"] >= 10000)
]

df = df[[
    "primaryTitle",
    "startYear",
    "runtimeMinutes",
    "genres",
    "averageRating",
    "numVotes"
]]

out_file = OUT_DIR / "movies_clean.csv"
df.to_csv(out_file, index=False)

print(f"Saved {out_file}")
print(f"Rows: {len(df)}")