'use client';

import { useState, useCallback, useSyncExternalStore } from 'react';
import { useTheme } from 'next-themes';
import ParticlesBg from '@/components/particles-bg';
import GaussCalculator from '@/components/gauss-calculator';
import LagrangeCalculator from '@/components/lagrange-calculator';
import TaylorCalculator from '@/components/taylor-calculator';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { Grid3X3, TrendingUp, Waves, Atom, Sun, Moon, Zap } from 'lucide-react';
import SciCalculator from '@/components/sci-calculator';

const emptySubscribe = () => () => {};

function useHydrated() {
  return useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );
}

export default function Home() {
  const [activeTab, setActiveTab] = useState('gauss');
  const [logoHovered, setLogoHovered] = useState(false);
  const { setTheme, resolvedTheme } = useTheme();
  const mounted = useHydrated();

  const closeCalc = useCallback(() => setLogoHovered(false), []);

  const toggleTheme = () => {
    setTheme(resolvedTheme === 'dark' ? 'light' : 'dark');
  };

  return (
    <div className="min-h-screen bg-background text-foreground relative transition-colors duration-300">
      {/* Background */}
      <ParticlesBg />

      {/* Navigation Header */}
      <header className="relative z-10 border-b border-[var(--glass-border)] bg-background/80 backdrop-blur-xl sticky top-0 transition-colors duration-300">
        <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3 relative">
            <div
              className={`w-9 h-9 rounded-lg flex items-center justify-center cursor-pointer transition-shadow duration-200 ${logoHovered ? 'bg-gradient-to-br from-[#c026d3] to-[#ff00e5] shadow-[0_0_12px_rgba(255,0,229,0.4)]' : 'bg-gradient-to-br from-[#00d4e6] via-[#c026d3] to-[#059669]'}`}
              onClick={() => setLogoHovered((v) => !v)}
              data-calc-logo
              title={logoHovered ? 'Close calculator' : 'Open calculator'}
            >
              <Atom className={`w-5 h-5 text-white transition-transform duration-200 ${logoHovered ? 'rotate-180' : ''}`} />
            </div>
            <div>
              <h1 className="text-lg md:text-xl font-bold glow-text-cyan dark:text-neon-cyan">
                Numerical Methods Calculator
              </h1>
              <div className="flex items-center gap-2">
                <span className="text-xs text-muted-foreground hidden sm:inline">Advanced Scientific Computing</span>
                <span className="inline-block w-1.5 h-1.5 rounded-full bg-[#00f0ff] text-[#00f0ff] animate-pulse" />
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {mounted && resolvedTheme && (
              <button
                onClick={toggleTheme}
                className="theme-toggle"
                aria-label="Toggle theme"
              >
                {resolvedTheme === 'dark' ? (
                  <Sun className="w-4 h-4 text-foreground" />
                ) : (
                  <Moon className="w-4 h-4 text-foreground" />
                )}
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Floating Calculator */}
      {logoHovered && <SciCalculator onClose={closeCalc} />}

      {/* Main Content */}
      <main className="relative z-10 max-w-6xl mx-auto px-4 py-8">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="w-full grid grid-cols-3 bg-[var(--inner-bg-3)] border border-[var(--glass-border)] rounded-xl p-1 mb-8 h-auto transition-colors duration-300 relative overflow-hidden">
            <TabsTrigger
              value="gauss"
              className="data-[state=active]:bg-[#00d4e6]/15 data-[state=active]:text-[#00d4e6] dark:data-[state=active]:bg-neon-cyan/15 dark:data-[state=active]:text-neon-cyan rounded-lg py-3 px-2 text-sm font-medium text-muted-foreground transition-all data-[state=active]:shadow-[0_0_20px_rgba(0,212,230,0.15)] dark:data-[state=active]:shadow-[0_0_20px_rgba(0,240,255,0.15)] relative z-10"
            >
              <Grid3X3 className="w-4 h-4 mr-2 shrink-0" />
              <span className="hidden sm:inline">Gauss Elimination</span>
              <span className="sm:hidden">Gauss</span>
            </TabsTrigger>
            <TabsTrigger
              value="lagrange"
              className="data-[state=active]:bg-[#c026d3]/15 data-[state=active]:text-[#c026d3] dark:data-[state=active]:bg-neon-magenta/15 dark:data-[state=active]:text-neon-magenta rounded-lg py-3 px-2 text-sm font-medium text-muted-foreground transition-all data-[state=active]:shadow-[0_0_20px_rgba(192,38,211,0.15)] dark:data-[state=active]:shadow-[0_0_20px_rgba(255,0,229,0.15)] relative z-10"
            >
              <TrendingUp className="w-4 h-4 mr-2 shrink-0" />
              <span className="hidden sm:inline">Lagrange Interpolation</span>
              <span className="sm:hidden">Lagrange</span>
            </TabsTrigger>
            <TabsTrigger
              value="taylor"
              className="data-[state=active]:bg-[#059669]/15 data-[state=active]:text-[#059669] dark:data-[state=active]:bg-neon-green/15 dark:data-[state=active]:text-neon-green rounded-lg py-3 px-2 text-sm font-medium text-muted-foreground transition-all data-[state=active]:shadow-[0_0_20px_rgba(5,150,105,0.15)] dark:data-[state=active]:shadow-[0_0_20px_rgba(0,255,136,0.15)] relative z-10"
            >
              <Waves className="w-4 h-4 mr-2 shrink-0" />
              <span className="hidden sm:inline">Taylor Method</span>
              <span className="sm:hidden">Taylor</span>
            </TabsTrigger>
          </TabsList>

          {/* ====== GAUSS TAB ====== */}
          <TabsContent value="gauss">
            <div>
              <div className="text-center mb-8 py-8">
                <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-[#00d4e6]/10 dark:bg-neon-cyan/10 border border-[#00d4e6]/20 dark:border-neon-cyan/20 mb-4 animate-icon-pulse text-[#00d4e6] dark:text-neon-cyan">
                  <Grid3X3 className="w-8 h-8" />
                </div>
                <h2 className="text-3xl md:text-4xl font-bold glow-text-cyan dark:text-neon-cyan mb-3">
                  Gauss Elimination
                </h2>
                <p className="text-muted-foreground max-w-2xl mx-auto text-sm md:text-base">
                  Solve systems of linear equations using partial pivoting. Transform the augmented matrix
                  into upper triangular form, then back-substitute to find the solution vector.
                </p>
                <div className="flex items-center justify-center gap-3 mt-4">
                  <span className="inline-flex items-center gap-1.5 text-xs bg-[#00d4e6]/10 dark:bg-neon-cyan/10 border border-[#00d4e6]/20 dark:border-neon-cyan/20 rounded-full px-3 py-1 text-[#00d4e6] dark:text-neon-cyan">
                    <Zap className="w-3 h-3" />Partial Pivoting
                  </span>
                  <span className="inline-flex items-center gap-1.5 text-xs bg-[#00d4e6]/10 dark:bg-neon-cyan/10 border border-[#00d4e6]/20 dark:border-neon-cyan/20 rounded-full px-3 py-1 text-[#00d4e6] dark:text-neon-cyan">
                    <Zap className="w-3 h-3" />Condition Analysis
                  </span>
                  <span className="inline-flex items-center gap-1.5 text-xs bg-[#00d4e6]/10 dark:bg-neon-cyan/10 border border-[#00d4e6]/20 dark:border-neon-cyan/20 rounded-full px-3 py-1 text-[#00d4e6] dark:text-neon-cyan">
                    <Zap className="w-3 h-3" />Residual Check
                  </span>
                </div>
              </div>
              <GaussCalculator />
            </div>
          </TabsContent>

          {/* ====== LAGRANGE TAB ====== */}
          <TabsContent value="lagrange">
            <div>
              <div className="text-center mb-8 py-8">
                <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-[#c026d3]/10 dark:bg-neon-magenta/10 border border-[#c026d3]/20 dark:border-neon-magenta/20 mb-4 animate-icon-pulse text-[#c026d3] dark:text-neon-magenta">
                  <TrendingUp className="w-8 h-8" />
                </div>
                <h2 className="text-3xl md:text-4xl font-bold glow-text-magenta dark:text-neon-magenta mb-3">
                  Lagrange Interpolation
                </h2>
                <p className="text-muted-foreground max-w-2xl mx-auto text-sm md:text-base">
                  Construct a polynomial that passes through given data points using the Lagrange basis
                  polynomial approach. Visualize the interpolation curve and evaluate at any x.
                </p>
                <div className="flex items-center justify-center gap-3 mt-4">
                  <span className="inline-flex items-center gap-1.5 text-xs bg-[#c026d3]/10 dark:bg-neon-magenta/10 border border-[#c026d3]/20 dark:border-neon-magenta/20 rounded-full px-3 py-1 text-[#c026d3] dark:text-neon-magenta">
                    <Zap className="w-3 h-3" />Curve Visualization
                  </span>
                  <span className="inline-flex items-center gap-1.5 text-xs bg-[#c026d3]/10 dark:bg-neon-magenta/10 border border-[#c026d3]/20 dark:border-neon-magenta/20 rounded-full px-3 py-1 text-[#c026d3] dark:text-neon-magenta">
                    <Zap className="w-3 h-3" />Derivative Analysis
                  </span>
                  <span className="inline-flex items-center gap-1.5 text-xs bg-[#c026d3]/10 dark:bg-neon-magenta/10 border border-[#c026d3]/20 dark:border-neon-magenta/20 rounded-full px-3 py-1 text-[#c026d3] dark:text-neon-magenta">
                    <Zap className="w-3 h-3" />Runge Detection
                  </span>
                </div>
              </div>
              <LagrangeCalculator />
            </div>
          </TabsContent>

          {/* ====== TAYLOR TAB ====== */}
          <TabsContent value="taylor">
            <div>
              <div className="text-center mb-8 py-8">
                <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-[#059669]/10 dark:bg-neon-green/10 border border-[#059669]/20 dark:border-neon-green/20 mb-4 animate-icon-pulse text-[#059669] dark:text-neon-green">
                  <Waves className="w-8 h-8" />
                </div>
                <h2 className="text-3xl md:text-4xl font-bold glow-text-green dark:text-neon-green mb-3">
                  Taylor Method
                </h2>
                <p className="text-muted-foreground max-w-2xl mx-auto text-sm md:text-base">
                  Solve ordinary differential equations (ODEs) using the 4th-order Taylor series expansion.
                  Compute higher-order derivatives numerically and step forward from initial conditions.
                </p>
                <div className="flex items-center justify-center gap-3 mt-4">
                  <span className="inline-flex items-center gap-1.5 text-xs bg-[#059669]/10 dark:bg-neon-green/10 border border-[#059669]/20 dark:border-neon-green/20 rounded-full px-3 py-1 text-[#059669] dark:text-neon-green">
                    <Zap className="w-3 h-3" />4th Order Accuracy
                  </span>
                  <span className="inline-flex items-center gap-1.5 text-xs bg-[#059669]/10 dark:bg-neon-green/10 border border-[#059669]/20 dark:border-neon-green/20 rounded-full px-3 py-1 text-[#059669] dark:text-neon-green">
                    <Zap className="w-3 h-3" />Euler Comparison
                  </span>
                  <span className="inline-flex items-center gap-1.5 text-xs bg-[#059669]/10 dark:bg-neon-green/10 border border-[#059669]/20 dark:border-neon-green/20 rounded-full px-3 py-1 text-[#059669] dark:text-neon-green">
                    <Zap className="w-3 h-3" />Error Tracking
                  </span>
                </div>
              </div>
              <TaylorCalculator />
            </div>
          </TabsContent>
        </Tabs>

        {/* Footer */}
        <footer className="mt-16 pb-8 text-center text-xs text-muted-foreground border-t border-[var(--glass-border)] pt-6 transition-colors duration-300" />
      </main>
    </div>
  );
}
