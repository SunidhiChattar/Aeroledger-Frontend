import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'al-landing',
  standalone: true,
  imports: [RouterLink],
  template: `
    <div class="landing">
      <nav class="nav">
        <div class="logo">
          <span class="logo-icon">◈</span>
          AeroLedger.io
        </div>
        <div class="nav-links">
          <a routerLink="/login" class="btn btn-secondary">Sign In</a>
          <a routerLink="/register" class="btn btn-primary">Get Started</a>
        </div>
      </nav>

      <section class="hero">
        <div class="hero-content">
          <span class="eyebrow">Fractional Asset Micro-Investment Engine</span>
          <h1>Invest in fractional assets with institutional-grade ledger precision</h1>
          <p>
            AeroLedger.io powers high-throughput FinTech operations with double-entry accounting,
            real-time portfolio tracking, and enterprise security built in.
          </p>
          <div class="hero-actions">
            <a routerLink="/register" class="btn btn-primary btn-lg">Open Free Account</a>
            <a routerLink="/login" class="btn btn-secondary btn-lg">Demo Login</a>
          </div>
          <p class="demo-hint">
            Demo: <code>trader&#64;aeroledger.io</code> / <code>Password123!</code>
          </p>
        </div>
        <div class="hero-visual">
          <div class="glass-card">
            <div class="metric">
              <span class="metric-label">Portfolio Value</span>
              <span class="metric-value">$127,842.50</span>
              <span class="metric-change">+12.4% this month</span>
            </div>
            <div class="mini-chart"></div>
            <div class="asset-row">
              <span>BTC</span><span>0.542000</span>
            </div>
            <div class="asset-row">
              <span>ETH</span><span>12.5000</span>
            </div>
            <div class="asset-row">
              <span>AERO</span><span>1,200.00</span>
            </div>
          </div>
        </div>
      </section>

      <section class="features">
        <div class="feature-card">
          <div class="feature-icon">⛓</div>
          <h3>Double-Entry Ledger</h3>
          <p>Immutable, append-only transaction records with DECIMAL(18,4) precision for fractional assets.</p>
        </div>
        <div class="feature-card">
          <div class="feature-icon">⚡</div>
          <h3>Real-Time Processing</h3>
          <p>Kafka-powered microservices with synchronous fallback for instant balance updates.</p>
        </div>
        <div class="feature-card">
          <div class="feature-icon">🛡</div>
          <h3>Enterprise Security</h3>
          <p>JWT authentication, role-based access control, and KYC compliance workflows.</p>
        </div>
      </section>

      <footer class="footer">
        <p>&copy; 2026 AeroLedger.io — Built for high-throughput FinTech.</p>
      </footer>
    </div>
  `,
  styles: [
    `
      .landing { min-height: 100vh; background: linear-gradient(180deg, #0b1120 0%, #0f172a 100%); }
      .nav {
        display: flex; justify-content: space-between; align-items: center;
        padding: 1.25rem 2rem; border-bottom: 1px solid var(--border);
      }
      .logo { font-size: 1.25rem; font-weight: 700; display: flex; align-items: center; gap: 0.5rem; }
      .logo-icon { color: var(--accent); font-size: 1.5rem; }
      .nav-links { display: flex; gap: 0.75rem; }
      .hero {
        display: grid; grid-template-columns: 1fr 1fr; gap: 4rem;
        max-width: 1200px; margin: 0 auto; padding: 5rem 2rem;
        align-items: center;
      }
      .eyebrow {
        color: var(--accent); font-size: 0.875rem; font-weight: 600;
        text-transform: uppercase; letter-spacing: 0.1em;
      }
      .hero h1 { font-size: 3rem; line-height: 1.15; margin: 1rem 0; font-weight: 800; }
      .hero p { color: var(--text-secondary); font-size: 1.125rem; line-height: 1.7; }
      .hero-actions { display: flex; gap: 1rem; margin-top: 2rem; }
      .btn-lg { padding: 1rem 2rem; font-size: 1rem; }
      .demo-hint { margin-top: 1.5rem; font-size: 0.875rem; color: var(--text-muted); }
      .demo-hint code { background: var(--bg-card); padding: 0.2rem 0.5rem; border-radius: 4px; color: var(--accent); }
      .glass-card {
        background: rgba(30, 41, 59, 0.8); backdrop-filter: blur(12px);
        border: 1px solid var(--border); border-radius: var(--radius);
        padding: 2rem; box-shadow: 0 8px 32px rgba(0,0,0,0.5);
      }
      .metric-label { font-size: 0.8125rem; color: var(--text-muted); display: block; }
      .metric-value { font-size: 2.5rem; font-weight: 800; color: var(--accent); display: block; margin: 0.5rem 0; }
      .metric-change { font-size: 0.875rem; color: #34d399; }
      .mini-chart {
        height: 80px; margin: 1.5rem 0;
        background: linear-gradient(180deg, rgba(16,185,129,0.3) 0%, transparent 100%);
        border-radius: var(--radius-sm);
        border-bottom: 2px solid var(--accent);
      }
      .asset-row {
        display: flex; justify-content: space-between; padding: 0.625rem 0;
        border-bottom: 1px solid var(--border); font-size: 0.9375rem;
      }
      .features {
        display: grid; grid-template-columns: repeat(3, 1fr); gap: 2rem;
        max-width: 1200px; margin: 0 auto; padding: 2rem 2rem 5rem;
      }
      .feature-card {
        background: var(--bg-card); border: 1px solid var(--border);
        border-radius: var(--radius); padding: 2rem;
      }
      .feature-icon { font-size: 2rem; margin-bottom: 1rem; }
      .feature-card h3 { margin: 0 0 0.75rem; }
      .feature-card p { margin: 0; color: var(--text-secondary); font-size: 0.9375rem; line-height: 1.6; }
      .footer { text-align: center; padding: 2rem; border-top: 1px solid var(--border); color: var(--text-muted); font-size: 0.875rem; }
      @media (max-width: 900px) {
        .hero { grid-template-columns: 1fr; padding: 3rem 1.5rem; }
        .hero h1 { font-size: 2rem; }
        .features { grid-template-columns: 1fr; }
      }
    `,
  ],
})
export class LandingComponent {}
