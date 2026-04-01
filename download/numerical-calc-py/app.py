"""
Numerical Methods Calculator — Single-file Python + HTML
Run: python app.py
Open: http://localhost:5000
"""

import json
import math
from flask import Flask, request, jsonify, send_file, send_from_directory
import os

app = Flask(__name__)

# ── Serve static files ──
STATIC_DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), "static")
TEMPLATES_DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), "templates")


@app.route("/")
def index():
    return send_file(os.path.join(TEMPLATES_DIR, "index.html"))


@app.route("/static/<path:path>")
def static_files(path):
    return send_from_directory(STATIC_DIR, path)


# ──────────────────────────────────────────────────
#  UTILITY FUNCTIONS
# ──────────────────────────────────────────────────
def fmt(n, d=4):
    return float(f"{n:.{d}f}")


def safe_eval_f(expr, x, y):
    """Safe eval of f(x,y) with math functions."""
    e = expr.replace("^", "**")
    e = e.replace("sqrt", "math.sqrt").replace("exp", "math.exp")
    e = e.replace("sin", "math.sin").replace("cos", "math.cos").replace("tan", "math.tan")
    e = e.replace("log", "math.log").replace("abs", "math.abs")
    e = e.replace("pi", str(math.pi)).replace("PI", str(math.pi))
    # standalone e -> Euler's number (careful not to replace in math.exp etc)
    import re
    e = re.sub(r"(?<![.\w])e(?![.\w])", str(math.e), e)
    ns = {"x": x, "y": y, "math": math}
    try:
        result = eval(e, {"__builtins__": {}}, ns)
        if not isinstance(result, (int, float)) or not math.isfinite(result):
            raise ValueError("Non-finite result")
        return float(result)
    except Exception as ex:
        raise ValueError(f"Error evaluating '{expr}': {ex}")


# ──────────────────────────────────────────────────
#  1. GAUSS ELIMINATION
# ──────────────────────────────────────────────────
def compute_determinant(matrix):
    n = len(matrix)
    if n == 1:
        return matrix[0][0]
    if n == 2:
        return matrix[0][0] * matrix[1][1] - matrix[0][1] * matrix[1][0]
    aug = [row[:] for row in matrix]
    det = 1
    swaps = 0
    for k in range(n):
        max_row = k
        max_val = abs(aug[k][k])
        for i in range(k + 1, n):
            if abs(aug[i][k]) > max_val:
                max_val = abs(aug[i][k])
                max_row = i
        if max_row != k:
            aug[k], aug[max_row] = aug[max_row], aug[k]
            swaps += 1
        if abs(aug[k][k]) < 1e-12:
            return 0
        det *= aug[k][k]
        for i in range(k + 1, n):
            factor = aug[i][k] / aug[k][k]
            for j in range(k + 1, n):
                aug[i][j] -= factor * aug[k][j]
    return det if swaps % 2 == 0 else -det


def compute_trace(matrix):
    return sum(matrix[i][i] for i in range(len(matrix)))


def is_symmetric(matrix):
    n = len(matrix)
    for i in range(n):
        for j in range(i + 1, n):
            if abs(matrix[i][j] - matrix[j][i]) > 1e-10:
                return False
    return True


def compute_norm(A):
    return math.sqrt(sum(A[i][j] ** 2 for i in range(len(A)) for j in range(len(A[i]))))


def compute_inverse(A):
    n = len(A)
    aug = [A[i][:] + [1 if j == i else 0 for j in range(n)] for i in range(n)]
    for k in range(n):
        max_row = k
        max_val = abs(aug[k][k])
        for i in range(k + 1, n):
            if abs(aug[i][k]) > max_val:
                max_val = abs(aug[i][k])
                max_row = i
        if max_row != k:
            aug[k], aug[max_row] = aug[max_row], aug[k]
        if abs(aug[k][k]) < 1e-12:
            raise ValueError("Matrix is singular")
        pivot = aug[k][k]
        for j in range(2 * n):
            aug[k][j] /= pivot
        for i in range(n):
            if i != k:
                factor = aug[i][k]
                for j in range(2 * n):
                    aug[i][j] -= factor * aug[k][j]
    return [row[n:] for row in aug]


def compute_condition_number(A):
    norm_A = compute_norm(A)
    try:
        inv_A = compute_inverse(A)
        return norm_A * compute_norm(inv_A)
    except ValueError:
        return float("inf")


