import React, { useState } from "react";
import {
  View, Text, StyleSheet, ScrollView, TextInput,
  TouchableOpacity, Alert, KeyboardAvoidingView, Platform,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { submitReport } from "../lib/api";
import { colors } from "../lib/colors";

/* ---------- Data ---------- */
const PLATFORMS = ["WhatsApp", "Facebook", "Instagram", "X", "TikTok", "Phone", "Other"];
const SCAM_TYPES = [
  { val: "ROMANCE_SCAM",     label: "💔 Romance / Urukundo rw'ikinyoma" },
  { val: "JOB_SCAM",         label: "💼 Job / Akazi k'ikinyoma" },
  { val: "INVESTMENT_SCAM",  label: "📈 Investment / Ishoramari ry'ikinyoma" },
  { val: "FAKE_PRODUCT",     label: "🛒 Fake Product / Ibicuruzwa by'ikinyoma" },
  { val: "IMPERSONATION",    label: "🎭 Impersonation / Kwiyita undi" },
  { val: "LOAN_SCAM",        label: "💸 Loan / Inguzanyo y'ikinyoma" },
  { val: "SCHOLARSHIP_SCAM", label: "🎓 Scholarship / Buruse y'ikinyoma" },
  { val: "OTHER",            label: "❓ Other / Ikindi" },
];
const PROVINCES = ["Kigali", "Northern", "Southern", "Eastern", "Western"];

/* ---------- Helpers ---------- */
function PickerRow<T extends string>({
  options, value, onChange, label,
}: { options: T[] | { val: T; label: string }[]; value: T; onChange: (v: T) => void; label: string }) {
  const items = options.map(o => typeof o === "string" ? { val: o, label: o } : o);
  return (
    <View style={pStyles.group}>
      <Text style={pStyles.label}>{label}</Text>
      <View style={pStyles.chips}>
        {items.map(o => (
          <TouchableOpacity
            key={o.val}
            style={[pStyles.chip, value === o.val && pStyles.chipActive]}
            onPress={() => onChange(o.val)}
          >
            <Text style={[pStyles.chipText, value === o.val && pStyles.chipTextActive]} numberOfLines={1}>
              {o.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );
}
const pStyles = StyleSheet.create({
  group: { marginBottom: 18 },
  label: { fontSize: 11, fontWeight: "700", color: "#6B7280", textTransform: "uppercase", marginBottom: 6 },
  chips: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  chip: {
    paddingHorizontal: 12, paddingVertical: 6,
    borderRadius: 999, backgroundColor: "#F3F4F6",
    borderWidth: 1, borderColor: colors.border,
  },
  chipActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  chipText: { fontSize: 13, color: "#374151" },
  chipTextActive: { color: "#fff", fontWeight: "700" },
});

/* ---------- Screen ---------- */
export default function ReportScreen() {
  const [reporterName, setReporterName] = useState("");
  const [scammerName, setScammerName]   = useState("");
  const [platform, setPlatform]         = useState<string>("WhatsApp");
  const [contactInfo, setContactInfo]   = useState("");
  const [scamType, setScamType]         = useState<string>("ROMANCE_SCAM");
  const [rawStory, setRawStory]         = useState("");
  const [location, setLocation]         = useState<string>("Kigali");
  const [incidentDate, setIncidentDate] = useState("");
  const [submitting, setSubmitting]     = useState(false);
  const [success, setSuccess]           = useState(false);

  async function submit() {
    if (!scammerName.trim()) return Alert.alert("Kwandika izina / Enter scammer name");
    if (!contactInfo.trim()) return Alert.alert("Kwandika telefoni / Enter contact info");
    if (rawStory.trim().length < 50) return Alert.alert("Inkuru ngufi cyane / Story too short — minimum 50 characters");
    if (!incidentDate.match(/^\d{4}-\d{2}-\d{2}$/)) return Alert.alert("Itariki ntabwo ari yo / Date format should be YYYY-MM-DD");

    setSubmitting(true);
    try {
      await submitReport({
        reporterName:  reporterName.trim() || undefined,
        scammerName:   scammerName.trim(),
        platform,
        contactInfo:   contactInfo.trim(),
        scamType,
        rawStory:      rawStory.trim(),
        location,
        incidentDate,
      });
      setSuccess(true);
    } catch (e: any) {
      Alert.alert("Ntibishoboye / Error", e.message);
    } finally {
      setSubmitting(false);
    }
  }

  function reset() {
    setReporterName(""); setScammerName(""); setContactInfo("");
    setRawStory(""); setIncidentDate(""); setSuccess(false);
    setPlatform("WhatsApp"); setScamType("ROMANCE_SCAM"); setLocation("Kigali");
  }

  if (success) {
    return (
      <SafeAreaView style={styles.safe} edges={["top"]}>
        <View style={styles.successBox}>
          <Text style={{ fontSize: 60, marginBottom: 16 }}>✅</Text>
          <Text style={styles.successTitle}>Raporo yoherejwe!</Text>
          <Text style={styles.successTitle}>Report submitted!</Text>
          <Text style={styles.successDesc}>
            Raporo yawe yoherejwe mu ibanga. Umugenzuzi azayisuzuma vuba.{"\n\n"}
            Your report was submitted privately. A moderator will review it shortly.
          </Text>
          <TouchableOpacity style={styles.successBtn} onPress={reset}>
            <Text style={styles.successBtnText}>Tanga indi raporo / Submit another</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safe} edges={["top"]}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : undefined}>
        <View style={styles.header}>
          <Text style={styles.headerTitle}>📝 Tanga Raporo / Report a Scammer</Text>
          <Text style={styles.headerSub}>Ibanga ryawe riziranwa / Your identity stays anonymous</Text>
        </View>

        <ScrollView style={styles.scroll} contentContainerStyle={styles.form} showsVerticalScrollIndicator={false}>

          {/* Reporter name (optional) */}
          <View style={styles.field}>
            <Text style={styles.fieldLabel}>Amazina yawe (si ngombwa) / Your name (optional)</Text>
            <TextInput
              style={styles.input}
              value={reporterName}
              onChangeText={setReporterName}
              placeholder="Shyira amazina yawe cyangwa usige ubusa"
              placeholderTextColor={colors.textMuted}
            />
          </View>

          {/* Scammer name */}
          <View style={styles.field}>
            <Text style={styles.fieldLabel}>Izina ry'umunyerere * / Scammer's name *</Text>
            <TextInput
              style={styles.input}
              value={scammerName}
              onChangeText={setScammerName}
              placeholder="e.g. Jean Claude Nzeyimana"
              placeholderTextColor={colors.textMuted}
            />
          </View>

          {/* Platform */}
          <PickerRow
            label="Platform *"
            options={PLATFORMS as string[]}
            value={platform}
            onChange={setPlatform}
          />

          {/* Contact */}
          <View style={styles.field}>
            <Text style={styles.fieldLabel}>Telefoni / Contact info *</Text>
            <TextInput
              style={styles.input}
              value={contactInfo}
              onChangeText={setContactInfo}
              placeholder="+250 7XX XXX XXX or username"
              placeholderTextColor={colors.textMuted}
              keyboardType="phone-pad"
            />
          </View>

          {/* Scam type */}
          <PickerRow
            label="Ubwoko bw'ubunyerere * / Scam type *"
            options={SCAM_TYPES}
            value={scamType}
            onChange={setScamType}
          />

          {/* Province */}
          <PickerRow
            label="Intara / Province *"
            options={PROVINCES as string[]}
            value={location}
            onChange={setLocation}
          />

          {/* Date */}
          <View style={styles.field}>
            <Text style={styles.fieldLabel}>Itariki y'icyabaye * / Incident date * (YYYY-MM-DD)</Text>
            <TextInput
              style={styles.input}
              value={incidentDate}
              onChangeText={setIncidentDate}
              placeholder="2025-01-15"
              placeholderTextColor={colors.textMuted}
              keyboardType="numeric"
            />
          </View>

          {/* Story */}
          <View style={styles.field}>
            <Text style={styles.fieldLabel}>
              Sobanura ibyo birabayeho * / Describe what happened *
              {rawStory.length > 0 ? ` (${rawStory.length} chars${rawStory.length < 50 ? " — need 50+" : " ✓"})` : ""}
            </Text>
            <TextInput
              style={[styles.input, styles.textarea]}
              value={rawStory}
              onChangeText={setRawStory}
              placeholder="Sobanura mu buryo burambuye uko ubunyerere bwabayeho. Describe in detail how the scam happened (min 50 chars)..."
              placeholderTextColor={colors.textMuted}
              multiline
              numberOfLines={6}
              textAlignVertical="top"
            />
          </View>

          {/* Privacy note */}
          <View style={styles.privacyNote}>
            <Text style={styles.privacyNoteText}>
              🔒 Amazina yawe ntazigera agaragara ku bandi bantu. Raporo igirwa ibanga.{"\n"}
              Your identity is fully anonymous. This report is private.
            </Text>
          </View>

          {/* Submit */}
          <TouchableOpacity
            style={[styles.submitBtn, submitting && styles.submitDisabled]}
            onPress={submit}
            disabled={submitting}
          >
            <Text style={styles.submitText}>
              {submitting ? "Kohereza... / Submitting..." : "📨 Ohereza Raporo / Submit Report"}
            </Text>
          </TouchableOpacity>

          <View style={{ height: 40 }} />
        </ScrollView>
      </KeyboardAvoidingView>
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
  headerTitle: { fontSize: 18, fontWeight: "800", color: "#fff" },
  headerSub: { fontSize: 12, color: "#BFD0E8", marginTop: 2 },

  scroll: { flex: 1 },
  form: { padding: 20 },

  field: { marginBottom: 18 },
  fieldLabel: {
    fontSize: 11, fontWeight: "700", color: "#6B7280",
    textTransform: "uppercase", marginBottom: 6,
  },
  input: {
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 11,
    fontSize: 14,
    color: colors.text,
  },
  textarea: { minHeight: 120, textAlignVertical: "top" },

  privacyNote: {
    backgroundColor: "#EFF6FF",
    borderWidth: 1,
    borderColor: "#BFDBFE",
    borderRadius: 12,
    padding: 14,
    marginBottom: 20,
  },
  privacyNoteText: { fontSize: 12, color: "#1E40AF", lineHeight: 18 },

  submitBtn: {
    backgroundColor: colors.primary,
    borderRadius: 14,
    paddingVertical: 16,
    alignItems: "center",
  },
  submitDisabled: { backgroundColor: "#9CA3AF" },
  submitText: { color: "#fff", fontSize: 16, fontWeight: "800" },

  successBox: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 32,
    backgroundColor: colors.bg,
  },
  successTitle: { fontSize: 24, fontWeight: "800", color: colors.primary, textAlign: "center" },
  successDesc: {
    fontSize: 14,
    color: "#374151",
    textAlign: "center",
    lineHeight: 22,
    marginTop: 16,
    marginBottom: 32,
  },
  successBtn: {
    backgroundColor: colors.primary,
    paddingHorizontal: 28,
    paddingVertical: 14,
    borderRadius: 14,
  },
  successBtnText: { color: "#fff", fontWeight: "700", fontSize: 15 },
});
