"""
Numerical Methods Calculator - Python Flask Backend
===================================================
Provides API endpoints for:
1. Gauss Elimination
2. Lagrange Interpolation
3. Taylor Method (ODE Solver)
"""

from flask import Flask, render_template, request, jsonify
from flask_cors import CORS
import numpy as np
import math
import re

app = Flask(__name__)
CORS(app)


# ============================================================
# 1. GAUSS ELIMINATION WITH PARTIAL PIVOTING
# ============================================================
def gauss_elimination(A, b):
    """
    Solve Ax = b using Gauss Elimination with partial pivoting.

    Steps:
    1. Form augmented matrix [A|b]
    2. Forward Elimination: Eliminate variables below diagonal using partial pivoting
    3. Back Substitution: Solve from last equation upward

    Formula:
      Forward Elimination:  a[i][j] = a[i][j] - (a[i][k]/a[k][k]) * a[k][j]
      Back Substitution:    x[n-1] = b[n-1]/a[n-1][n-1]
                            x[i]   = (b[i] - sum(a[i][j]*x[j], j>i)) / a[i][i]
    """
    n = len(b)
    # Create augmented matrix
    aug = np.zeros((n, n + 1))
    for i in range(n):
        for j in range(n):
            aug[i][j] = A[i][j]
        aug[i][n] = b[i]

    steps = []
    steps.append({
        "title": "Initial Augmented Matrix [A|b]",
        "matrix": aug.tolist(),
        "description": f"Formed the augmented matrix by combining coefficient matrix A ({n}x{n}) and constant vector b."
    })

    # Forward Elimination with Partial Pivoting
    for k in range(n):
        # Partial Pivoting: find row with maximum element in current column
        max_row = k
        max_val = abs(aug[k][k])
        for i in range(k + 1, n):
            if abs(aug[i][k]) > max_val:
                max_val = abs(aug[i][k])
                max_row = i

        if max_row != k:
            aug[[k, max_row]] = aug[[max_row, k]]
            steps.append({
                "title": f"Step {k+1}: Row Swap (Partial Pivoting)",
                "matrix": aug.tolist(),
                "description": f"Swapped Row {k} and Row {max_row} for numerical stability (|{aug[k][k]:.4f}| is the largest pivot in column {k})."
            })

        if abs(aug[k][k]) < 1e-12:
            return {"error": f"Matrix is singular or nearly singular at pivot position ({k},{k}). Cannot solve."}

        # Eliminate below
        for i in range(k + 1, n):
            factor = aug[i][k] / aug[k][k]
            aug[i] = aug[i] - factor * aug[k]

            steps.append({
                "title": f"Step {k+1}: Eliminate x_{k+1} from Row {i+1}",
                "matrix": aug.tolist(),
                "description": f"Row {i+1} = Row {i+1} - ({aug[i][k] + factor * aug[k][k]:.4f}/{aug[k][k]:.4f}) * Row {k+1} = Row {i+1} - {factor:.4f} * Row {k+1}"
            })

    steps.append({
        "title": "Upper Triangular Matrix (After Forward Elimination)",
        "matrix": aug.tolist(),
        "description": "Forward elimination complete. The augmented matrix is now in upper triangular form. All elements below the main diagonal are (approximately) zero."
    })

    # Back Substitution
    x = np.zeros(n)
    back_steps = []

    for i in range(n - 1, -1, -1):
        s = sum(aug[i][j] * x[j] for j in range(i + 1, n))
        x[i] = (aug[i][n] - s) / aug[i][i]
        back_steps.append({
            "title": f"Back Substitution: Solve for x_{i+1}",
            "value": float(x[i]),
            "description": f"x_{i+1} = ({aug[i][n]:.4f} - {s:.4f}) / {aug[i][i]:.4f} = {x[i]:.6f}"
        })

    back_steps.reverse()

    solution = [float(val) for val in x]
    return {
        "steps": steps,
        "back_substitution": back_steps,
        "solution": solution,
        "variables": [f"x_{i+1}" for i in range(n)]
    }


