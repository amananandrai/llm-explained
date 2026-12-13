#!/usr/bin/env python3
"""Run every "Run it yourself" Python cell outside the browser and check a few results against
what the page says about them.

    python3 tests/check_cells.py          (needs node and numpy)

A cell fails if it raises, emits a NumPy RuntimeWarning, or gives chart data that cannot be drawn.
The CLAIMS below fail when a cell's numbers stop supporting the sentence printed beside it on the page.
"""
import json, os, pathlib, re, subprocess, sys, tempfile

HERE = pathlib.Path(__file__).resolve().parent


def run_cells():
    cells = json.loads(subprocess.run(["node", str(HERE / "dump_cells.js")], check=True, capture_output=True, text=True).stdout)
    env = dict(os.environ, PYTHONPATH=str(HERE / "stub"), PYTHONIOENCODING="utf-8")
    out, failed = {}, []
    with tempfile.TemporaryDirectory() as tmp:
        for cid, cell in cells.items():
            f = pathlib.Path(tmp) / f"cell_{cid}.py"
            f.write_text(cell["code"], encoding="utf-8")
            r = subprocess.run([sys.executable, "-W", "error::RuntimeWarning", str(f)], capture_output=True, text=True, env=env, timeout=180, cwd=tmp)
            out[cid] = r.stdout
            if r.returncode != 0:
                failed.append(cid)
                print(f"FAIL  cell {cid} ({cell['title']}):\n{r.stderr.strip()[-600:]}\n")
    return cells, out, failed


def floats(line):
    return [float(x) for x in re.findall(r"-?\d+\.\d+", line)]


def claim_reward_hacking(out):
    """Module 8: a weak leash (small beta) must raise proxy reward and lower true quality."""
    rows = {}
    for line in out["8"].splitlines():
        m = re.match(r"beta\s+([\d.]+)\s+KL\s+([-\d.]+)\s+proxy\s+([-\d.]+)\s+true\s+([-\d.]+)", line)
        if m: rows[float(m[1])] = (float(m[3]), float(m[4]))
    lo, hi = min(rows), sorted(rows)[len(rows) // 2]
    assert rows[lo][0] > rows[hi][0], "proxy reward should be highest at the smallest beta"
    assert rows[lo][1] < rows[hi][1], "true quality should fall at the smallest beta (reward hacking)"


def claim_per_group_helps(out):
    """Module 15: a scale per group must beat one scale per tensor when there are outliers."""
    for line in out["15"].splitlines():
        if "per-tensor SNR" in line:
            tensor, group = floats(line)[:2]
            assert group > tensor + 2, f"per-group SNR ({group} dB) should clearly beat per-tensor ({tensor} dB)"


def claim_memory_retrieves_city(out):
    """Module 29: the question about the city must return the updated city, not another fact."""
    first = out["29"].splitlines()[0]
    assert "Bengaluru" in first, f"city question returned: {first}"


def claim_failed_is_terminal(out):
    """Module 35: restarting a failed A2A task must be reported as invalid."""
    line = next(l for l in out["35"].splitlines() if l.startswith("visa"))
    assert "invalid" in line, line


def claim_calculator_is_not_eval(cells):
    """Module 27: the calculator tool must not evaluate arbitrary Python."""
    import ast
    calls = [n.func.id for n in ast.walk(ast.parse(cells["27"]["code"])) if isinstance(n, ast.Call) and isinstance(n.func, ast.Name)]
    assert not {"eval", "exec"} & set(calls), "cell 27 calls eval() or exec()"


def main():
    cells, out, failed = run_cells()
    print(f"{len(cells) - len(failed)} of {len(cells)} cells ran cleanly")
    claims = [claim_reward_hacking, claim_per_group_helps, claim_memory_retrieves_city, claim_failed_is_terminal]
    bad = 0
    for c in claims + [claim_calculator_is_not_eval]:
        try:
            c(cells if c is claim_calculator_is_not_eval else out)
            print(f"ok    {c.__name__}")
        except Exception as e:  # noqa: BLE001 - report every failing claim, then exit non-zero
            bad += 1
            print(f"FAIL  {c.__name__}: {e}")
    sys.exit(1 if failed or bad else 0)


if __name__ == "__main__":
    main()
