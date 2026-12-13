"""Stand-in for the site's in-browser `viz` module, so the Python cells can run outside the browser.
Each function checks that its inputs are drawable and prints one line instead of drawing."""
import numpy as np


def _numbers(values):
    a = np.asarray(values, dtype=float)
    assert np.all(np.isfinite(a)), "chart data contains NaN or infinity"
    return a


def bars(labels, values, title=""):
    a = _numbers(values)
    assert len(labels) == a.size, f"bars: {len(labels)} labels for {a.size} values"
    print(f"[viz.bars {title!r} n={a.size}]")


def line(x, *ys, labels=None, title="", logy=False, xlabel="", ylabel=""):
    x = _numbers(x)
    for y in ys:
        assert _numbers(y).size == x.size, "line: a series has a different length from x"
    print(f"[viz.line {title!r} series={len(ys)}]")


def heatmap(m, rows=None, cols=None, title="", numbers=True):
    a = _numbers(m)
    assert a.ndim == 2, "heatmap: expected a 2-D matrix"
    if rows: assert len(rows) == a.shape[0], "heatmap: row labels do not match the matrix"
    if cols: assert len(cols) == a.shape[1], "heatmap: column labels do not match the matrix"
    print(f"[viz.heatmap {title!r} shape={a.shape}]")
