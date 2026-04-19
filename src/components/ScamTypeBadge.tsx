import React from "react";
import { View, Text, StyleSheet } from "react-native";

const scamMeta: Record<string, { label: string; bg: string; color: string }> = {
  ROMANCE_SCAM:     { label: "💔 Romance",     bg: "#FEE2E2", color: "#B91C1C" },
  JOB_SCAM:         { label: "💼 Job",          bg: "#FEF9C3", color: "#92400E" },
  INVESTMENT_SCAM:  { label: "📈 Investment",   bg: "#D1FAE5", color: "#065F46" },
  FAKE_PRODUCT:     { label: "🛒 Fake Product", bg: "#E0E7FF", color: "#3730A3" },
  IMPERSONATION:    { label: "🎭 Impersonation",bg: "#F3E8FF", color: "#6B21A8" },
  LOAN_SCAM:        { label: "💸 Loan",         bg: "#FFEDD5", color: "#9A3412" },
  SCHOLARSHIP_SCAM: { label: "🎓 Scholarship",  bg: "#CFFAFE", color: "#155E75" },
  OTHER:            { label: "❓ Other",         bg: "#F3F4F6", color: "#374151" },
};

export default function ScamTypeBadge({ type }: { type: string }) {
  const meta = scamMeta[type] ?? scamMeta.OTHER;
  return (
    <View style={[styles.badge, { backgroundColor: meta.bg }]}>
      <Text style={[styles.text, { color: meta.color }]}>{meta.label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 3,
    alignSelf: "flex-start",
  },
  text: { fontSize: 11, fontWeight: "700" },
});
