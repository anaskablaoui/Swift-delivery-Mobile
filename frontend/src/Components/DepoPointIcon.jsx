import React from 'react';
import Svg, { Path } from 'react-native-svg';

const DepotPointIcon = ({
  size = 24,
  color = '#111827',
  strokeWidth = 1.5,
  ...props
}) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" {...props}>
    {/* Map pin */}
    <Path
      d="M12 22s7.5-6.2 7.5-12a7.5 7.5 0 0 0-15 0c0 5.8 7.5 12 7.5 12z"
      stroke={color}
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    {/* Down arrow */}
    <Path
      d="M12 5.8v4.8M9.8 8.4l2.2 2.2 2.2-2.2"
      stroke={color}
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    {/* Tray */}
    <Path
      d="M8.5 11.6v1.8h7v-1.8"
      stroke={color}
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);

export default DepotPointIcon;