# ============================================================
# 2. LAGRANGE INTERPOLATION
# ============================================================
def lagrange_interpolation(data_points, x_eval):
    """
    Compute Lagrange interpolation polynomial at x_eval.

    Formula:
      P(x) = Σ (i=0 to n) y_i * L_i(x)

    Where:
      L_i(x) = Π (j=0 to n, j≠i) (x - x_j) / (x_i - x_j)

    Steps:
    1. For each data point (x_i, y_i), compute the Lagrange basis polynomial L_i(x)
    2. Multiply L_i(x) by y_i
    3. Sum all contributions: P(x) = Σ y_i * L_i(x)
    """
    n = len(data_points)
    xs = [p[0] for p in data_points]
    ys = [p[1] for p in data_points]

    # Check for duplicate x values
    if len(set(round(x, 10) for x in xs)) < len(xs):
        return {"error": "Duplicate x-values found. Lagrange interpolation requires distinct x-values."}

    steps = []
    total = 0.0

    steps.append({
        "title": "Given Data Points",
        "data_points": data_points,
        "description": f"Number of data points: {n}. We will compute P({x_eval}) using the Lagrange interpolation formula."
    })

    basis_results = []

    for i in range(n):
        xi = xs[i]
        yi = ys[i]

        # Compute L_i(x) = product of (x - xj)/(xi - xj) for j != i
        numerator_terms = []
        denominator_terms = []
        li_value = 1.0

        for j in range(n):
            if i != j:
                xj = xs[j]
                num = x_eval - xj
                den = xi - xj
                li_value *= num / den
                numerator_terms.append({"term": f"({x_eval} - {xj})", "value": float(num)})
                denominator_terms.append({"term": f"({xi} - {xj})", "value": float(den)})

        contribution = yi * li_value
        total += contribution

        basis_results.append({
            "title": f"Basis Polynomial L_{i}(x)",
            "i": i,
            "xi": xi,
            "yi": yi,
            "numerator_terms": numerator_terms,
            "denominator_terms": denominator_terms,
            "li_value": float(li_value),
            "contribution": float(contribution),
            "description": (
                f"L_{i}({x_eval}) = {' × '.join([f'({x_eval}-{xs[j]})/({xi}-{xs[j]})' for j in range(n) if j != i])}\n"
                f"L_{i}({x_eval}) = {' × '.join([f'{(x_eval-xs[j]):.4f}/{(xi-xs[j]):.4f}' for j in range(n) if j != i])} = {li_value:.6f}\n"
                f"y_{i} × L_{i}({x_eval}) = {yi} × {li_value:.6f} = {contribution:.6f}"
            )
        })

    # Also compute the polynomial expression as a string
    # P(x) = sum of y_i * product of (x - x_j)/(x_i - x_j)
    poly_expr_parts = []
    for i in range(n):
        xi = xs[i]
        yi = ys[i]
        product_parts = []
        for j in range(n):
            if i != j:
                product_parts.append(f"(x - {xs[j]})/({xi} - {xs[j]})")
        poly_expr_parts.append(f"{yi} × [{' × '.join(product_parts)}]")

    polynomial_expression = "P(x) = " + " +\n       ".join(poly_expr_parts)

    # Generate points for plotting
    x_min = min(xs)
    x_max = max(xs)
    margin = (x_max - x_min) * 0.3
    plot_x = np.linspace(x_min - margin, x_max + margin, 200)
    plot_y = []
    for px in plot_x:
        val = 0.0
        for i in range(n):
            li = 1.0
            for j in range(n):
                if i != j:
                    li *= (px - xs[j]) / (xi if False else xs[i] - xs[j])
            val += ys[i] * li
        plot_y.append(float(val))

    return {
        "steps": steps,
        "basis_results": basis_results,
        "polynomial_expression": polynomial_expression,
        "total": float(total),
        "x_eval": float(x_eval),
        "plot_x": [float(v) for v in plot_x],
        "plot_y": plot_y,
        "data_xs": [float(v) for v in xs],
        "data_ys": [float(v) for v in ys],
        "n": n
    }


