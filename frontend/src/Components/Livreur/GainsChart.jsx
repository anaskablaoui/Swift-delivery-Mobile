import React from 'react';
import { View, Text, useWindowDimensions } from 'react-native';
import Svg, { Line, Circle, Polyline, Text as SvgText } from 'react-native-svg';
import { TrendingUp } from 'lucide-react-native';
import { ui, colors } from './theme';

function monthLabel(label) {
  const match = /^(\d{4})-(\d{2})$/.exec(String(label));
  return match ? match[2] + '/' + match[1].slice(-2) : String(label).slice(0, 7);
}

export default function GainsChart({ labels = [], data = [] }) {
  const { width } = useWindowDimensions();
  const w = Math.max(220, Math.min(width - 66, 640));
  const h = 235;
  const values = Array.isArray(data) ? data.map(n => Number.isFinite(Number(n)) ? Number(n) : 0) : [];
  const largest = Math.max(0, ...values);
  const smallest = Math.min(0, ...values);
  const step = Math.max(1, Math.ceil((largest - smallest) / 4));
  const min = Math.floor(smallest / step) * step;
  const max = Math.max(min + 4 * step, Math.ceil(largest / step) * step);
  const left = 48, right = w - 20, top = 15, bottom = h - 32;
  const x = i => values.length === 1 ? (left + right) / 2 : left + i * (right-left)/(values.length-1);
  const y = n => bottom - (n-min)/(max-min)*(bottom-top);
  const ticks = Array.from({length: 5}, (_, i) => min + (max-min)*i/4);
  const labelIndexes = new Set(Array.from({length: Math.min(6, values.length)}, (_, i) =>
    Math.round(i * (values.length-1) / Math.max(1, Math.min(6, values.length)-1))));
  return (
    <View style={[ui.card, { gap: 18 }]}>
      <View style={ui.row}>
        <TrendingUp color={colors.primary} size={25} />
        <Text style={[ui.heading, { flex: 1 }]}>Gains des 12 derniers mois</Text>
      </View>
      {!values.length ? <Text style={ui.muted}>Données indisponibles</Text> :
        <Svg width="100%" height={h} viewBox={`0 0 ${w} ${h}`}>
          {ticks.map((n, i) => <React.Fragment key={i}>
            <Line x1={left} x2={right} y1={y(n)} y2={y(n)} stroke="#E5E7EB" />
            <SvgText x={left-5} y={y(n)+4} textAnchor="end" fontSize={10} fill={colors.muted}>{Number(n.toFixed(1))}</SvgText>
          </React.Fragment>)}
          {values.length > 1 && <Polyline points={values.map((n,i) => `${x(i)},${y(n)}`).join(' ')} fill="none" stroke={colors.primary} strokeWidth={3} strokeLinejoin="round" />}
          {values.map((n,i) => <Circle key={i} cx={x(i)} cy={y(n)} r={3.8} fill={colors.primary} />)}
          {values.map((_,i) => labelIndexes.has(i) && (
            <SvgText key={i} x={x(i)} y={h-9} fontSize={10} textAnchor="middle" fill={colors.muted}>{monthLabel(labels[i] ?? i+1)}</SvgText>
          ))}
        </Svg>}
    </View>
  );
}
