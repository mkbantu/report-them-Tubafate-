import React from "react";
import {
  View, Text, StyleSheet, ScrollView,
  TouchableOpacity, StatusBar, Linking,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { colors } from "../lib/colors";

const STEPS = [
  { icon: "📝", title: "Tanga raporo", sub: "Submit a report", desc: "Sobanura ibyo wariyeho mu ibanga. Explain what happened privately." },
  { icon: "🔍", title: "Bapima", sub: "We verify", desc: "Abagenzuzi bareba raporo yawe mbere yo gutangaza. Moderators review before publishing." },
  { icon: "📢", title: "Babitangaza", sub: "Published", desc: "Abantu bose bareba ko uwo muntu ari umunyerere. Warning goes public." },
  { icon: "🛡️", title: "Tugabanuka", sub: "Community stays safe", desc: "Abandi bantu barinda ubujura. Others avoid the scam." },
];

const STATS = [
  { icon: "🚨", val: "500+", label: "Scammers reported" },
  { icon: "👥", val: "2K+",  label: "Community members" },
  { icon: "🛡️", val: "98%",  label: "Verified reports" },
];

interface Props {
  navigation: any;
}

export default function HomeScreen({ navigation }: Props) {
  return (
    <SafeAreaView style={styles.safe} edges={["top"]}>
      <StatusBar barStyle="light-content" backgroundColor={colors.primary} />
      <ScrollView showsVerticalScrollIndicator={false}>

        {/* Hero */}
        <View style={styles.hero}>
          <Text style={styles.logo}>🛡️ Bamufate</Text>
          <Text style={styles.heroTitle}>Barinda Abandi / Protect Others</Text>
          <Text style={styles.heroSub}>
            Reba niba uwo ukoresha intambwe zose ze ni umunyerere.{"\n"}
            Check if someone is a known scammer in Rwanda.
          </Text>
          <View style={styles.heroBtns}>
            <TouchableOpacity
              style={[styles.btn, styles.btnWhite]}
              onPress={() => navigation.navigate("Feed")}
            >
              <Text style={styles.btnWhiteText}>🔍 Browse Feed</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.btn, styles.btnAccent]}
              onPress={() => navigation.navigate("Report")}
            >
              <Text style={styles.btnWhiteText}>📝 Report Scammer</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Stats bar */}
        <View style={styles.statsRow}>
          {STATS.map(s => (
            <View key={s.label} style={styles.statItem}>
              <Text style={styles.statIcon}>{s.icon}</Text>
              <Text style={styles.statVal}>{s.val}</Text>
              <Text style={styles.statLabel}>{s.label}</Text>
            </View>
          ))}
        </View>

        {/* How it works */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Uko bikorwa / How It Works</Text>
          <View style={styles.steps}>
            {STEPS.map((step, i) => (
              <View key={i} style={styles.step}>
                <View style={styles.stepIconBox}>
                  <Text style={styles.stepIcon}>{step.icon}</Text>
                </View>
                <View style={styles.stepText}>
                  <Text style={styles.stepTitle}>{step.title} · <Text style={styles.stepSub}>{step.sub}</Text></Text>
                  <Text style={styles.stepDesc}>{step.desc}</Text>
                </View>
              </View>
            ))}
          </View>
        </View>

        {/* Privacy banner */}
        <View style={styles.privacyBanner}>
          <Text style={styles.privacyIcon}>🔒</Text>
          <View style={{ flex: 1 }}>
            <Text style={styles.privacyTitle}>Ibanga ryawe ririndwa / Your identity is protected</Text>
            <Text style={styles.privacyText}>
              Amazina yawe ntazigera agaragara. We never reveal who submitted a report.
            </Text>
          </View>
        </View>

        {/* Footer */}
        <View style={styles.footer}>
          <Text style={styles.footerText}>© 2025 Bamufate · Made in Rwanda 🇷🇼</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.primary },
  hero: {
    backgroundColor: colors.primary,
    paddingHorizontal: 24,
    paddingTop: 16,
    paddingBottom: 32,
    alignItems: "center",
  },
  logo: { fontSize: 28, color: "#fff", fontWeight: "900", marginBottom: 8 },
  heroTitle: { fontSize: 22, color: "#fff", fontWeight: "800", textAlign: "center", marginBottom: 10 },
  heroSub: { fontSize: 14, color: "#BFD0E8", textAlign: "center", lineHeight: 20, marginBottom: 24 },
  heroBtns: { flexDirection: "row", gap: 12 },
  btn: { paddingHorizontal: 20, paddingVertical: 12, borderRadius: 12, alignItems: "center" },
  btnWhite: { backgroundColor: "#fff" },
  btnAccent: { backgroundColor: colors.accent },
  btnWhiteText: { fontSize: 14, fontWeight: "700", color: colors.primary },

  statsRow: {
    flexDirection: "row",
    backgroundColor: "#fff",
    paddingVertical: 20,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderColor: colors.border,
  },
  statItem: { flex: 1, alignItems: "center" },
  statIcon: { fontSize: 20, marginBottom: 4 },
  statVal: { fontSize: 20, fontWeight: "800", color: colors.primary },
  statLabel: { fontSize: 10, color: colors.textMuted, textAlign: "center" },

  section: { backgroundColor: colors.bg, padding: 20 },
  sectionTitle: { fontSize: 18, fontWeight: "800", color: colors.primary, marginBottom: 16 },
  steps: { gap: 16 },
  step: { flexDirection: "row", gap: 12 },
  stepIconBox: {
    width: 44, height: 44, borderRadius: 22,
    backgroundColor: "#E8EEF7", alignItems: "center", justifyContent: "center",
  },
  stepIcon: { fontSize: 20 },
  stepText: { flex: 1 },
  stepTitle: { fontSize: 14, fontWeight: "700", color: colors.text, marginBottom: 2 },
  stepSub: { fontWeight: "400", color: colors.textMuted },
  stepDesc: { fontSize: 12, color: "#4B5563", lineHeight: 17 },

  privacyBanner: {
    flexDirection: "row",
    gap: 12,
    backgroundColor: "#EFF6FF",
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: "#BFDBFE",
    padding: 20,
    alignItems: "flex-start",
  },
  privacyIcon: { fontSize: 28, marginTop: 2 },
  privacyTitle: { fontSize: 14, fontWeight: "700", color: colors.primary, marginBottom: 4 },
  privacyText: { fontSize: 12, color: "#1E40AF", lineHeight: 17 },

  footer: { padding: 20, alignItems: "center", backgroundColor: colors.bg },
  footerText: { fontSize: 12, color: colors.textMuted },
});
