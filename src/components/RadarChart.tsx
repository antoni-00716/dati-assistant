'use client';

import { useEffect, useRef } from 'react';
import * as echarts from 'echarts';

interface RadarChartProps {
  scores: { D1: number; D2: number; D3: number; D4: number; D5?: number; D6?: number };
  stage: 'free' | 'full';
}

const FREE_INDICATORS = [
  { name: '数据资产丰度', max: 100 },
  { name: '数据质量情况', max: 100 },
  { name: '数据应用深度', max: 100 },
  { name: '目标行动意愿', max: 100 },
];

const FULL_INDICATORS = [
  { name: '数据资产丰度', max: 100 },
  { name: '数据质量情况', max: 100 },
  { name: '数据应用深度', max: 100 },
  { name: '目标行动意愿', max: 100 },
  { name: '安全合规能力', max: 100 },
  { name: '趋势机遇洞察', max: 100 },
];

export default function RadarChart({ scores, stage }: RadarChartProps) {
  const chartRef = useRef<HTMLDivElement>(null);
  const chartInstance = useRef<echarts.ECharts | null>(null);

  useEffect(() => {
    if (!chartRef.current) return;

    const chart = echarts.init(chartRef.current);
    chartInstance.current = chart;

    const indicators = stage === 'free' ? FREE_INDICATORS : FULL_INDICATORS;
    const values = stage === 'free'
      ? [scores.D1, scores.D2, scores.D3, scores.D4]
      : [scores.D1, scores.D2, scores.D3, scores.D4, scores.D5 || 0, scores.D6 || 0];

    const option: echarts.EChartsOption = {
      radar: {
        indicator: indicators,
        shape: 'polygon',
        splitNumber: 4,
        axisName: {
          color: '#B0C4DE',
          fontSize: 12,
          formatter: (name: string) => {
            // 换行处理长文本
            return name.length > 5 ? name.substring(0, 4) + '\n' + name.substring(4) : name;
          },
        },
        splitLine: {
          lineStyle: {
            color: 'rgba(255, 255, 255, 0.1)',
          },
        },
        splitArea: {
          show: true,
          areaStyle: {
            color: ['rgba(0, 229, 255, 0.02)', 'rgba(0, 229, 255, 0.04)', 'rgba(0, 229, 255, 0.06)', 'rgba(0, 229, 255, 0.08)'],
          },
        },
        axisLine: {
          lineStyle: {
            color: 'rgba(255, 255, 255, 0.1)',
          },
        },
      },
      series: [
        {
          type: 'radar',
          data: [
            {
              value: values,
              name: '您的得分',
              areaStyle: {
                color: new echarts.graphic.RadialGradient(0.5, 0.5, 1, [
                  { offset: 0, color: 'rgba(0, 229, 255, 0.4)' },
                  { offset: 1, color: 'rgba(0, 229, 255, 0.05)' },
                ]),
              },
              lineStyle: {
                color: '#00E5FF',
                width: 2,
              },
              itemStyle: {
                color: '#00E5FF',
              },
              label: {
                show: true,
                formatter: '{c}',
                color: '#00E5FF',
                fontSize: 12,
              },
            },
          ],
        },
      ],
    };

    chart.setOption(option);

    const handleResize = () => chart.resize();
    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      chart.dispose();
    };
  }, [scores, stage]);

  return <div ref={chartRef} style={{ width: '100%', height: '100%', minHeight: '280px' }} />;
}
