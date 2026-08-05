import React, { useEffect } from "react";
import { View, Text, Animated } from "react-native";

interface ToastProps {
  message: string;
  visible: boolean;
  onHide: () => void;
  type?: "success" | "error" | "info";
}

export const Toast = ({
  message,
  visible,
  onHide,
  type = "info",
}: ToastProps) => {
  const opacity = React.useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (!visible) return;

    // Restart on a new message so a toast raised mid-animation gets its own run.
    opacity.setValue(0);
    const animation = Animated.sequence([
      Animated.timing(opacity, {
        toValue: 1,
        duration: 300,
        useNativeDriver: true,
      }),
      Animated.delay(2000),
      Animated.timing(opacity, {
        toValue: 0,
        duration: 300,
        useNativeDriver: true,
      }),
    ]);

    animation.start(({ finished }) => {
      if (finished) onHide();
    });

    return () => animation.stop();
  }, [visible, message]);

  if (!visible) return null;

  const getBgColor = () => {
    switch (type) {
      case "success":
        return "bg-green-600";
      case "error":
        return "bg-red-600";
      default:
        return "bg-primary";
    }
  };

  return (
    <Animated.View
      style={{
        opacity,
        transform: [
          {
            translateY: opacity.interpolate({
              inputRange: [0, 1],
              outputRange: [20, 0],
            }),
          },
        ],
      }}
      className={`absolute bottom-24 left-6 right-6 ${getBgColor()} p-4 rounded-xl shadow-lg z-50`}
    >
      <Text className="text-white font-bold text-center">{message}</Text>
    </Animated.View>
  );
};
