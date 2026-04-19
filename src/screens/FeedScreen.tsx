import React, { useEffect, useState, useCallback } from "react";
import {
  View, Text, StyleSheet, FlatList,
  TextInput, TouchableOpacity, ActivityIndicator, RefreshControl,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { fetchPosts } from "../lib/api";
import { colors } from "../lib/colors";
import PostCard from "../components/PostCard";

const PLATFORMS = ["", "WhatsApp", "Facebook", "Instagram", "X", "TikTok", "Phone", "Other"];
const SCAM_TYPES = [
  { val: "",                  label: "All types" },
  { val: "ROMANCE_SCAM",     label: "💔 Romance" },
  { val: "JOB_SCAM",         label: "💼 Job" },
  { val: "INVESTMENT_SCAM",  label: "📈 Investment" },
  { val: "FAKE_PRODUCT",     label: "🛒 Fake Product" },
  { val: "IMPERSONATION",    label: "🎭 Impersonation" },
  { val: "LOAN_SCAM",        label: "💸 Loan" },
  { val: "SCHOLARSHIP_SCAM", label: "🎓 Scholarship" },
  { val: "OTHER",            label: "❓ Other" },
];

interface Props { navigation: any }

export default function FeedScreen({ navigation }: Props) {
  const [posts, setPosts]       = useState<any[]>([]);
  const [loading, setLoading]   = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [q, setQ]               = useState("");
  const [platform, setPlatform] = useState("");
  const [scamType, setScamType] = useState("");
  const [error, setError]       = useState<string | null>(null);

  const load = useCallback(async (refresh = false) => {
    if (refresh) setRefreshing(true); else setLoading(true);
    setError(null);
    try {
      const data = await fetchPosts({ q: q || undefined, platform: platform || undefined, scamType: scamType || undefined });
      setPosts(Array.isArray(data) ? data : []);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [q, platform, scamType]);

  useEffect(() => { load(); }, [load]);

  return (
    <SafeAreaView style={styles.safe} edges={["top"]}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>🛡️ Bamufate Feed</Text>
        <Text style={styles.headerSub}>Imyifatire yabashutswe / Recent scam reports</Text>
      </View>

      {/* Search bar */}
      <View style={styles.searchRow}>
        <TextInput
          style={styles.searchInput}
          placeholder="Shakisha izina, telefoni... / Search name, phone..."
          placeholderTextColor={colors.textMuted}
          value={q}
          onChangeText={setQ}
          returnKeyType="search"
          onSubmitEditing={() => load()}
        />
      </View>

      {/* Filter chips — platform */}
      <View style={styles.filterRow}>
        {PLATFORMS.map(p => (
          <TouchableOpacity
            key={p || "all"}
            style={[styles.chip, platform === p && styles.chipActive]}
            onPress={() => setPlatform(p)}
          >
            <Text style={[styles.chipText, platform === p && styles.chipTextActive]}>
              {p || "All"}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Loading / error */}
      {loading && !refreshing && (
        <View style={styles.center}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      )}
      {error && (
        <View style={styles.center}>
          <Text style={styles.errorText}>⚠️ {error}</Text>
          <TouchableOpacity style={styles.retryBtn} onPress={() => load()}>
            <Text style={styles.retryText}>Retry</Text>
          </TouchableOpacity>
        </View>
      )}

      {!loading && !error && (
        <FlatList
          data={posts}
          keyExtractor={item => item.id}
          contentContainerStyle={styles.list}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={() => load(true)} tintColor={colors.primary} />
          }
          renderItem={({ item }) => (
            <PostCard
              post={item}
              onPress={() => item.scammerId && navigation.navigate("ScammerProfile", { id: item.scammerId })}
            />
          )}
          ListEmptyComponent={
            <View style={styles.center}>
              <Text style={{ fontSize: 40, marginBottom: 12 }}>📭</Text>
              <Text style={styles.emptyText}>Nta makuru ari hano / No posts found</Text>
            </View>
          }
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  header: {
    backgroundColor: colors.primary,
    paddingHorizontal: 20,
    paddingVertical: 14,
  },
  headerTitle: { fontSize: 20, fontWeight: "800", color: "#fff" },
  headerSub: { fontSize: 12, color: "#BFD0E8", marginTop: 2 },

  searchRow: { padding: 12, backgroundColor: "#fff", borderBottomWidth: 1, borderColor: colors.border },
  searchInput: {
    backgroundColor: colors.bg,
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 10,
    fontSize: 14,
    color: colors.text,
    borderWidth: 1,
    borderColor: colors.border,
  },

  filterRow: {
    flexDirection: "row",
    paddingHorizontal: 12,
    paddingVertical: 8,
    gap: 6,
    backgroundColor: "#fff",
    borderBottomWidth: 1,
    borderColor: colors.border,
    flexWrap: "wrap",
  },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 999,
    backgroundColor: "#F3F4F6",
    borderWidth: 1,
    borderColor: colors.border,
  },
  chipActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  chipText: { fontSize: 12, color: "#374151" },
  chipTextActive: { color: "#fff", fontWeight: "700" },

  list: { padding: 14 },
  center: { flex: 1, alignItems: "center", justifyContent: "center", padding: 40, minHeight: 200 },
  errorText: { fontSize: 14, color: colors.accent, textAlign: "center", marginBottom: 12 },
  retryBtn: { backgroundColor: colors.primary, paddingHorizontal: 20, paddingVertical: 10, borderRadius: 10 },
  retryText: { color: "#fff", fontWeight: "700" },
  emptyText: { fontSize: 14, color: colors.textMuted, textAlign: "center" },
});
