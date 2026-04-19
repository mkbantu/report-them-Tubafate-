import React from "react";
import { View, Text, StyleSheet, TouchableOpacity } from "react-native";
import { colors } from "../lib/colors";
import RiskBadge from "./RiskBadge";

interface Props {
  post: any;
  onPress?: () => void;
}

const scamTypeLabel: Record<string, string> = {
  ROMANCE_SCAM:      "💔 Romance",
  JOB_SCAM:          "💼 Job",
  INVESTMENT_SCAM:   "📈 Investment",
  FAKE_PRODUCT:      "🛒 Fake Product",
  IMPERSONATION:     "🎭 Impersonation",
  LOAN_SCAM:         "💸 Loan",
  SCHOLARSHIP_SCAM:  "🎓 Scholarship",
  OTHER:             "❓ Other",
};

export default function PostCard({ post, onPress }: Props) {
  return (
    <TouchableOpacity style={styles.card} onPress={onPress} activeOpacity={0.85}>
      <View style={styles.row}>
        <View style={styles.flex}>
          <Text style={styles.title} numberOfLines={2}>{post.titleRw}</Text>
          <Text style={styles.subtitle} numberOfLines={1}>{post.titleEn}</Text>
        </View>
        <RiskBadge level={post.riskLevel} />
      </View>

      <Text style={styles.summary} numberOfLines={3}>{post.summaryRw}</Text>

      <View style={styles.meta}>
        <Text style={styles.chip}>{scamTypeLabel[post.scamType] ?? post.scamType}</Text>
        <Text style={styles.chip}>📱 {post.platform}</Text>
        <Text style={styles.chip}>📍 {post.location}</Text>
      </View>

      <View style={styles.footer}>
        <Text style={styles.contact} numberOfLines={1}>📞 {post.contactInfo}</Text>
        <Text style={styles.count}>
          💬 {post._count?.testimonies ?? 0}  👍 {post._count?.votes ?? 0}
        </Text>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.white,
    borderRadius: 14,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: colors.border,
    shadowColor: "#000",
    shadowOpacity: 0.04,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 6,
    elevation: 2,
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    gap: 8,
    marginBottom: 8,
  },
  flex: { flex: 1 },
  title: {
    fontSize: 15,
    fontWeight: "700",
    color: colors.text,
    lineHeight: 20,
  },
  subtitle: {
    fontSize: 12,
    color: colors.textMuted,
    marginTop: 2,
  },
  summary: {
    fontSize: 13,
    color: "#374151",
    lineHeight: 18,
    marginBottom: 10,
  },
  meta: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
    marginBottom: 10,
  },
  chip: {
    fontSize: 11,
    backgroundColor: "#F3F4F6",
    color: "#374151",
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999,
    overflow: "hidden",
  },
  footer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  contact: {
    fontSize: 12,
    color: colors.accent,
    fontFamily: "monospace",
    flex: 1,
  },
  count: {
    fontSize: 11,
    color: colors.textMuted,
  },
});
