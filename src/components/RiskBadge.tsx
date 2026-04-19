import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { riskColors } from "../lib/colors";

interface Props {
  level: string;
  score?: number;
}

const riskLabel: Record<string, string> = {
  low:      "🟢 Low",
  medium:   "🟡 Medium",
  high:     "🟠 High",
  critical: "🔴 Critical",
};

export default function RiskBadge({ level, score }: Props) {
  const color = riskColors[level] ?? "#8E8E93";
  return (
    <View style={[styles.badge, { borderColor: color, backgroundColor: color + "15" }]}>
      <Text style={[styles.text, { color }]}>
        {riskLabel[level] ?? level}
        {score !== undefined ? ` · ${score.toFixed(1)}` : ""}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    borderWidth: 1,
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 3,
    alignSelf: "flex-start",
  },
  text: {
    fontSize: 11,
    fontWeight: "700",
  },
});