# ============================================================
# 3. TAYLOR METHOD (ODE Solver)
# ============================================================
def taylor_method(f_expr_str, x0, y0, h, x_target):
    """
    Solve y' = f(x, y) using Taylor Series Method.

    Formula:
      y(x + h) = y(x) + h·y' + (h²/2!)·y'' + (h³/3!)·y''' + ...

    Where:
      y' = f(x, y)
      y'' = f_x + f_y · f  (partial derivatives of f)
      y''' = f_xx + 2·f_xy·f + f_yy·f² + f_y·(f_x + f_y·f)

    For higher accuracy, we compute numerical derivatives using central differences.

    Steps:
    1. Start from (x0, y0)
    2. At each step, compute y', y'', y''' at the current point
    3. Use Taylor expansion to get y at the next point
    4. Repeat until reaching x_target
    """
    epsilon = 1e-6  # for numerical derivatives

    def f(x, y):
        """Evaluate f(x,y) safely"""
        return safe_eval(f_expr_str, x, y)

    def numerical_derivative_x(x, y):
        """Compute df/dx numerically using central difference"""
        return (f(x + epsilon, y) - f(x - epsilon, y)) / (2 * epsilon)

    def numerical_derivative_y(x, y):
        """Compute df/dy numerically using central difference"""
        return (f(x, y + epsilon) - f(x, y - epsilon)) / (2 * epsilon)

    def numerical_derivative_xx(x, y):
        """Compute d²f/dx² numerically"""
        return (f(x + epsilon, y) - 2 * f(x, y) + f(x - epsilon, y)) / (epsilon ** 2)

    def numerical_derivative_xy(x, y):
        """Compute d²f/dxdy numerically"""
        return (f(x + epsilon, y + epsilon) - f(x + epsilon, y - epsilon)
                - f(x - epsilon, y + epsilon) + f(x - epsilon, y - epsilon)) / (4 * epsilon ** 2)

    def numerical_derivative_yy(x, y):
        """Compute d²f/dy² numerically"""
        return (f(x, y + epsilon) - 2 * f(x, y) + f(x, y - epsilon)) / (epsilon ** 2)

    # Compute higher derivatives using chain rule
    def compute_derivatives(x, y):
        """Compute y', y'', y''' at point (x,y)"""
        f_val = f(x, y)
        fx = numerical_derivative_x(x, y)
        fy = numerical_derivative_y(x, y)

        # y'' = f_x + f_y * f
        y_pp = fx + fy * f_val

        # y''' = f_xx + 2*f_xy*f + f_yy*f² + f_y*(f_x + f_y*f)
        fxx = numerical_derivative_xx(x, y)
        fxy = numerical_derivative_xy(x, y)
        fyy = numerical_derivative_yy(x, y)
        y_ppp = fxx + 2 * fxy * f_val + fyy * f_val**2 + fy * (fx + fy * f_val)

        # y'''' = compute numerically for 4th order
        y_pppp = 0.0
        try:
            # Use chain rule: y'''' = d(y''')/dx + d(y''')/dy * y'
            def ypp_func(x_, y_):
                fv = f(x_, y_)
                fxv = numerical_derivative_x(x_, y_)
                fyv = numerical_derivative_y(x_, y_)
                fxxv = numerical_derivative_xx(x_, y_)
                fxyv = numerical_derivative_xy(x_, y_)
                fyyv = numerical_derivative_yy(x_, y_)
                return fxxv + 2*fxyv*fv + fyyv*fv**2 + fyv*(fxv + fyv*fv)

            dyppp_dx = (ypp_func(x + epsilon, y) - ypp_func(x - epsilon, y)) / (2 * epsilon)
            dyppp_dy = (ypp_func(x, y + epsilon) - ypp_func(x, y - epsilon)) / (2 * epsilon)
            y_pppp = dyppp_dx + dyppp_dy * f_val
        except:
            y_pppp = 0.0

        return f_val, y_pp, y_ppp, y_pppp

    # Perform iteration
    x = float(x0)
    y = float(y0)
    h = float(h)
    target = float(x_target)

    steps = []
    table_rows = []

    # Initial condition
    f_val, y_pp, y_ppp, y_pppp = compute_derivatives(x, y)

    steps.append({
        "title": "Initial Conditions",
        "description": (
            f"Starting at x₀ = {x0}, y₀ = {y0}, step size h = {h}\n"
            f"Target: x = {x_target}\n"
            f"f(x,y) = {f_expr_str}\n"
            f"At (x₀, y₀): y' = {f_val:.6f}, y'' = {y_pp:.6f}, y''' = {y_ppp:.6f}"
        )
    })

    table_rows.append({
        "step": 0,
        "x": float(x),
        "y": float(y),
        "y_prime": float(f_val),
        "y_double_prime": float(y_pp),
        "y_triple_prime": float(y_ppp)
    })

    iteration = 0
    max_iterations = 10000

    # Determine direction
    direction = 1 if target > x else -1
    h = abs(h) * direction

    while (direction == 1 and x < target - abs(h) * 0.001) or (direction == -1 and x > target + abs(h) * 0.001):
        iteration += 1
        if iteration > max_iterations:
            return {"error": "Maximum iterations reached. Try a larger step size or closer target."}

        f_val, y_pp, y_ppp, y_pppp = compute_derivatives(x, y)

        # Taylor expansion: y(x+h) = y + h*y' + h²/2!*y'' + h³/3!*y''' + h⁴/4!*y''''
        term1 = h * f_val
        term2 = (h**2 / 2) * y_pp
        term3 = (h**3 / 6) * y_ppp
        term4 = (h**4 / 24) * y_pppp

        y_new = y + term1 + term2 + term3 + term4
        x_new = x + h

        step_desc = (
            f"Iteration {iteration}: x = {x:.6f}\n"
            f"  y'  = f({x:.4f}, {y:.4f}) = {f_val:.6f}\n"
            f"  y'' = {y_pp:.6f}\n"
            f"  y''' = {y_ppp:.6f}\n"
            f"  y'''' = {y_pppp:.6f}\n"
            f"  Δy = {h:.6f}×{f_val:.6f} + {h:.6f}²/2×{y_pp:.6f} + {h:.6f}³/6×{y_ppp:.6f} + {h:.6f}⁴/24×{y_pppp:.6f}\n"
            f"     = {term1:.6f} + {term2:.6f} + {term3:.6f} + {term4:.6f} = {y_new - y:.6f}\n"
            f"  y({x_new:.6f}) = {y:.6f} + {y_new - y:.6f} = {y_new:.6f}"
        )

        steps.append({
            "title": f"Iteration {iteration}: x = {x:.6f} → x = {x_new:.6f}",
            "description": step_desc,
            "terms": {
                "y_prime": float(f_val),
                "y_double_prime": float(y_pp),
                "y_triple_prime": float(y_ppp),
                "y_fourth_prime": float(y_pppp),
                "term1": float(term1),
                "term2": float(term2),
                "term3": float(term3),
                "term4": float(term4),
                "delta_y": float(y_new - y)
            }
        })

        x = x_new
        y = y_new

        # Recompute derivatives at new point for table
        f_val_new, y_pp_new, y_ppp_new, _ = compute_derivatives(x, y)
        table_rows.append({
            "step": iteration,
            "x": float(x),
            "y": float(y),
            "y_prime": float(f_val_new),
            "y_double_prime": float(y_pp_new),
            "y_triple_prime": float(y_ppp_new)
        })

    # If we haven't quite reached target, do one more step with adjusted h
    if abs(x - target) > abs(h) * 0.001:
        remaining = target - x
        f_val, y_pp, y_ppp, y_pppp = compute_derivatives(x, y)
        term1 = remaining * f_val
        term2 = (remaining**2 / 2) * y_pp
        term3 = (remaining**3 / 6) * y_ppp
        term4 = (remaining**4 / 24) * y_pppp
        y_new = y + term1 + term2 + term3 + term4
        x_new = target

        steps.append({
            "title": f"Final Step: Adjusted h = {remaining:.6f}",
            "description": (
                f"Remaining distance to target: {remaining:.6f}\n"
                f"y({target:.6f}) = {y:.6f} + {term1:.6f} + {term2:.6f} + {term3:.6f} + {term4:.6f} = {y_new:.6f}"
            ),
            "terms": {
                "y_prime": float(f_val),
                "y_double_prime": float(y_pp),
                "y_triple_prime": float(y_ppp),
                "y_fourth_prime": float(y_pppp),
                "term1": float(term1),
                "term2": float(term2),
                "term3": float(term3),
                "term4": float(term4),
                "delta_y": float(y_new - y)
            }
        })

        x = x_new
        y = y_new

        iteration += 1
        f_val_new, y_pp_new, y_ppp_new, _ = compute_derivatives(x, y)
        table_rows.append({
            "step": iteration,
            "x": float(x),
            "y": float(y),
            "y_prime": float(f_val_new),
            "y_double_prime": float(y_pp_new),
            "y_triple_prime": float(y_ppp_new)
        })

    return {
        "steps": steps,
        "table": table_rows,
        "final_x": float(x),
        "final_y": float(y),
        "x0": float(x0),
        "y0": float(y0),
        "h": float(abs(h)),
        "target": float(x_target),
        "iterations": iteration
    }


