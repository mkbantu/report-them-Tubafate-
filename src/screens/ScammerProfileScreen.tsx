import React, { useEffect, useState } from "react";
import {
  View, Text, StyleSheet, ScrollView, ActivityIndicator,
  TouchableOpacity, TextInput, Alert,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { fetchScammer, submitTestimony } from "../lib/api";
import { colors, riskColors } from "../lib/colors";
import RiskBadge from "../components/RiskBadge";
import ScamTypeBadge from "../components/ScamTypeBadge";

interface Props {
  route: { params: { id: string } };
  navigation: any;
}

export default function ScammerProfileScreen({ route, navigation }: Props) {
  const { id } = route.params;
  const [scammer, setScammer] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState<string | null>(null);

  // Testimony form
  const [openPost, setOpenPost]   = useState<string | null>(null);
  const [storyRw, setStoryRw]     = useState("");
  const [storyEn, setStoryEn]     = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchScammer(id)
      .then(setScammer)
      .catch((e: any) => setError(e.message))
      .finally(() => setLoading(false));
  }, [id]);

  async function sendTestimony(postId: string) {
    if (!storyRw && !storyEn) return Alert.alert("Andika inkuru yawe / Write your story");
    setSubmitting(true);
    try {
      await submitTestimony({ postId, storyRw: storyRw || undefined, storyEn: storyEn || undefined });
      Alert.alert("Murakoze! / Thank you!", "Inkuru yawe izasuzumwa. Your testimony will be reviewed.");
      setOpenPost(null);
      setStoryRw("");
      setStoryEn("");
    } catch (e: any) {
      Alert.alert("Error", e.message);
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) return (
    <SafeAreaView style={styles.safe} edges={["top"]}>
      <View style={styles.center}><ActivityIndicator size="large" color={colors.primary} /></View>
    </SafeAreaView>
  );

  if (error || !scammer) return (
    <SafeAreaView style={styles.safe} edges={["top"]}>
      <View style={styles.center}>
        <Text style={{ fontSize: 40, marginBottom: 12 }}>😕</Text>
        <Text style={styles.errorText}>{error ?? "Profile not found"}</Text>
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
          <Text style={styles.backBtnText}>← Go back</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );

  const allTestimonies = (scammer.posts ?? []).flatMap((p: any) => p.testimonies ?? []);

  return (
    <SafeAreaView style={styles.safe} edges={["top"]}>
      {/* Custom back header */}
      <View style={styles.navBar}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backTouch}>
          <Text style={styles.backArrow}>← Back</Text>
        </TouchableOpacity>
        <Text style={styles.navTitle} numberOfLines={1}>{scammer.canonicalName}</Text>
        <View style={{ width: 60 }} />
      </View>

      <ScrollView style={styles.scroll} showsVerticalScrollIndicator={false}>
        {/* Profile card */}
        <View style={styles.profileCard}>
          <View style={styles.profileTop}>
            <View style={{ flex: 1 }}>
              <Text style={styles.name}>{scammer.canonicalName}</Text>
              {scammer.knownAliases?.length > 0 && (
                <Text style={styles.aliases}>aka {scammer.knownAliases.join(", ")}</Text>
              )}
            </View>
            <RiskBadge level={scammer.riskLevel} score={Number(scammer.riskScore)} />
          </View>

          {/* Stats */}
          <View style={styles.statsRow}>
            {[
              { n: scammer.totalPosts,         label: "Posts" },
              { n: allTestimonies.length,       label: "Testimonies" },
              { n: scammer.knownContacts?.length ?? 0, label: "Contacts" },
            ].map(({ n, label }) => (
              <View key={label} style={styles.statItem}>
                <Text style={styles.statNum}>{n}</Text>
                <Text style={styles.statLabel}>{label}</Text>
              </View>
            ))}
          </View>

          {/* Known contacts warning */}
          {scammer.knownContacts?.length > 0 && (
            <View style={styles.contactBox}>
              <Text style={styles.contactWarning}>⚠️ Witonde / Be careful — known contacts:</Text>
              <View style={styles.contactChips}>
                {scammer.knownContacts.map((c: string) => (
                  <Text key={c} style={styles.contactChip}>{c}</Text>
                ))}
              </View>
            </View>
          )}
        </View>

        {/* Posts */}
        <Text style={styles.sectionTitle}>
          Amakuru ({(scammer.posts ?? []).length}) — Reports
        </Text>

        {(scammer.posts ?? []).map((post: any) => (
          <View key={post.id} style={styles.postCard}>
            <View style={styles.postTop}>
              <Text style={styles.postTitle} numberOfLines={2}>{post.titleRw}</Text>
              <ScamTypeBadge type={post.scamType} />
            </View>
            <Text style={styles.postSummary}>{post.summaryRw}</Text>
            <Text style={styles.postMeta}>
              {post.platform} · {post.location} · {post.publishedAt ? new Date(post.publishedAt).toLocaleDateString() : ""}
            </Text>

            {/* Testimonies */}
            {(post.testimonies ?? []).length > 0 && (
              <View style={styles.testimoniesBox}>
                <Text style={styles.testimonyHeader}>
                  Nabibayeho nanjye — Testimonies ({post.testimonies.length})
                </Text>
                {post.testimonies.map((t: any) => (
                  <View key={t.id} style={styles.testimony}>
                    <Text style={styles.testimonyText}>{t.storyRw || t.storyEn}</Text>
                    {t.incidentDate && (
                      <Text style={styles.testimonyDate}>{new Date(t.incidentDate).toLocaleDateString()}</Text>
                    )}
                  </View>
                ))}
              </View>
            )}

            {/* Add testimony button */}
            {openPost === post.id ? (
              <View style={styles.testimonyForm}>
                <Text style={styles.formLabel}>Sobanura mu Kinyarwanda (optional)</Text>
                <TextInput
                  style={styles.input}
                  multiline
                  numberOfLines={3}
                  value={storyRw}
                  onChangeText={setStoryRw}
                  placeholder="Sobanura ibyo wariyeho..."
                  placeholderTextColor={colors.textMuted}
                />
                <Text style={styles.formLabel}>Describe in English (optional)</Text>
                <TextInput
                  style={styles.input}
                  multiline
                  numberOfLines={3}
                  value={storyEn}
                  onChangeText={setStoryEn}
                  placeholder="Describe what happened to you..."
                  placeholderTextColor={colors.textMuted}
                />
                <View style={styles.formBtns}>
                  <TouchableOpacity
                    style={[styles.formBtn, styles.formBtnPrimary]}
                    onPress={() => sendTestimony(post.id)}
                    disabled={submitting}
                  >
                    <Text style={styles.formBtnText}>
                      {submitting ? "Sending..." : "Send testimony"}
                    </Text>
                  </TouchableOpacity>
                  <TouchableOpacity onPress={() => setOpenPost(null)}>
                    <Text style={{ color: colors.textMuted, fontSize: 14 }}>Cancel</Text>
                  </TouchableOpacity>
                </View>
              </View>
            ) : (
              <TouchableOpacity
                style={styles.addTestimonyBtn}
                onPress={() => { setOpenPost(post.id); setStoryRw(""); setStoryEn(""); }}
              >
                <Text style={styles.addTestimonyText}>+ Nabibayeho nanjye / I experienced this too</Text>
              </TouchableOpacity>
            )}
          </View>
        ))}

        <View style={{ height: 40 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  scroll: { flex: 1 },
  center: { flex: 1, alignItems: "center", justifyContent: "center", padding: 40 },
  errorText: { fontSize: 14, color: colors.textMuted, textAlign: "center", marginBottom: 16 },
  backBtn: { backgroundColor: colors.primary, paddingHorizontal: 20, paddingVertical: 10, borderRadius: 10 },
  backBtnText: { color: "#fff", fontWeight: "700" },

  navBar: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.primary,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  backTouch: { width: 60 },
  backArrow: { color: "#fff", fontSize: 14, fontWeight: "600" },
  navTitle: { flex: 1, color: "#fff", fontSize: 16, fontWeight: "700", textAlign: "center" },

  profileCard: {
    backgroundColor: "#fff",
    margin: 14,
    borderRadius: 16,
    padding: 18,
    borderWidth: 1,
    borderColor: colors.border,
  },
  profileTop: { flexDirection: "row", justifyContent: "space-between", gap: 8, marginBottom: 16 },
  name: { fontSize: 20, fontWeight: "800", color: colors.primary },
  aliases: { fontSize: 12, color: colors.textMuted, marginTop: 2 },

  statsRow: { flexDirection: "row", marginBottom: 14 },
  statItem: { flex: 1, alignItems: "center" },
  statNum: { fontSize: 22, fontWeight: "800", color: colors.primary },
  statLabel: { fontSize: 11, color: colors.textMuted },

  contactBox: { backgroundColor: "#FEF2F2", borderRadius: 10, padding: 12, borderWidth: 1, borderColor: "#FECACA" },
  contactWarning: { fontSize: 12, fontWeight: "700", color: "#B91C1C", marginBottom: 8 },
  contactChips: { flexDirection: "row", flexWrap: "wrap", gap: 6 },
  contactChip: {
    fontFamily: "monospace",
    fontSize: 12,
    backgroundColor: "#fff",
    color: "#B91C1C",
    borderWidth: 1,
    borderColor: "#FECACA",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
  },

  sectionTitle: {
    fontSize: 16,
    fontWeight: "800",
    color: colors.primary,
    paddingHorizontal: 14,
    marginBottom: 8,
  },

  postCard: {
    backgroundColor: "#fff",
    marginHorizontal: 14,
    marginBottom: 12,
    borderRadius: 14,
    padding: 16,
    borderWidth: 1,
    borderColor: colors.border,
  },
  postTop: { flexDirection: "row", justifyContent: "space-between", gap: 8, marginBottom: 8 },
  postTitle: { flex: 1, fontSize: 14, fontWeight: "700", color: colors.text },
  postSummary: { fontSize: 13, color: "#4B5563", lineHeight: 18, marginBottom: 8 },
  postMeta: { fontSize: 11, color: colors.textMuted, marginBottom: 12 },

  testimoniesBox: { backgroundColor: "#EFF6FF", borderRadius: 10, padding: 12, marginBottom: 12 },
  testimonyHeader: { fontSize: 11, fontWeight: "700", color: "#1D4ED8", marginBottom: 8, textTransform: "uppercase" },
  testimony: { backgroundColor: "#fff", borderRadius: 8, padding: 10, marginBottom: 6 },
  testimonyText: { fontSize: 13, color: "#374151", lineHeight: 18 },
  testimonyDate: { fontSize: 11, color: colors.textMuted, marginTop: 4 },

  addTestimonyBtn: {
    borderWidth: 1,
    borderColor: colors.primary,
    borderRadius: 10,
    paddingVertical: 10,
    alignItems: "center",
  },
  addTestimonyText: { fontSize: 13, color: colors.primary, fontWeight: "600" },

  testimonyForm: { marginTop: 4 },
  formLabel: { fontSize: 11, fontWeight: "700", color: "#6B7280", textTransform: "uppercase", marginBottom: 4 },
  input: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 10,
    padding: 10,
    fontSize: 13,
    color: colors.text,
    textAlignVertical: "top",
    marginBottom: 10,
  },
  formBtns: { flexDirection: "row", alignItems: "center", gap: 14 },
  formBtn: { flex: 1, paddingVertical: 11, borderRadius: 10, alignItems: "center" },
  formBtnPrimary: { backgroundColor: colors.primary },
  formBtnText: { color: "#fff", fontWeight: "700", fontSize: 14 },
});