def gauss_elimination(A, b):
    n = len(b)
    aug = [A[i][:] + [b[i]] for i in range(n)]
    steps = []
    steps.append({
        "title": "Initial Augmented Matrix [A|b]",
        "matrix": [row[:] for row in aug],
        "description": f"Formed the {n}x{n+1} augmented matrix.",
    })

    for k in range(n):
        max_row = k
        max_val = abs(aug[k][k])
        for i in range(k + 1, n):
            if abs(aug[i][k]) > max_val:
                max_val = abs(aug[i][k])
                max_row = i
        if max_row != k:
            aug[k], aug[max_row] = aug[max_row], aug[k]
            steps.append({
                "title": f"Row Swap (Pivot at column {k})",
                "matrix": [row[:] for row in aug],
                "description": f"Swapped Row {k+1} <-> Row {max_row+1}. |pivot| = {fmt(aug[k][k])}.",
            })
        if abs(aug[k][k]) < 1e-12:
            raise ValueError("Matrix is singular or nearly singular.")
        for i in range(k + 1, n):
            factor = aug[i][k] / aug[k][k]
            old_val = aug[i][k]
            for j in range(k, n + 1):
                aug[i][j] -= factor * aug[k][j]
            steps.append({
                "title": f"Eliminate column {k} in Row {i+1}",
                "matrix": [row[:] for row in aug],
                "description": f"R{i+1} = R{i+1} - ({fmt(old_val)}/{fmt(aug[k][k])}) x R{k+1} -> factor = {fmt(factor)}",
            })

    steps.append({
        "title": "Upper Triangular Matrix",
        "matrix": [row[:] for row in aug],
        "description": "Forward elimination complete.",
    })

    x = [0.0] * n
    back_sub = []
    for i in range(n - 1, -1, -1):
        s = sum(aug[i][j] * x[j] for j in range(i + 1, n))
        x[i] = (aug[i][n] - s) / aug[i][i]
        back_sub.append({
            "title": f"Solve for x_{i+1}",
            "value": x[i],
            "description": f"x_{i+1} = ({fmt(aug[i][n])} - {fmt(s)}) / {fmt(aug[i][i])} = {fmt(x[i])}",
        })
    back_sub.reverse()

    return {
        "steps": steps,
        "backSubstitution": back_sub,
        "solution": x,
        "variables": [f"x_{i+1}" for i in range(n)],
    }


@app.route("/api/gauss", methods=["POST"])
def api_gauss():
    try:
        data = request.json
        matrix = [[float(v) for v in row] for row in data["matrix"]]
        b = [float(v) for v in data["b"]]
        n = len(matrix)
        if len(b) != n:
            return jsonify({"error": "Size mismatch"}), 400
        for row in matrix:
            if len(row) != n:
                return jsonify({"error": "Matrix must be square"}), 400

        result = gauss_elimination(matrix, b)
        det = compute_determinant(matrix)
        trace = compute_trace(matrix)
        symm = is_symmetric(matrix)
        norm = compute_norm(matrix)
        cond = compute_condition_number(matrix)
        # Residual
        residual = [sum(matrix[i][j] * result["solution"][j] for j in range(n)) - b[i] for i in range(n)]
        res_norm = math.sqrt(sum(r * r for r in residual))

        return jsonify({
            **result,
            "determinant": det,
            "trace": trace,
            "isSymmetric": symm,
            "matrixNorm": norm,
            "conditionNumber": cond,
            "residualNorm": res_norm,
        })
    except Exception as ex:
        return jsonify({"error": str(ex)}), 400


