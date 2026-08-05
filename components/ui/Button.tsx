import {
  Text,
  TouchableOpacity,
  TouchableOpacityProps,
  ActivityIndicator,
} from "react-native";
import React from "react";

interface ButtonProps extends TouchableOpacityProps {
  title?: string;
  variant?: "primary" | "secondary" | "outline" | "danger";
  isLoading?: boolean;
  children?: React.ReactNode;
}

export const Button = ({
  title,
  variant = "primary",
  isLoading,
  className,
  children,
  ...props
}: ButtonProps) => {
  const getVariantClass = () => {
    switch (variant) {
      case "primary":
        return "bg-primary";
      case "secondary":
        return "bg-surface2";
      case "outline":
        return "border border-border";
      case "danger":
        return "bg-red-600";
      default:
        return "bg-primary";
    }
  };

  const getTextClass = () => {
    switch (variant) {
      case "outline":
        return "text-textPrimary";
      default:
        return "text-white font-semibold";
    }
  };

  const isDisabled = isLoading || props.disabled;

  return (
    <TouchableOpacity
      activeOpacity={0.7}
      {...props}
      disabled={isDisabled}
      className={`h-12 px-6 rounded-xl flex-row items-center justify-center ${getVariantClass()} ${
        isDisabled ? "opacity-50" : ""
      } ${className ?? ""}`}
    >
      {isLoading ? (
        <ActivityIndicator color="white" />
      ) : (
        children || (
          <Text className={`text-base ${getTextClass()}`}>{title}</Text>
        )
      )}
    </TouchableOpacity>
  );
};
