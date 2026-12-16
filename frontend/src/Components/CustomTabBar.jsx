import React, { useEffect, useRef } from 'react';
import { Animated } from 'react-native';
import Svg, { Path, Circle, Rect } from 'react-native-svg';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import ProfileScreen from '../screen/Client/ProfileScreen';
import HomeScreen from '../screen/Client/HomeScreen';
import DeliveryInformationScreen from '../screen/Client/DeliveryInformationScreen';

// Custom minimal icons matching your second screenshot
const OrdersIcon = ({ color }) => (
  <Svg width={26} height={26} viewBox="0 0 24 24" fill="none">
    <Path
      d="M4 5H6.5L9.5 16.5H18.5"
      stroke={color}
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <Circle cx="9" cy="18.5" r="2.2" stroke={color} strokeWidth={2} />
    <Rect
      x="9.5"
      y="6.5"
      width="7.5"
      height="7.5"
      rx="1.8"
      transform="rotate(-14 9.5 6.5)"
      stroke={color}
      strokeWidth={2}
    />
  </Svg>
);

const HomeIcon = ({ color }) => (
  <Svg width={26} height={26} viewBox="0 0 24 24" fill="none">
    <Path
      d="M19 10.5V17.5C19 18.8807 17.8807 20 16.5 20H7.5C6.11929 20 5 18.8807 5 17.5V9.5C5 8.85 5.31 8.24 5.83 7.86L10.83 4.22C11.53 3.71 12.47 3.71 13.17 4.22L18.17 7.86"
      stroke={color}
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <Path
      d="M9.5 16H14.5"
      stroke={color}
      strokeWidth={2}
      strokeLinecap="round"
    />
  </Svg>
);

const ProfileIcon = ({ color }) => (
  <Svg width={26} height={26} viewBox="0 0 24 24" fill="none">
    <Circle cx="12" cy="8" r="3.5" stroke={color} strokeWidth={2} />
    <Path
      d="M5.5 19.5C5.5 16.1863 8.41015 13.5 12 13.5C15.5899 13.5 18.5 16.1863 18.5 19.5"
      stroke={color}
      strokeWidth={2}
      strokeLinecap="round"
    />
  </Svg>
);

function AnimatedTabIcon({ Icon, color, focused }) {
  const animation = useRef(new Animated.Value(focused ? 1 : 0)).current;

  useEffect(() => {
    Animated.spring(animation, {
      toValue: focused ? 1 : 0,
      useNativeDriver: true,
      tension: 180,
      friction: 14,
    }).start();
  }, [animation, focused]);

  return (
    <Animated.View
      style={{
        transform: [
          {
            translateY: animation.interpolate({
              inputRange: [0, 1],
              outputRange: [0, -6],
            }),
          },
          {
            scale: animation.interpolate({
              inputRange: [0, 1],
              outputRange: [1, 1.15],
            }),
          },
        ],
      }}
    >
      <Icon color={color} />
    </Animated.View>
  );
}

const Tab = createBottomTabNavigator();
export default function CustomTabBar() {
  return (
    <Tab.Navigator>
      <Tab.Screen
        name="home"
        component={HomeScreen}
        options={{
          tabBarIcon: ({ color, focused }) => (
            <AnimatedTabIcon Icon={HomeIcon} color={color} focused={focused} />
          ),
        }}
      />
      <Tab.Screen
        name="commandes"
        component={DeliveryInformationScreen}
        options={{
          tabBarIcon: ({ color, focused }) => (
            <AnimatedTabIcon
              Icon={OrdersIcon}
              color={color}
              focused={focused}
            />
          ),
        }}
      />
      <Tab.Screen
        name="profile"
        component={ProfileScreen}
        options={{
          tabBarIcon: ({ color, focused }) => (
            <AnimatedTabIcon
              Icon={ProfileIcon}
              color={color}
              focused={focused}
            />
          ),
        }}
      />
    </Tab.Navigator>
  );
}