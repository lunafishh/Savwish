import React, {useEffect, useRef} from 'react';
import {
  CategoryScale,
  Chart,
  Filler,
  LinearScale,
  LineController,
  LineElement,
  PointElement,
  Tooltip,
} from 'chart.js';
import type {AppTheme, HistoryPoint} from '../types';

Chart.register(
  LineController,
  LineElement,
  PointElement,
  LinearScale,
  CategoryScale,
  Filler,
  Tooltip,
);

interface SavingsChartProps {
  history: HistoryPoint[];
  effectiveGoal: number;
  theme: AppTheme;
  wishesLabel: string;
  goalLabel: string;
}

export const SavingsChart: React.FC<SavingsChartProps> = ({
  history,
  effectiveGoal,
  theme,
  wishesLabel,
  goalLabel,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const chartRef = useRef<Chart<'line'> | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const isDark = theme === 'dark';
    const accentLine = isDark ? '#4ADE80' : '#15803D';
    const accentFill = isDark ? 'rgba(74, 222, 128, 0.14)' : 'rgba(21, 128, 61, 0.12)';
    const goalLine = isDark ? 'rgba(251, 191, 36, 0.78)' : 'rgba(217, 119, 6, 0.8)';
    const tickColor = isDark ? '#94A3B8' : '#5B677B';
    const gridColor = isDark ? 'rgba(255, 255, 255, 0.06)' : 'rgba(15, 23, 42, 0.06)';
    const tooltipBg = isDark ? 'rgba(11, 15, 23, 0.92)' : 'rgba(255, 255, 255, 0.95)';
    const tooltipText = isDark ? '#F1F5F9' : '#0F172A';
    const tooltipBorder = isDark ? 'rgba(255, 255, 255, 0.1)' : 'rgba(15, 23, 42, 0.09)';

    const labels = history.length > 0 ? history.map((h) => h.date) : ['00:00'];
    const dataWishes = history.length > 0 ? history.map((h) => h.wishes) : [0];
    const targetData = new Array(labels.length).fill(effectiveGoal || 180);

    if (chartRef.current) {
      const chart = chartRef.current;
      chart.data.labels = labels;
      chart.data.datasets[0].label = wishesLabel;
      chart.data.datasets[0].data = dataWishes;
      chart.data.datasets[0].borderColor = accentLine;
      chart.data.datasets[0].backgroundColor = accentFill;
      chart.data.datasets[0].pointBackgroundColor = accentLine;

      chart.data.datasets[1].label = goalLabel;
      chart.data.datasets[1].data = targetData;
      chart.data.datasets[1].borderColor = goalLine;

      if (chart.options.plugins?.tooltip) {
        chart.options.plugins.tooltip.backgroundColor = tooltipBg;
        chart.options.plugins.tooltip.titleColor = tooltipText;
        chart.options.plugins.tooltip.bodyColor = accentLine;
        chart.options.plugins.tooltip.borderColor = tooltipBorder;
      }
      if (chart.options.scales?.x?.ticks) {
        chart.options.scales.x.ticks.color = tickColor;
      }
      if (chart.options.scales?.y?.ticks) {
        chart.options.scales.y.ticks.color = tickColor;
      }
      if (chart.options.scales?.y?.grid) {
        chart.options.scales.y.grid.color = gridColor;
      }
      chart.update('none');
      return;
    }

    chartRef.current = new Chart(ctx, {
      type: 'line',
      data: {
        labels,
        datasets: [
          {
            label: wishesLabel,
            data: dataWishes,
            borderColor: accentLine,
            backgroundColor: accentFill,
            fill: true,
            tension: 0.36,
            borderWidth: 2.5,
            pointRadius: 3.5,
            pointHoverRadius: 6,
            pointBackgroundColor: accentLine,
            pointBorderWidth: 0,
          },
          {
            label: goalLabel,
            data: targetData,
            borderColor: goalLine,
            borderDash: [5, 5],
            fill: false,
            tension: 0,
            borderWidth: 1.75,
            pointRadius: 0,
            pointHoverRadius: 0,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        interaction: {
          mode: 'index',
          intersect: false,
        },
        plugins: {
          legend: {display: false},
          tooltip: {
            backgroundColor: tooltipBg,
            titleColor: tooltipText,
            bodyColor: accentLine,
            borderColor: tooltipBorder,
            borderWidth: 1,
            padding: 10,
            cornerRadius: 12,
            titleFont: {
              family: 'JetBrains Mono, monospace',
              size: 11,
              weight: 'normal',
            },
            bodyFont: {
              family: 'Manrope, sans-serif',
              size: 12,
              weight: 'bold',
            },
            displayColors: true,
            boxWidth: 8,
            boxHeight: 8,
            usePointStyle: true,
          },
        },
        scales: {
          x: {
            grid: {display: false},
            border: {display: false},
            ticks: {
              color: tickColor,
              font: {
                family: 'JetBrains Mono, monospace',
                size: 10,
              },
              maxRotation: 0,
              autoSkip: true,
              maxTicksLimit: 6,
            },
          },
          y: {
            beginAtZero: true,
            border: {display: false},
            grid: {color: gridColor},
            ticks: {
              color: tickColor,
              font: {
                family: 'JetBrains Mono, monospace',
                size: 10,
              },
              precision: 0,
              maxTicksLimit: 5,
            },
          },
        },
      },
    });
  }, [history, effectiveGoal, theme, wishesLabel, goalLabel]);

  useEffect(() => {
    return () => {
      chartRef.current?.destroy();
      chartRef.current = null;
    };
  }, []);

  return (
    <div className="relative h-48 sm:h-56 w-full">
      <canvas ref={canvasRef} />
    </div>
  );
};
