"""Check the 24 lines with whole numbers only. No packages, no rounding.

    python3 verify.py                      checks 6x24.txt
    python3 verify.py FILE D N             checks any file in the Game of Sloanes format

The file holds 2*D*N decimals: the real parts of every vector, then the imaginary parts.
Each decimal is read as an exact fraction, so every comparison below is a comparison of integers.
"""
import sys
from fractions import Fraction
from math import isqrt
from pathlib import Path

TABLE = Fraction("0.36998252")        # public table, d=6 n=24
BEST_OTHER = Fraction("0.36958999")   # best other public file found, rounded down
CLAIM = Fraction("0.36594202")        # what this repository claims


def read(path, d, n):
    values = [Fraction(s) for s in Path(path).read_text().split()]
    if len(values) != 2 * d * n:
        sys.exit(f"{path}: expected {2 * d * n} numbers, found {len(values)}")
    # one common power of ten turns every entry into an integer
    ten = 1
    while any((v * ten).denominator != 1 for v in values):
        ten *= 10
    whole = [int(v * ten) for v in values]
    half = d * n
    return [[(whole[i * d + k], whole[half + i * d + k]) for k in range(d)] for i in range(n)]


def squared_overlaps(lines):
    """|<a,b>|^2 / (|a|^2 |b|^2) for every pair, as exact fractions."""
    size = [sum(x * x + y * y for x, y in line) for line in lines]
    out = []
    for i, a in enumerate(lines):
        for j, b in enumerate(lines[:i]):
            re = sum(p * r + q * s for (p, q), (r, s) in zip(a, b))
            im = sum(p * s - q * r for (p, q), (r, s) in zip(a, b))
            out.append(Fraction(re * re + im * im, size[i] * size[j]))
    return out


def root(fraction, digits=16):
    """Square root rounded down to the given number of decimals."""
    t = 10 ** digits
    r = isqrt(fraction.numerator * t * t // fraction.denominator)
    return f"0.{r:0{digits}d}" if r < t else str(r / t)


def main():
    here = Path(__file__).parent
    path, d, n = (sys.argv[1], int(sys.argv[2]), int(sys.argv[3])) if len(sys.argv) == 4 else (here / "data/6x24.txt", 6, 24)
    squares = squared_overlaps(read(path, d, n))
    high, low = max(squares), min(squares)
    print(f"{n} lines in {d} complex dimensions, {len(squares)} pairs")
    print(f"largest overlap (coherence)  {root(high)}")
    print(f"smallest overlap             {root(low)}")
    if (d, n) != (6, 24):
        return
    ok = True
    for name, bound in (("0.36594202, the claim", CLAIM), ("0.36958999, best other file found", BEST_OTHER), ("0.36998252, public table", TABLE)):
        below = sum(s < bound * bound for s in squares)
        ok &= below == len(squares)
        print(f"{below} of {len(squares)} pairs are below {name}")
    print("PASS" if ok else "FAIL")
    sys.exit(0 if ok else 1)


if __name__ == "__main__":
    main()
