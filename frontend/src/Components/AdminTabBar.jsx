import React, { useEffect, useRef } from 'react';
import { Animated } from 'react-native';
import Svg, { Path, Circle, Rect } from 'react-native-svg';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';

// Pages Admin
import Dashboard from '../screen/Admin/Dashboard';
import Orders from '../screen/Admin/Orders';
import Clients from '../screen/Admin/Clients';
import Livreurs from '../screen/Admin/Livreurs';
import ProfileScreen  from '../screen/Admin/ProfileScreen';

// Icône Commandes
const OrdersIcon = ({ color }) => (
  <Svg width={26} height={26} viewBox="0 0 24 24" fill="none">
    <Path
      d="M4 5H6.5L9.5 16.5H18.5"
      stroke={color}
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <Circle
      cx="9"
      cy="18.5"
      r="2.2"
      stroke={color}
      strokeWidth={2}
    />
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

// Icône Accueil
const HomeIcon = ({ color }) => (
  <Svg width={26} height={26} viewBox="0 0 24 24" fill="none">
    <Path
      d="M19 10.5V17.5C19 18.88 17.88 20 16.5 20H7.5C6.12 20 5 18.88 5 17.5V9.5C5 8.85 5.31 8.24 5.83 7.86L10.83 4.22C11.53 3.71 12.47 3.71 13.17 4.22L18.17 7.86"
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

// Icône Clients
const ClientsIcon = ({ color }) => (
  <Svg width={26} height={26} viewBox="0 0 24 24" fill="none">
    <Circle
      cx="9"
      cy="8"
      r="3"
      stroke={color}
      strokeWidth={2}
    />
    <Path
      d="M3 20V18C3 15.5 5.5 14 9 14C12.5 14 15 15.5 15 18V20"
      stroke={color}
      strokeWidth={2}
      strokeLinecap="round"
    />
    <Path
      d="M16 5C20 5 20 11 16 11M18 14C21 15 22 17 22 20"
      stroke={color}
      strokeWidth={2}
      strokeLinecap="round"
    />
  </Svg>
);

// Icône Livreurs
const LivreursIcon = ({ color }) => (
  <Svg width={26} height={26} viewBox="0 0 24 24" fill="none">
    <Rect
      x="2"
      y="5"
      width="13"
      height="12"
      rx="2"
      stroke={color}
      strokeWidth={2}
    />
    <Path
      d="M15 9H19L22 13V17H15"
      stroke={color}
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <Circle
      cx="6"
      cy="18"
      r="2.5"
      stroke={color}
      strokeWidth={2}
    />
    <Circle
      cx="18"
      cy="18"
      r="2.5"
      stroke={color}
      strokeWidth={2}
    />
  </Svg>
);

// Icône Profil
const ProfileIcon = ({ color }) => (
  <Svg width={26} height={26} viewBox="0 0 24 24" fill="none">
    <Circle
      cx="12"
      cy="8"
      r="3.5"
      stroke={color}
      strokeWidth={2}
    />
    <Path
      d="M5.5 19.5C5.5 16.1863 8.41015 13.5 12 13.5C15.5899 13.5 18.5 16.1863 18.5 19.5"
      stroke={color}
      strokeWidth={2}
      strokeLinecap="round"
    />
  </Svg>
);

// Animation des icônes
function AnimatedTabIcon({ Icon, color, focused }) {

  const animation = useRef(
    new Animated.Value(focused ? 1 : 0)
  ).current;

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

export default function AdminTabBar() {
  return (
    <Tab.Navigator
      initialRouteName="Dashboard"
      screenOptions={{
        headerShown: false,

        tabBarActiveTintColor: '#198754',
        tabBarInactiveTintColor: '#6B7280',

        tabBarHideOnKeyboard: true,

        tabBarStyle: {
          backgroundColor: '#FFFFFF',
          borderTopColor: '#E5E7EB',
          borderTopWidth: 1,
          paddingTop: 10,
        },

        tabBarLabelStyle: {
          fontSize: 10,
          fontWeight: '600',
        },
      }}
    >

      {/* Commandes */}
      <Tab.Screen
        name="Orders"
        component={Orders}
        options={{
          tabBarLabel: 'Commandes',
          tabBarIcon: ({ color, focused }) => (
            <AnimatedTabIcon
              Icon={OrdersIcon}
              color={color}
              focused={focused}
            />
          ),
        }}
      />

      {/* Clients */}
      <Tab.Screen
        name="Clients"
        component={Clients}
        options={{
          tabBarLabel: 'Clients',
          tabBarIcon: ({ color, focused }) => (
            <AnimatedTabIcon
              Icon={ClientsIcon}
              color={color}
              focused={focused}
            />
          ),
        }}
      />

      {/* Accueil */}
      <Tab.Screen
        name="Dashboard"
        component={Dashboard}
        options={{
          tabBarLabel: 'Accueil',
          tabBarIcon: ({ color, focused }) => (
            <AnimatedTabIcon
              Icon={HomeIcon}
              color={color}
              focused={focused}
            />
          ),
        }}
      />

      {/* Livreurs */}
      <Tab.Screen
        name="Livreurs"
        component={Livreurs}
        options={{
          tabBarLabel: 'Livreurs',
          tabBarIcon: ({ color, focused }) => (
            <AnimatedTabIcon
              Icon={LivreursIcon}
              color={color}
              focused={focused}
            />
          ),
        }}
      />

      {/* Profil */}
      <Tab.Screen
        name="Profile"
        component={ProfileScreen}
        options={{
          tabBarLabel: 'Profil',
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