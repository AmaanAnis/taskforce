import { useEffect, useState } from "react";
import {
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const colors = {
  forest: "#0B3D2B",
  green: "#0F6B45",
  marigold: "#F4B223",
  marigoldSoft: "#FBE6AE",
  ink: "#14221C",
  muted: "#5E6E66",
  line: "#D8E0DA",
  paper: "#F2F5F1",
  white: "#FFFFFF",
};

type StepStatus = "done" | "current" | "upcoming";
type Step = { title: string; note: string; time?: string; status: StepStatus };

// Sample order shown on the home screen so people see what updates look like.
const sampleSteps: Step[] = [
  {
    title: "Order placed",
    note: "You sent the challan and the property details.",
    time: "10:15 AM",
    status: "done",
  },
  {
    title: "Assigned to Hamza",
    note: "Hamza is on the ground in Lahore and has your documents.",
    time: "10:40 AM",
    status: "done",
  },
  {
    title: "At the tax office",
    note: "Long queue today. He expects to reach the counter in about two hours.",
    time: "Now",
    status: "current",
  },
  {
    title: "Receipt sent to you",
    note: "A photo of the stamped receipt will arrive here.",
    status: "upcoming",
  },
];

const services = [
  {
    title: "Government paperwork",
    description: "NADRA, passport office, domicile and other counters.",
  },
  {
    title: "Property and land",
    description:
      "Site visits, rent collection, utility bills and caretaker checks.",
  },
  {
    title: "Family errands",
    description:
      "Hospital visits, deliveries, gifts and groceries for your parents.",
  },
  {
    title: "Purchases and pickups",
    description:
      "Buy from a local market, then hand it over or ship it to you.",
  },
  {
    title: "Something else",
    description: "Describe it and we will tell you if we can take it on.",
  },
];

const promises = [
  {
    title: "A price before we start",
    body: "You see the quote and approve it before anyone begins.",
  },
  {
    title: "Proof along the way",
    body: "Photos, receipts and short messages from the person handling your task.",
  },
  {
    title: "One place to follow along",
    body: "Every order has a live status you can check from any time zone.",
  },
];

// Pakistan has no daylight saving, so a fixed UTC+5 offset is correct.
// The time is set after mount so server-rendered web output never mismatches.
function usePakistanTime() {
  const [now, setNow] = useState<number | null>(null);

  useEffect(() => {
    setNow(Date.now());
    const id = setInterval(() => setNow(Date.now()), 30_000);
    return () => clearInterval(id);
  }, []);

  if (now === null) return null;

  const d = new Date(now + 5 * 60 * 60 * 1000);
  const hours = d.getUTCHours();
  const minutes = String(d.getUTCMinutes()).padStart(2, "0");
  const suffix = hours >= 12 ? "PM" : "AM";
  return `${hours % 12 || 12}:${minutes} ${suffix}`;
}

function OrderStep({ step, isLast }: { step: Step; isLast: boolean }) {
  const isDone = step.status === "done";
  const isCurrent = step.status === "current";
  const isUpcoming = step.status === "upcoming";

  return (
    <View style={styles.stepRow}>
      <View style={styles.rail}>
        <View
          style={[
            styles.dot,
            isDone && styles.dotDone,
            isCurrent && styles.dotCurrent,
            isUpcoming && styles.dotUpcoming,
          ]}
        >
          {isDone && <Text style={styles.check}>✓</Text>}
        </View>
        {!isLast && (
          <View style={[styles.connector, isDone && styles.connectorDone]} />
        )}
      </View>
      <View style={[styles.stepBody, isLast && styles.stepBodyLast]}>
        <View style={styles.stepHeader}>
          <Text
            style={[styles.stepTitle, isUpcoming && styles.stepTitleUpcoming]}
          >
            {step.title}
          </Text>
          {step.time ? (
            <Text
              style={[styles.stepTime, isCurrent && styles.stepTimeCurrent]}
            >
              {step.time}
            </Text>
          ) : null}
        </View>
        <Text style={styles.stepNote}>{step.note}</Text>
      </View>
    </View>
  );
}

export default function Home() {
  const insets = useSafeAreaInsets();
  const pakistanTime = usePakistanTime();

  const placeOrder = () => {
    // TODO: router.push('/orders/new')
  };
  const trackOrder = () => {
    // TODO: router.push('/orders')
  };
  const openService = (_title: string) => {
    // TODO: router.push({ pathname: '/orders/new', params: { category: _title } })
  };

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={{ paddingBottom: insets.bottom + 32 }}
      showsVerticalScrollIndicator={false}
    >
      <StatusBar barStyle="light-content" />

      <View style={[styles.hero, { paddingTop: insets.top + 16 }]}>
        <View style={styles.container}>
          <View style={styles.topBar}>
            <Text style={styles.wordmark}>taskforce</Text>
            {pakistanTime ? (
              <View style={styles.timePill}>
                <Text style={styles.timeText}>
                  It’s {pakistanTime} in Pakistan
                </Text>
              </View>
            ) : null}
          </View>

          <Text style={styles.headline}>
            Get things done in Pakistan, from wherever you are.
          </Text>
          <Text style={styles.subhead}>
            Place an order for any task. Our team on the ground completes it and
            sends you updates until it’s done.
          </Text>

          <View style={styles.heroActions}>
            <Pressable
              accessibilityRole="button"
              onPress={placeOrder}
              style={({ pressed }) => [
                styles.primaryButton,
                pressed && styles.pressed,
              ]}
            >
              <Text style={styles.primaryButtonText}>Place an order</Text>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              onPress={trackOrder}
              style={({ pressed }) => [
                styles.ghostButton,
                pressed && styles.pressed,
              ]}
            >
              <Text style={styles.ghostButtonText}>Track an order</Text>
            </Pressable>
          </View>
        </View>
      </View>

      <View style={[styles.container, styles.trackerWrap]}>
        <View style={styles.tracker}>
          <View style={styles.trackerHeader}>
            <View style={styles.trackerTitleBlock}>
              <Text style={styles.trackerTitle}>
                Pay property tax and send receipt
              </Text>
              <Text style={styles.trackerMeta}>Order 1042, Lahore</Text>
            </View>
            <View style={styles.statusPill}>
              <View style={styles.statusDot} />
              <Text style={styles.statusText}>In progress</Text>
            </View>
          </View>

          <View style={styles.steps}>
            {sampleSteps.map((step, i) => (
              <OrderStep
                key={step.title}
                step={step}
                isLast={i === sampleSteps.length - 1}
              />
            ))}
          </View>

          <Text style={styles.trackerFootnote}>
            Example order. Yours will update the same way.
          </Text>
        </View>
      </View>

      <View style={styles.container}>
        <Text style={styles.sectionTitle}>What we can do for you</Text>
        <View style={styles.serviceList}>
          {services.map((service) => (
            <Pressable
              key={service.title}
              accessibilityRole="button"
              onPress={() => openService(service.title)}
              style={({ pressed }) => [
                styles.serviceRow,
                pressed && styles.rowPressed,
              ]}
            >
              <Text style={styles.serviceTitle}>{service.title}</Text>
              <Text style={styles.serviceDescription}>
                {service.description}
              </Text>
            </Pressable>
          ))}
        </View>
      </View>

      <View style={styles.container}>
        <Text style={styles.sectionTitle}>What to expect</Text>
        <View style={styles.promiseList}>
          {promises.map((item) => (
            <View key={item.title} style={styles.promise}>
              <Text style={styles.promiseTitle}>{item.title}</Text>
              <Text style={styles.promiseBody}>{item.body}</Text>
            </View>
          ))}
        </View>
      </View>

      <View style={styles.container}>
        <View style={styles.closing}>
          <Text style={styles.closingTitle}>
            Something on your list back home?
          </Text>
          <Pressable
            accessibilityRole="button"
            onPress={placeOrder}
            style={({ pressed }) => [
              styles.closingButton,
              pressed && styles.pressed,
            ]}
          >
            <Text style={styles.closingButtonText}>Place an order</Text>
          </Pressable>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.paper },
  container: {
    width: "100%",
    maxWidth: 560,
    alignSelf: "center",
    paddingHorizontal: 20,
  },
  pressed: { opacity: 0.85 },

  // Hero
  hero: { backgroundColor: colors.forest, paddingBottom: 64 },
  topBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 36,
  },
  wordmark: {
    color: colors.white,
    fontSize: 22,
    fontWeight: "800",
    letterSpacing: -0.5,
  },
  timePill: {
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.28)",
    borderRadius: 999,
    paddingVertical: 6,
    paddingHorizontal: 12,
  },
  timeText: { color: "#CFE3D8", fontSize: 13 },
  headline: {
    color: colors.white,
    fontSize: 36,
    lineHeight: 40,
    fontWeight: "800",
    letterSpacing: -1,
  },
  subhead: {
    color: "#BFD8CA",
    fontSize: 16,
    lineHeight: 24,
    marginTop: 14,
    maxWidth: 440,
  },
  heroActions: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginTop: 28,
  },
  primaryButton: {
    backgroundColor: colors.marigold,
    borderRadius: 12,
    paddingVertical: 15,
    paddingHorizontal: 22,
  },
  primaryButtonText: { color: colors.ink, fontSize: 16, fontWeight: "700" },
  ghostButton: {
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.4)",
    borderRadius: 12,
    paddingVertical: 14,
    paddingHorizontal: 20,
  },
  ghostButtonText: { color: colors.white, fontSize: 16, fontWeight: "600" },

  // Sample order tracker
  trackerWrap: { marginTop: -36 },
  tracker: {
    backgroundColor: colors.white,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: colors.line,
    padding: 20,
  },
  trackerHeader: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    gap: 12,
    marginBottom: 22,
  },
  trackerTitleBlock: { flex: 1 },
  trackerTitle: {
    color: colors.ink,
    fontSize: 17,
    lineHeight: 22,
    fontWeight: "700",
  },
  trackerMeta: { color: colors.muted, fontSize: 13, marginTop: 4 },
  statusPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: colors.marigoldSoft,
    borderRadius: 999,
    paddingVertical: 5,
    paddingHorizontal: 10,
  },
  statusDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: colors.marigold,
  },
  statusText: { color: colors.ink, fontSize: 12, fontWeight: "600" },
  steps: { marginTop: 2 },
  trackerFootnote: { color: colors.muted, fontSize: 13, marginTop: 18 },

  stepRow: { flexDirection: "row", gap: 14 },
  rail: { width: 18, alignItems: "center" },
  dot: {
    width: 18,
    height: 18,
    borderRadius: 9,
    alignItems: "center",
    justifyContent: "center",
  },
  dotDone: { backgroundColor: colors.green },
  dotCurrent: {
    backgroundColor: colors.marigold,
    borderWidth: 4,
    borderColor: colors.marigoldSoft,
  },
  dotUpcoming: {
    borderWidth: 2,
    borderColor: colors.line,
    backgroundColor: colors.white,
  },
  check: {
    color: colors.white,
    fontSize: 10,
    fontWeight: "800",
    lineHeight: 12,
  },
  connector: {
    flex: 1,
    width: 2,
    backgroundColor: colors.line,
    marginVertical: 3,
  },
  connectorDone: { backgroundColor: colors.green },
  stepBody: { flex: 1, paddingBottom: 22 },
  stepBodyLast: { paddingBottom: 0 },
  stepHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "baseline",
    gap: 8,
  },
  stepTitle: { flex: 1, color: colors.ink, fontSize: 15, fontWeight: "700" },
  stepTitleUpcoming: { color: colors.muted, fontWeight: "600" },
  stepTime: { color: colors.muted, fontSize: 13 },
  stepTimeCurrent: { color: colors.ink, fontWeight: "700" },
  stepNote: { color: colors.muted, fontSize: 14, lineHeight: 20, marginTop: 3 },

  // Sections
  sectionTitle: {
    color: colors.ink,
    fontSize: 22,
    lineHeight: 28,
    fontWeight: "800",
    letterSpacing: -0.4,
    marginTop: 44,
  },
  serviceList: { marginTop: 12 },
  serviceRow: {
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: colors.line,
  },
  rowPressed: { backgroundColor: "rgba(15,107,69,0.06)" },
  serviceTitle: { color: colors.ink, fontSize: 17, fontWeight: "700" },
  serviceDescription: {
    color: colors.muted,
    fontSize: 15,
    lineHeight: 22,
    marginTop: 3,
  },

  promiseList: { marginTop: 16, gap: 18 },
  promise: {
    borderLeftWidth: 3,
    borderLeftColor: colors.green,
    paddingLeft: 14,
  },
  promiseTitle: { color: colors.ink, fontSize: 16, fontWeight: "700" },
  promiseBody: {
    color: colors.muted,
    fontSize: 15,
    lineHeight: 22,
    marginTop: 3,
  },

  // Closing call to action
  closing: {
    backgroundColor: colors.forest,
    borderRadius: 20,
    padding: 24,
    marginTop: 48,
  },
  closingTitle: {
    color: colors.white,
    fontSize: 24,
    lineHeight: 30,
    fontWeight: "800",
    letterSpacing: -0.5,
  },
  closingButton: {
    backgroundColor: colors.marigold,
    borderRadius: 12,
    paddingVertical: 15,
    alignItems: "center",
    marginTop: 20,
  },
  closingButtonText: { color: colors.ink, fontSize: 16, fontWeight: "700" },
});
