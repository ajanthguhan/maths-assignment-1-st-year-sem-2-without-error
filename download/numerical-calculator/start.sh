#!/bin/bash
# Numerical Methods Calculator - Start Script
echo "============================================================"
echo "  Numerical Methods Calculator"
echo "  Starting on http://localhost:5000"
echo "============================================================"
echo ""
echo "Supported methods:"
echo "  1. Gauss Elimination"
echo "  2. Lagrange Interpolation"
echo "  3. Taylor Method (ODE Solver)"
echo ""
echo "Open http://localhost:5000 in your browser"
echo "Press Ctrl+C to stop the server"
echo "============================================================"

cd "$(dirname "$0")"
python3 app.py
