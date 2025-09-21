import React, { useEffect, useRef } from 'react';
import {
  View,
  Animated,
  StyleSheet,
} from 'react-native';

export const TypingIndicator: React.FC = () => {
  const dot1 = useRef(new Animated.Value(0)).current;
  const dot2 = useRef(new Animated.Value(0)).current;
  const dot3 = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const animateDot = (dot: Animated.Value, delay: number) => {
      return Animated.loop(
        Animated.sequence([
          Animated.delay(delay),
          Animated.timing(dot, {
            toValue: 1,
            duration: 500,
            useNativeDriver: true,
          }),
          Animated.timing(dot, {
            toValue: 0,
            duration: 500,
            useNativeDriver: true,
          }),
        ])
      );
    };

    const animation1 = animateDot(dot1, 0);
    const animation2 = animateDot(dot2, 200);
    const animation3 = animateDot(dot3, 400);

    animation1.start();
    animation2.start();
    animation3.start();

    return () => {
      animation1.stop();
      animation2.stop();
      animation3.stop();
    };
  }, []);

  return (
    <View style={styles.container}>
      <View style={styles.typingBubble}>
        <Animated.View style={[
          styles.dot,
          {
            opacity: dot1,
            transform: [{
              scale: dot1.interpolate({
                inputRange: [0, 1],
                outputRange: [1, 1.2],
              }),
            }],
          },
        ]} />
        <Animated.View style={[
          styles.dot,
          {
            opacity: dot2,
            transform: [{
              scale: dot2.interpolate({
                inputRange: [0, 1],
                outputRange: [1, 1.2],
              }),
            }],
          },
        ]} />
        <Animated.View style={[
          styles.dot,
          {
            opacity: dot3,
            transform: [{
              scale: dot3.interpolate({
                inputRange: [0, 1],
                outputRange: [1, 1.2],
              }),
            }],
          },
        ]} />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'flex-start',
  },
  typingBubble: {
    backgroundColor: '#E9E9EB',
    borderRadius: 18,
    borderBottomLeftRadius: 4,
    paddingHorizontal: 16,
    paddingVertical: 12,
    flexDirection: 'row',
    alignItems: 'center',
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#999',
    marginHorizontal: 2,
  },
});