# ──────────────────────────────────────────────────
#  2. LAGRANGE INTERPOLATION
# ──────────────────────────────────────────────────
def lagrange_interpolation(points, x_eval):
    n = len(points)
    xs = [p[0] for p in points]
    ys = [p[1] for p in points]

    # Duplicate check
    rounded = set(round(v * 1e10) for v in xs)
    if len(rounded) < n:
        raise ValueError("Duplicate x-values found.")

    basis_results = []
    basis_table = []
    total = 0.0
    cumulative = 0.0

    for i in range(n):
        li = 1.0
        for j in range(n):
            if j != i:
                li *= (x_eval - xs[j]) / (xs[i] - xs[j])
        contrib = ys[i] * li
        total += contrib
        cumulative += contrib

        factors = " x ".join(f"({x_eval}-{xs[j]})/({xs[i]}-{xs[j]})" for j in range(n) if j != i)
        basis_results.append({
            "title": f"Basis L_{i}(x)",
            "i": i,
            "xi": xs[i],
            "yi": ys[i],
            "liValue": li,
            "contribution": contrib,
            "description": f"L_{i}({x_eval}) = {factors}\nL_{i}({x_eval}) = {fmt(li, 6)}\ny_{i} x L_{i}({x_eval}) = {ys[i]} x {fmt(li, 6)} = {fmt(contrib, 6)}",
        })
        basis_table.append({
            "i": i,
            "xi": xs[i],
            "yi": ys[i],
            "liValue": li,
            "contribution": contrib,
            "cumulativeSum": cumulative,
        })

    # Plot data
    x_min, x_max = min(xs), max(xs)
    margin = (x_max - x_min) * 0.3 or 1
    range_start = x_min - margin
    range_end = x_max + margin
    step = (2 * margin + 1) / 200
    plot_x, plot_y = [], []
    clamp = 1000
    t = range_start
    while t <= range_end:
        v = 0.0
        for i in range(n):
            li = 1.0
            for j in range(n):
                if j != i:
                    li *= (t - xs[j]) / (xs[i] - xs[j])
            v += ys[i] * li
        if not math.isfinite(v):
            v = clamp
        v = max(-clamp, min(clamp, v))
        plot_x.append(round(t, 4))
        plot_y.append(round(v, 6))
        t += step

    poly_parts = []
    for i in range(n):
        prods = " x ".join(f"(x-{xs[j]})/({xs[i]}-{xs[j]})" for j in range(n) if j != i)
        poly_parts.append(f"{ys[i]} x [{prods}]")
    poly_expr = "P(x) = " + " +\n       ".join(poly_parts)

    return {
        "basisResults": basis_results,
        "basisTable": basis_table,
        "polynomialExpression": poly_expr,
        "total": round(total, 10),
        "xEval": x_eval,
        "plotX": plot_x,
        "plotY": plot_y,
        "dataXs": xs,
        "dataYs": ys,
        "n": n,
        "degree": n - 1,
        "interpolationRange": [round(range_start, 4), round(range_end, 4)],
    }


@app.route("/api/lagrange", methods=["POST"])
def api_lagrange():
    try:
        data = request.json
        points = [(float(p[0]), float(p[1])) for p in data["points"]]
        x_eval = float(data["x_eval"])
        if len(points) < 2:
            return jsonify({"error": "At least 2 points required"}), 400
        result = lagrange_interpolation(points, x_eval)
        return jsonify(result)
    except Exception as ex:
        return jsonify({"error": str(ex)}), 400


# ──────────────────────────────────────────────────
#  3. TAYLOR METHOD (ODE — 4th order)
# ──────────────────────────────────────────────────
def compute_derivatives(f_expr, x, y):
    eps = 1e-7
    f = lambda xx, yy: safe_eval_f(f_expr, xx, yy)
    fv = f(x, y)
    fx = (f(x + eps, y) - f(x - eps, y)) / (2 * eps)
    fy = (f(x, y + eps) - f(x, y - eps)) / (2 * eps)
    ypp = fx + fy * fv

    fxx = (f(x + eps, y) - 2 * f(x, y) + f(x - eps, y)) / (eps * eps)
    fxy = (f(x + eps, y + eps) - f(x + eps, y - eps) - f(x - eps, y + eps) + f(x - eps, y - eps)) / (4 * eps * eps)
    fyy = (f(x, y + eps) - 2 * f(x, y) + f(x, y - eps)) / (eps * eps)
    yppp = fxx + 2 * fxy * fv + fyy * fv * fv + fy * (fx + fy * fv)

    ypppp = 0.0
    try:
        def ypp_func(xx, yy):
            v = f(xx, yy)
            _fx = (f(xx + eps, yy) - f(xx - eps, yy)) / (2 * eps)
            _fy = (f(xx, yy + eps) - f(xx, yy - eps)) / (2 * eps)
            _fxx = (f(xx + eps, yy) - 2 * f(xx, yy) + f(xx - eps, yy)) / (eps * eps)
            _fxy = (f(xx + eps, yy + eps) - f(xx + eps, yy - eps) - f(xx - eps, yy + eps) + f(xx - eps, yy - eps)) / (4 * eps * eps)
            _fyy = (f(xx, yy + eps) - 2 * f(xx, yy) + f(xx, yy - eps)) / (eps * eps)
            return _fxx + 2 * _fxy * v + _fyy * v * v + _fy * (_fx + _fy * v)

        d_ypp_dx = (ypp_func(x + eps, y) - ypp_func(x - eps, y)) / (2 * eps)
        d_ypp_dy = (ypp_func(x, y + eps) - ypp_func(x, y - eps)) / (2 * eps)
        ypppp = d_ypp_dx + d_ypp_dy * fv
        if not math.isfinite(ypppp):
            ypppp = 0.0
    except Exception:
        ypppp = 0.0

    return {"fv": fv, "ypp": ypp, "yppp": yppp, "ypppp": ypppp}


