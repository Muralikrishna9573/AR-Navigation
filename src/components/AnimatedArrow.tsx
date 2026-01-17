import React, { useEffect, useRef } from 'react';
import { Animated, StyleSheet, ViewStyle } from 'react-native';

interface AnimatedArrowProps {
  /**
   * Angle in degrees to rotate the arrow (0-360)
   */
  angle: number;
  /**
   * Size of the arrow in pixels
   */
  size?: number;
  /**
   * Color of the arrow
   */
  color?: string;
  /**
   * Animation duration in milliseconds
   */
  duration?: number;
  /**
   * Additional container styles
   */
  style?: ViewStyle;
  /**
   * Text content for the arrow symbol
   */
  symbol?: string;
}

/**
 * Reusable animated arrow component with smooth rotation
 * Rotates smoothly to target angle with configurable animation duration
 */
export const AnimatedArrow: React.FC<AnimatedArrowProps> = ({
  angle,
  size = 80,
  color = '#FFF',
  duration = 300,
  style,
  symbol = '▲',
}) => {
  const rotateValue = useRef(new Animated.Value(0)).current;
  const lastAngleRef = useRef(0);

  useEffect(() => {
    // Calculate the shortest rotation path
    let targetAngle = angle;
    const diff = targetAngle - lastAngleRef.current;

    // Normalize angles to find shortest path
    if (diff > 180) {
      targetAngle -= 360;
    } else if (diff < -180) {
      targetAngle += 360;
    }

    lastAngleRef.current = targetAngle;

    // Animate to the target angle
    Animated.timing(rotateValue, {
      toValue: targetAngle,
      duration,
      useNativeDriver: true,
    }).start();
  }, [angle, duration]);

  const rotation = rotateValue.interpolate({
    inputRange: [-360, 0, 360],
    outputRange: ['-360deg', '0deg', '360deg'],
  });

  return (
    <Animated.Text
      style={[
        styles.arrow,
        {
          fontSize: size,
          color,
          transform: [{ rotate: rotation }],
        },
        style,
      ]}
    >
      {symbol}
    </Animated.Text>
  );
};

const styles = StyleSheet.create({
  arrow: {
    textShadowColor: 'rgba(0, 0, 0, 0.8)',
    textShadowOffset: { width: 2, height: 2 },
    textShadowRadius: 4,
  },
});

export default AnimatedArrow;
