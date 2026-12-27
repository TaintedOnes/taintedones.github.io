'use client';

import {useEffect, useId, useMemo, useRef, useState} from 'react';
import {loan, repay} from '../data/loan';

const ringgit = new Intl.NumberFormat('en-MY', {maximumFractionDigits: 0});
const rm = (value: number) => 'RM ' + ringgit.format(value);
const MAX_EXTRA = 2000;
const START = 500;
const baseline = repay(0);
// The scale stays fixed so bigger payments read as taller, fewer towers.
const ceiling = (baseline.instalment + MAX_EXTRA) * 12;

function span(months: number) {
  const years = Math.floor(months / 12);
  const rest = months % 12;
  const parts = [];
  if (years) parts.push(years + (years === 1 ? ' year' : ' years'));
  if (rest) parts.push(rest + (rest === 1 ? ' month' : ' months'));
  return parts.join(' ') || 'no time';
}

/** The question behind the finance calculator, answered with a working example. */
export function LoanSketch() {
  const slider = useId();
  const root = useRef<HTMLDivElement>(null);
  const [extra, setExtra] = useState(START);
  const [hovered, setHovered] = useState<number | null>(null);
  const plan = useMemo(() => repay(extra), [extra]);
  const saved = baseline.interest - plan.interest;
  const sooner = baseline.months - plan.months;

  // Play the difference once as the example comes into view. Touching the slider takes over.
  useEffect(() => {
    const element = root.current!;
    if (!document.documentElement.classList.contains('motion')) return;
    let frame = 0;
    const stop = () => cancelAnimationFrame(frame);
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        const began = performance.now();
        const run = (now: number) => {
          const t = Math.min(1, Math.max(0, (now - began - 250) / 1700));
          setExtra(Math.round(((1 - (1 - t) ** 3) * START) / 10) * 10);
          if (t < 1) frame = requestAnimationFrame(run);
        };
        frame = requestAnimationFrame(run);
      },
      {threshold: 0.45},
    );
    observer.observe(element);
    element.addEventListener('pointerdown', stop);
    element.addEventListener('keydown', stop);
    return () => {
      stop();
      observer.disconnect();
      element.removeEventListener('pointerdown', stop);
      element.removeEventListener('keydown', stop);
    };
  }, []);

  const active = hovered === null ? null : plan.schedule[hovered];
  return (
    <div className="loan" ref={root}>
      <div className="loan-ask">
        <h4>How much interest would an extra mortgage payment save?</h4>
        <p>
          Take a {rm(loan.principal)} loan at {loan.rate}% over {loan.years} years. The instalment is{' '}
          {rm(baseline.instalment)} a month.
        </p>
        <div className="slider enhanced">
          <label htmlFor={slider}>Extra each month</label>
          <output htmlFor={slider}>{rm(extra)}</output>
          <input
            id={slider}
            type="range"
            min={0}
            max={MAX_EXTRA}
            step={50}
            value={extra}
            aria-valuetext={rm(extra)}
            style={{'--fill': extra / MAX_EXTRA} as React.CSSProperties}
            onChange={event => setExtra(Number(event.target.value))}
          />
        </div>
        <dl className="loan-result">
          <div>
            <dt>Interest saved</dt>
            <dd>{rm(saved)}</dd>
          </div>
          <div>
            <dt>Paid off sooner by</dt>
            <dd>{span(sooner)}</dd>
          </div>
        </dl>
      </div>
      <div className="loan-chart">
        <div className="loan-legend">
          <span>
            <i className="interest" /> Interest
          </span>
          <span>
            <i className="principal" /> Principal
          </span>
          <span className="loan-readout">
            {active
              ? `Year ${active.year}: ${rm(active.interest)} interest, ${rm(active.principal)} principal`
              : 'Paid each year'}
          </span>
        </div>
        <div
          className="loan-bars"
          role="img"
          aria-label={`Yearly payments split into interest and principal. With ${rm(extra)} extra a month the loan takes ${span(plan.months)}.`}
          onPointerLeave={() => setHovered(null)}>
          {baseline.schedule.map((_, index) => {
            const year = plan.schedule[index];
            const principal = year ? year.principal / ceiling : 0;
            const interest = year ? year.interest / ceiling : 0;
            return (
              <div
                key={index}
                className={'loan-year' + (year ? '' : ' free') + (hovered === index ? ' hovered' : '')}
                onPointerEnter={() => setHovered(year ? index : null)}>
                <i className="principal" style={{transform: `scaleY(${principal.toFixed(4)})`}} />
                <i
                  className="interest"
                  style={{
                    transform: `translateY(calc(${(-principal * 100).toFixed(2)}% - 2px)) scaleY(${interest.toFixed(4)})`,
                  }}
                />
              </div>
            );
          })}
        </div>
        <div className="loan-axis" aria-hidden="true">
          {[1, 10, 20, 30, 35].map(year => (
            <span key={year} style={{left: `${((year - 0.5) / loan.years) * 100}%`}}>
              {year === 1 ? 'Year 1' : year}
            </span>
          ))}
        </div>
        <details className="loan-table">
          <summary className="text-link">See the yearly figures</summary>
          <div tabIndex={0} role="region" aria-label="Yearly figures">
            <table>
              <thead>
                <tr>
                  <th scope="col">Year</th>
                  <th scope="col">Interest</th>
                  <th scope="col">Principal</th>
                  <th scope="col">Balance</th>
                </tr>
              </thead>
              <tbody>
                {plan.schedule.map(row => (
                  <tr key={row.year}>
                    <th scope="row">{row.year}</th>
                    <td>{rm(row.interest)}</td>
                    <td>{rm(row.principal)}</td>
                    <td>{rm(row.balance)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </details>
      </div>
    </div>
  );
}