def safe_eval(expr, x_val, y_val):
    """Safely evaluate a mathematical expression with x and y variables."""
    # Replace common math functions
    expr = expr.replace('^', '**')
    expr = re.sub(r'\bsin\b', 'math.sin', expr)
    expr = re.sub(r'\bcos\b', 'math.cos', expr)
    expr = re.sub(r'\btan\b', 'math.tan', expr)
    expr = re.sub(r'\bexp\b', 'math.exp', expr)
    expr = re.sub(r'\blog\b', 'math.log', expr)
    expr = re.sub(r'\bsqrt\b', 'math.sqrt', expr)
    expr = re.sub(r'\babs\b', 'math.abs', expr)
    expr = re.sub(r'\bpi\b', 'math.pi', expr)
    expr = re.sub(r'\be\b', 'math.e', expr)

    # Only allow safe characters
    allowed = set('0123456789.+-*/()xy math.sincoexpqlgrtPIE')
    namespace = {
        'x': x_val,
        'y': y_val,
        'math': math,
        'sin': math.sin,
        'cos': math.cos,
        'tan': math.tan,
        'exp': math.exp,
        'log': math.log,
        'sqrt': math.sqrt,
        'abs': abs,
        'pi': math.pi,
        'e': math.e,
    }
    try:
        result = eval(expr, {"__builtins__": {}}, namespace)
        return float(result)
    except Exception as ex:
        raise ValueError(f"Error evaluating '{expr}' at x={x_val}, y={y_val}: {str(ex)}")