def taylor_method(f_expr, x0, y0, h, x_target):
    steps = []
    table = []
    x, y = float(x0), float(y0)
    abs_h = abs(h)
    direction = 1 if x_target > x0 else -1
    h_step = abs_h * direction
    iteration = 0
    max_iter = 10000
    last_term_mag = 0.0

    d = compute_derivatives(f_expr, x, y)
    table.append({"step": 0, "x": x, "y": y, "yPrime": d["fv"], "yDoublePrime": d["ypp"], "yTriplePrime": d["yppp"], "yFourthPrime": d["ypppp"]})
    steps.append({
        "title": "Initial Conditions",
        "description": f"y' = f(x,y) = {f_expr}\nx0 = {x0}, y0 = {y0}, h = {abs_h}, target = {x_target}",
    })

    while (direction == 1 and x < x_target - abs_h * 0.001) or (direction == -1 and x > x_target + abs_h * 0.001):
        iteration += 1
        if iteration > max_iter:
            raise ValueError("Max iterations reached.")

        d = compute_derivatives(f_expr, x, y)
        t1 = h_step * d["fv"]
        t2 = (h_step ** 2 / 2) * d["ypp"]
        t3 = (h_step ** 3 / 6) * d["yppp"]
        t4 = (h_step ** 4 / 24) * d["ypppp"]
        delta_y = t1 + t2 + t3 + t4
        last_term_mag = abs(t4)
        y_new = y + delta_y
        x_new = x + h_step

        steps.append({
            "title": f"Iteration {iteration}: x -> {fmt(x_new)}",
            "description": f"y'={fmt(d['fv'])}, y''={fmt(d['ypp'])}, y'''={fmt(d['yppp'])}, y''''={fmt(d['ypppp'])}\nDelta y = {fmt(t1)} + {fmt(t2)} + {fmt(t3)} + {fmt(t4)} = {fmt(delta_y)}\ny({fmt(x_new)}) = {fmt(y)} + {fmt(delta_y)} = {fmt(y_new)}",
            "terms": {"yPrime": d["fv"], "yDoublePrime": d["ypp"], "yTriplePrime": d["yppp"], "yFourthPrime": d["ypppp"],
                      "term1": t1, "term2": t2, "term3": t3, "term4": t4, "deltaY": delta_y},
        })
        x, y = x_new, y_new
        if not math.isfinite(y):
            raise ValueError(f"Diverged at iteration {iteration}.")
        d = compute_derivatives(f_expr, x, y)
        table.append({"step": iteration, "x": x, "y": y, "yPrime": d["fv"], "yDoublePrime": d["ypp"], "yTriplePrime": d["yppp"], "yFourthPrime": d["ypppp"]})

    return {"steps": steps, "table": table, "finalX": x, "finalY": y, "x0": x0, "y0": y0, "h": abs_h, "target": x_target, "iterations": iteration, "lastTermMagnitude": last_term_mag}


@app.route("/api/taylor", methods=["POST"])
def api_taylor():
    try:
        data = request.json
        f_expr = data["f"].strip()
        x0 = float(data["x0"])
        y0 = float(data["y0"])
        h = float(data["h"])
        x_target = float(data["x_target"])
        if not f_expr:
            return jsonify({"error": "Function f(x,y) is required"}), 400
        if h == 0:
            return jsonify({"error": "Step size h cannot be zero"}), 400
        if x0 == x_target:
            return jsonify({"error": "x0 and target must differ"}), 400
        result = taylor_method(f_expr, x0, y0, h, x_target)
        if not math.isfinite(result["finalY"]):
            return jsonify({"error": "Result is not finite"}), 400
        return jsonify(result)
    except Exception as ex:
        return jsonify({"error": str(ex)}), 400


# ──────────────────────────────────────────────────
#  RUN
# ──────────────────────────────────────────────────
if __name__ == "__main__":
    print("=" * 50)
    print("  Numerical Methods Calculator")
    print("  Open http://localhost:5000")
    print("=" * 50)
    app.run(host="0.0.0.0", port=5000, debug=True)
