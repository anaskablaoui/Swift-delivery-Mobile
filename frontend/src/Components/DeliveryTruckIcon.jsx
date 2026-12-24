import React from 'react';
import Svg, { Path, Circle } from 'react-native-svg';

const DeliveryTruckIcon = ({
  size = 24,
  color = '#22C55E',
  cabColor = '#15803D',
  wheelColor = '#1F2937',
  windowColor = '#DCFCE7',
  ...props
}) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" {...props}>
    {/* Cargo box */}
    <Path
      d="M2 5.5h11.5a1 1 0 0 1 1 1V17H1V6.5a1 1 0 0 1 1-1z"
      fill={color}
    />
    {/* Cab */}
    <Path
      d="M14.5 9h4.6a1 1 0 0 1 .8.4l2.9 3.8a1 1 0 0 1 .2.6V16a1 1 0 0 1-1 1h-7.5V9z"
      fill={cabColor}
    />
    {/* Window */}
    <Path d="M16.5 10.5h2.3l2 2.7h-4.3v-2.7z" fill={windowColor} />
    {/* Wheels */}
    <Circle cx={6} cy={17.5} r={2.5} fill={wheelColor} />
    <Circle cx={6} cy={17.5} r={1} fill="#FFFFFF" />
    <Circle cx={18} cy={17.5} r={2.5} fill={wheelColor} />
    <Circle cx={18} cy={17.5} r={1} fill="#FFFFFF" />
  </Svg>
);

export default DeliveryTruckIcon;