import {
  Component,
  ElementRef,
  ViewChild,
  effect,
  inject,
  AfterViewInit,
  OnDestroy,
} from '@angular/core';
import * as d3 from 'd3';
import { PortfolioStore } from '../../../../core/services/portfolio.store';
import { LedgerTransaction } from '../../../../core/models/ledger.models';

interface ChartPoint {
  date: Date;
  cumulativeValue: number;
}

@Component({
  selector: 'al-wealth-chart',
  standalone: true,
  template: `<div #chartContainer class="wealth-chart"></div>`,
  styles: [
    `
      .wealth-chart {
        width: 100%;
        height: 320px;
      }
      .wealth-chart svg {
        display: block;
        width: 100%;
        height: 100%;
      }
      .wealth-chart .axis path,
      .wealth-chart .axis line {
        stroke: #cbd5e1;
      }
      .wealth-chart .axis text {
        fill: #64748b;
        font-size: 11px;
      }
    `,
  ],
})
export class WealthChartComponent implements AfterViewInit, OnDestroy {
  @ViewChild('chartContainer', { static: true })
  private chartContainer!: ElementRef<HTMLDivElement>;

  private readonly portfolioStore = inject(PortfolioStore);
  private resizeObserver: ResizeObserver | null = null;

  constructor() {
    effect(() => {
      const transactions = this.portfolioStore.transactions();
      if (this.chartContainer?.nativeElement) {
        this.renderChart(transactions);
      }
    });
  }

  ngAfterViewInit(): void {
    this.renderChart(this.portfolioStore.transactions());

    this.resizeObserver = new ResizeObserver(() => {
      this.renderChart(this.portfolioStore.transactions());
    });
    this.resizeObserver.observe(this.chartContainer.nativeElement);
  }

  ngOnDestroy(): void {
    this.resizeObserver?.disconnect();
  }

  private renderChart(transactions: readonly LedgerTransaction[]): void {
    const container = this.chartContainer.nativeElement;
    d3.select(container).selectAll('svg').remove();

    const margin = { top: 16, right: 24, bottom: 36, left: 56 };
    const width = container.clientWidth - margin.left - margin.right;
    const height = container.clientHeight - margin.top - margin.bottom;

    if (width <= 0 || height <= 0) {
      return;
    }

    const data = this.buildCumulativeSeries(transactions);

    const svg = d3
      .select(container)
      .append('svg')
      .attr('width', width + margin.left + margin.right)
      .attr('height', height + margin.top + margin.bottom)
      .append('g')
      .attr('transform', `translate(${margin.left},${margin.top})`);

    const xScale = d3
      .scaleTime()
      .domain(d3.extent(data, (d) => d.date) as [Date, Date])
      .range([0, width]);

    const yMax = d3.max(data, (d) => d.cumulativeValue) ?? 1;
    const yScale = d3
      .scaleLinear()
      .domain([0, yMax * 1.1])
      .nice()
      .range([height, 0]);

    const area = d3
      .area<ChartPoint>()
      .x((d) => xScale(d.date))
      .y0(height)
      .y1((d) => yScale(d.cumulativeValue))
      .curve(d3.curveMonotoneX);

    svg
      .append('path')
      .datum(data)
      .attr('fill', 'rgba(16, 185, 129, 0.2)')
      .attr('stroke', 'rgb(16, 185, 129)')
      .attr('stroke-width', 2)
      .attr('d', area);

    const xAxis = d3.axisBottom(xScale).ticks(6);
    const yAxis = d3.axisLeft(yScale).ticks(6);

    svg
      .append('g')
      .attr('class', 'axis x-axis')
      .attr('transform', `translate(0,${height})`)
      .call(xAxis);

    svg.append('g').attr('class', 'axis y-axis').call(yAxis);
  }

  private buildCumulativeSeries(
    transactions: readonly LedgerTransaction[],
  ): ChartPoint[] {
    const completed = [...transactions]
      .filter((tx) => tx.status === 'COMPLETED')
      .sort(
        (a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime(),
      );

    let cumulative = 0;
    const points: ChartPoint[] = completed.map((tx) => {
      cumulative += parseFloat(tx.amount);
      return { date: new Date(tx.createdAt), cumulativeValue: cumulative };
    });

    if (points.length === 0) {
      const now = new Date();
      return [
        { date: new Date(now.getTime() - 86400000), cumulativeValue: 0 },
        { date: now, cumulativeValue: 0 },
      ];
    }

    return points;
  }
}