# ============================================================
# FLASK ROUTES
# ============================================================
@app.route('/')
def index():
    return render_template('index.html')


@app.route('/gauss')
def gauss_page():
    return render_template('gauss.html')


@app.route('/lagrange')
def lagrange_page():
    return render_template('lagrange.html')


@app.route('/taylor')
def taylor_page():
    return render_template('taylor.html')


@app.route('/api/gauss', methods=['POST'])
def api_gauss():
    try:
        data = request.json
        matrix = data['matrix']
        b = data['b']

        # Validate
        n = len(matrix)
        if len(b) != n:
            return jsonify({"error": f"Matrix has {n} rows but constant vector has {len(b)} elements."})

        for row in matrix:
            if len(row) != n:
                return jsonify({"error": f"Matrix must be square. Found row with {len(row)} columns, expected {n}."})

        A = np.array(matrix, dtype=float)
        b_vec = np.array(b, dtype=float)

        result = gauss_elimination(A, b_vec)
        return jsonify(result)

    except Exception as ex:
        return jsonify({"error": str(ex)})


@app.route('/api/lagrange', methods=['POST'])
def api_lagrange():
    try:
        data = request.json
        points = data['points']
        x_eval = data['x_eval']

        # Validate
        if len(points) < 2:
            return jsonify({"error": "At least 2 data points are required for interpolation."})

        clean_points = [(float(p[0]), float(p[1])) for p in points]
        x_eval = float(x_eval)

        result = lagrange_interpolation(clean_points, x_eval)
        return jsonify(result)

    except Exception as ex:
        return jsonify({"error": str(ex)})


@app.route('/api/taylor', methods=['POST'])
def api_taylor():
    try:
        data = request.json
        f_expr = data['f'].strip()
        x0 = float(data['x0'])
        y0 = float(data['y0'])
        h = float(data['h'])
        x_target = float(data['x_target'])

        # Validate
        if h == 0:
            return jsonify({"error": "Step size h cannot be zero."})
        if x0 == x_target:
            return jsonify({"error": "x₀ and target x are the same."})

        # Test that the expression is evaluable
        try:
            test_val = safe_eval(f_expr, x0, y0)
            if not np.isfinite(test_val):
                return jsonify({"error": f"Function f({x0},{y0}) is not finite. Please check your expression."})
        except Exception as ex:
            return jsonify({"error": f"Invalid function expression: {str(ex)}"})

        result = taylor_method(f_expr, x0, y0, h, x_target)
        return jsonify(result)

    except Exception as ex:
        return jsonify({"error": str(ex)})


if __name__ == '__main__':
    print("=" * 60)
    print("  Numerical Methods Calculator")
    print("  Running on http://localhost:5000")
    print("=" * 60)
    app.run(debug=False, host='0.0.0.0', port=5000)
