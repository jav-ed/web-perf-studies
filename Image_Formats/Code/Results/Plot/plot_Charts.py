# /// script
# requires-python = ">=3.12"
# dependencies = ["matplotlib==3.11.2"]
# ///
import argparse

from Phones import plot_Phones
from Round_One import plot_Round_One


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Draw PNGs from the image study's chart CSVs.")
    parser.add_argument("round", choices=("round-one", "phones", "all"))
    args = parser.parse_args()
    if args.round in ("round-one", "all"):
        plot_Round_One()
    if args.round in ("phones", "all"):
        plot_Phones()
