import React from 'react';
import Svg, { Path } from 'react-native-svg';

const PickupPointIcon = ({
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
    {/* Parcel outline */}
    <Path
      d="M12 6.2l3.3 1.9v3.8L12 13.8l-3.3-1.9V8.1L12 6.2z"
      stroke={color}
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    {/* Parcel edges */}
    <Path
      d="M8.7 8.1L12 10l3.3-1.9M12 10v3.8"
      stroke={color}
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);

export default PickupPointIcon;