import { useMemo, useState } from "react";
import { ActivityIndicator, FlatList, Pressable, ScrollView, StyleSheet, Switch, Text, TextInput, View } from "react-native";
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { router } from "expo-router";

import { ScreenContainer } from "@/components/screen-container";
import { haptic } from "@/lib/haptics";
import type { ReadingMethod } from "@/shared/reading";
import { castIChingReading } from "@/lib/iching";
import { ANGELIC_WISDOM_DECK, drawAngelCards } from "@/shared/angelic-wisdom";
import { buildTarotFallback, buildLunarMansionFallback } from "@/lib/tarot-fallback";
import { getLunarMansionCard, LUNAR_MANSION_DECK } from "@/shared/lunar-mansion";
import { setActiveReading } from "@/lib/active-reading-store";
import { stopSpeech, toggleSpeech } from "@/lib/speech";
import { drawCards, TAROT_DECK, TAROT_SPREADS, LUNAR_SPREADS, ANGELIC_SPREADS, ICHING_SPREADS, UNIFIED_SPREADS, type TarotSpread } from "@/lib/tarot-spreads";
import { trpc } from "@/lib/trpc";
import { getUnifiedCardCorrespondence, getUnifiedCrosswalkNote } from "@/lib/unified-crosswalk";
import { getKabbalahCard } from "@/lib/kabbalah";
import type { ActiveReading, CardSelection } from "@/shared/reading";

type Stage = "home" | "intention" | "method" | "spread" | "custom-spread" | "draw-method" | "manual" | "reading";
type DrawMethod = "app" | "physical";

const intentionGroups: Array<[string, string[]]> = [
  ["Gambling, Betting & Self-Mastery", [
    "What mindset am I bringing into gambling right now?",
    "Is my energy clear and disciplined, or am I feeling rushed, frustrated, or impulsive?",
    "What pattern in my recent betting am I not seeing?",
    "Where do I tend to sabotage my own strategy?",
    "What triggers me to abandon my limits or chase a loss?",
    "What should I recognize before making another bet?",
    "What am I overlooking when I assess a matchup or wager?",
    "Where might I be mistaking a hunch for evidence?",
    "What does my current relationship with risk need me to understand?",
    "What boundary would best protect my bankroll and judgment?",
    "Would stepping away be wiser than continuing right now?",
    "What can I learn from my recent wins, losses, or near-misses?",
    "What would a disciplined betting session look like for me?",
    "What early warning sign tells me I'm no longer making clear decisions?",
    "What am I seeking through gambling beyond the money?",
    "What should I focus on to make more consistent decisions?",
    "What symbolic lucky number can I use as a personal focus today, without treating it as a prediction of a winning result?",
    "What is the most important thing I need to change about how I approach betting?"
  ]],
  ["Work, Money & Direction", ["Where should I focus my effort professionally?","What is blocking progress in my work?","What opportunity am I overlooking?","How can I make wiser use of my resources?","What should I understand before changing direction?","What is the next practical step toward stability?"]],
  ["Decisions & Crossroads", ["What am I not seeing clearly about this choice?","What are the likely costs of each path?","What information do I still need?","What is within my control right now?","What would make this decision more grounded?","What happens if I keep the current pattern?"]],
  ["Self-Knowledge & Shadow", ["What pattern am I ready to understand?","What am I avoiding or refusing to name?","What strength am I underusing?","Which belief deserves to be questioned?","What part of myself needs attention?","How can I act with greater integrity?"]],
  ["Healing & Renewal", ["What needs care and patience right now?","What is supporting my recovery or renewal?","What is draining my energy or attention?","What can I release without denying its importance?","What would a sustainable next step look like?"]],
  ["Family, Home & Community", ["What dynamic is shaping my family situation?","What responsibility is truly mine?","Where is a boundary needed?","How can I strengthen my sense of belonging?","What needs to be addressed in my home life?"]],
  ["Purpose, Creativity & Spiritual Life", ["What direction is asking for my attention?","How can I bring an idea into practical form?","What am I being invited to learn?","How can I align my actions with my values?","What deserves deeper reflection?"]],
  ["Open Consultation", ["What is most important for me to understand now?","What am I not yet asking?","What influence is shaping this moment?","What should I pay attention to next?"]],
  ["Relationships & Love", ["What is the real condition of this relationship?","What is being communicated and what is going unsaid?","What pattern keeps repeating between us?","What would support a healthier connection?","What boundary or truth needs attention?","How can I approach reconciliation wisely?"]]
];

function formatIChingCast(cast: ReturnType<typeof castIChingReading>) {
  const lines = cast.lines.map((line) => `Line ${line.position}: ${line.value} (${line.yang ? "yang" : "yin"}${line.changing ? ", changing" : ", stable"})`).join("; ");
  return `Hexagram ${cast.primary.number}: ${cast.primary.name} — ${cast.primary.title}\nPrimary pattern: ${cast.primary.pattern}\n${lines}\nChanging lines: ${cast.changingPositions.length ? cast.changingPositions.join(", ") : "none"}\nOutcome: Hexagram ${cast.outcome.number}: ${cast.outcome.name} — ${cast.outcome.title} (${cast.outcome.pattern})`;
}

function PrimaryButton({ label, onPress, icon = "arrow-forward", muted = false, disabled = false }: { label: string; onPress: () => void; icon?: keyof typeof MaterialIcons.glyphMap; muted?: boolean; disabled?: boolean }) {
  return <Pressable disabled={disabled} onPress={onPress} style={({ pressed }) => [styles.primaryButton, muted && styles.secondaryButton, disabled && styles.disabled, pressed && styles.pressed]}><Text style={[styles.primaryButtonText, muted && styles.secondaryButtonText]}>{label}</Text><MaterialIcons name={icon} size={19} color={muted ? "#F5F0E6" : "#101321"} /></Pressable>;
}

function BackButton({ onPress }: { onPress: () => void }) {
  return <Pressable accessibilityLabel="Go back" onPress={onPress} style={({ pressed }) => [styles.backButton, pressed && styles.pressed]}><MaterialIcons name="arrow-back" size={20} color="#F5F0E6" /></Pressable>;
}

function ProgressHeader({ step, onBack }: { step: string; onBack: () => void }) {
  return <View style={styles.flowHeader}><BackButton onPress={onBack} /><Text style={styles.step}>{step}</Text></View>;
}

export default function PathScreen() {
  const [stage, setStage] = useState<Stage>("home");
  const [intention, setIntention] = useState("");
  const [method, setMethod] = useState<ReadingMethod>("tarot");
  const [spread, setSpread] = useState<TarotSpread>(TAROT_SPREADS[0]);
  const [customSpreadName, setCustomSpreadName] = useState("My Custom Spread");
  const [customSpreadPositions, setCustomSpreadPositions] = useState("");
  const [drawMethod, setDrawMethod] = useState<DrawMethod>("app");
  const [manualCards, setManualCards] = useState<CardSelection[]>([]);
  const [manualIndex, setManualIndex] = useState(0);
  const [manualQuery, setManualQuery] = useState("");
  const [manualReversed, setManualReversed] = useState(false);
  const [reading, setReading] = useState<ActiveReading | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [aiUnavailable, setAiUnavailable] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);

  const companion = trpc.companion.reply.useMutation();
  const spreadDesigner = trpc.spreadArchitect.design.useMutation();
  const filteredDeck = useMemo(() => (method === "lunar" ? LUNAR_MANSION_DECK : method === "angelic" ? ANGELIC_WISDOM_DECK.map((card) => card.name) : TAROT_DECK).filter((card) => card.toLowerCase().includes(manualQuery.toLowerCase())), [manualQuery, method]);

  const go = (next: Stage) => {
    haptic.light();
    setStage(next);
  };

  // Interpret a complete, already-drawn spread. Keep its actual cards and
  // positions intact if a second AI attempt is needed.
  const completeReading = async (active: ActiveReading, fallbackReading?: string) => {
    setIsGenerating(true);
    setAiUnavailable(false);
    setStage("reading");
    try {
      let result;
      try {
        // A retry must not feed the old fallback/error sentence back to the model
        // as though it were a prior interpretation.
        const requestReading = fallbackReading ? { ...active, initialReading: "" } : active;
        result = await companion.mutateAsync({
          reading: requestReading,
          messages: [{ role: "user", content: "Interpret the complete saved reading now. Give the integrated message in the required Numinous voice; do not repeat the instructions or recite the metadata." }],
        });
        if (!result.message?.trim()) throw new Error("AI returned an empty reading");
      } catch (error) {
        console.error("[Reading] AI interpretation request failed:", error instanceof Error ? error.message : "Unknown error");
        const fallback = fallbackReading ?? (active.method === "unified" ? "The Tarot cards, mapped Shem angels and King Wen hexagrams, consultation-level live I Ching cast, and eligible correspondence layers have been saved, but the AI interpretation service is unavailable. Retry to receive the integrated interpretation." : active.method === "lunar" ? buildLunarMansionFallback(active.cards, active.intention) : active.method === "iching" ? "The I Ching cast has been saved, but the AI interpretation service is unavailable. Retry the reading to receive its full interpretation." : active.method === "angelic" ? "Your Angelic Wisdom reading has been saved, but the AI interpretation service is unavailable. Retry to receive its full interpretation." : buildTarotFallback(active.cards, active.intention));
        const savedFallback = { ...active, initialReading: fallback };
        setReading(savedFallback);
        setAiUnavailable(true);
        try {
          await setActiveReading(savedFallback);
        } catch (storageError) {
          console.error("[Reading] Could not persist fallback reading:", storageError instanceof Error ? storageError.message : "Unknown error");
        }
        return;
      }

      const completed = {
        ...active,
        initialReading: result.message,
        ...(active.method === "angelic" && result.cardInterpretations?.length
          ? { cardInterpretations: result.cardInterpretations }
          : {}),
      };
      setReading(completed);
      setAiUnavailable(false);
      haptic.success();
      try {
        await setActiveReading(completed);
      } catch (storageError) {
        console.error("[Reading] AI succeeded but local persistence failed:", storageError instanceof Error ? storageError.message : "Unknown error");
      }
    } finally {
      setIsGenerating(false);
    }
  };

  const createActiveTarotReading = async (cards: CardSelection[]) => {
    const tarotCards = method === "unified"
      ? cards.map((entry) => ({ ...entry, position: entry.position.startsWith("Tarot") ? entry.position : "Tarot · " + entry.position }))
      : cards;
    const activeCards = method === "unified"
      ? [{ position: "I Ching · Consultation-wide live cast", card: formatIChingCast(castIChingReading()), reversed: false }, ...tarotCards]
      : tarotCards;
    const active: ActiveReading = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      createdAt: new Date().toISOString(),
      method: method === "unified" ? "unified" : method === "lunar" ? "lunar" : method === "angelic" ? "angelic" : "tarot",
      spreadName: spread.name,
      intention: intention.trim(),
      cards: activeCards,
      initialReading: "",
    };
    await completeReading(active);
  };

  const drawInApp = () => {
    haptic.medium();
    if (method === "unified") {
      const cards = drawCards(spread.positions.length).map((card, index) => ({
        position: "Tarot · " + spread.positions[index],
        card,
        reversed: Math.random() > 0.82,
      }));
      void createActiveTarotReading(cards);
      return;
    }
    if (method === "iching") {
      const cards = spread.positions.map((position) => ({ position, card: formatIChingCast(castIChingReading()), reversed: false }));
      const active: ActiveReading = {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        createdAt: new Date().toISOString(),
        method: "iching",
        spreadName: spread.name,
        intention: intention.trim(),
        cards,
        initialReading: "",
      };
      void completeReading(active);
      return;
    }
    const drawn = method === "angelic"
      ? drawAngelCards(spread.positions.length, true)
      : method === "lunar"
        ? [...LUNAR_MANSION_DECK].sort(() => Math.random() - 0.5).slice(0, spread.positions.length)
        : drawCards(spread.positions.length);
    const cards = drawn.map((card, index) => ({
      position: spread.positions[index],
      card,
      reversed: method === "angelic" ? false : Math.random() > 0.82,
    }));
    void createActiveTarotReading(cards);
  };

  const choosePhysicalCard = (card: string) => {
    const next = [...manualCards, { position: spread.positions[manualIndex], card, reversed: manualReversed }];
    haptic.select();
    setManualCards(next);
    setManualQuery("");
    setManualReversed(false);
    if (manualIndex + 1 >= spread.positions.length) {
      void createActiveTarotReading(next);
      return;
    }
    setManualIndex((index) => index + 1);
  };

  const designCustomSpread = async () => {
    try {
      const design = await spreadDesigner.mutateAsync({ question: intention.trim(), method });
      setCustomSpreadName(design.name);
      setCustomSpreadPositions(design.positions.join("\n"));
      haptic.success();
    } catch {
      // The mutation error is shown beside the editable positions field.
    }
  };

  const saveCustomSpread = () => {
    const positions = customSpreadPositions.split("\n").map((position) => position.trim()).filter(Boolean);
    if (!customSpreadName.trim() || positions.length < 2 || positions.length > 10) return;
    setSpread({ id: "custom-" + Date.now(), name: customSpreadName.trim().slice(0, 60), description: "A spread designed around this divination.", positions, accent: method === "iching" ? "moss" : "gold" });
    haptic.success();
    go("draw-method");
  };

  const listen = async () => {
    if (!reading?.initialReading) return;
    const started = await toggleSpeech(reading.initialReading, { onStart: () => setIsSpeaking(true), onEnd: () => setIsSpeaking(false) });
    if (!started) setIsSpeaking(false);
  };

  const beginAgain = async () => {
    await stopSpeech();
    setIntention("");
    setSpread(TAROT_SPREADS[0]);
    setCustomSpreadName("My Custom Spread");
    setCustomSpreadPositions("");
    spreadDesigner.reset();
    setManualCards([]);
    setManualIndex(0);
    setReading(null);
    setAiUnavailable(false);
    setIsSpeaking(false);
    go("home");
  };

  if (stage === "intention") {
    return <ScreenContainer className="p-5" containerClassName="bg-[#101321]"><ProgressHeader step="01 / INTENTION" onBack={() => go("home")} /><ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.flowContent}><Text style={styles.flowTitle}>What are you bringing before Me?</Text><Text style={styles.flowCopy}>Write a question, tension, or hope. It stays on this device unless you choose to speak further with the companion.</Text><TextInput value={intention} onChangeText={setIntention} multiline placeholder="Write what is before you…" placeholderTextColor="#858A99" style={styles.textInput} textAlignVertical="top" /><Text style={styles.quickLabel}>OR CHOOSE A QUESTION</Text>{intentionGroups.map(([group, questions]) => <View key={group}><Text style={styles.questionGroup}>{group}</Text><View style={styles.chipWrap}>{questions.map((item) => <Pressable key={item} onPress={() => { setIntention(item); haptic.select(); }} style={({ pressed }) => [styles.chip, intention === item && styles.chipActive, pressed && styles.pressed]}><Text style={[styles.chipText, intention === item && styles.chipTextActive]}>{item}</Text></Pressable>)}</View></View>)}<View style={styles.flowSpacer} /><PrimaryButton label="Choose a path" onPress={() => go("method")} /></ScrollView></ScreenContainer>;
  }

  if (stage === "method") {
    return <ScreenContainer className="p-5" containerClassName="bg-[#101321]"><ProgressHeader step="02 / LANGUAGE" onBack={() => go("intention")} /><ScrollView contentContainerStyle={styles.flowContent} showsVerticalScrollIndicator={false}><Text style={styles.flowTitle}>Choose the language of this reading.</Text><Text style={styles.flowCopy}>Choose Tarot, Lunar Mansion, I Ching, Angelic Wisdom, or the Tarot-centered Unified Oracle.</Text><Pressable onPress={() => { setMethod("tarot"); haptic.select(); }} style={({ pressed }) => [styles.methodCard, method === "tarot" && styles.methodSelected, pressed && styles.pressed]}><View style={[styles.methodIcon, { backgroundColor: "#C6A86A" }]}><MaterialIcons name="auto-awesome" size={23} color="#101321" /></View><View style={styles.methodCopy}><Text style={styles.methodName}>Tarot</Text><Text style={styles.methodDescription}>Choose a spread, then draw or enter your own cards.</Text></View><MaterialIcons name={method === "tarot" ? "radio-button-checked" : "radio-button-unchecked"} size={22} color={method === "tarot" ? "#C6A86A" : "#858A99"} /></Pressable><Pressable onPress={() => { setMethod("iching"); haptic.select(); }} style={({ pressed }) => [styles.methodCard, method === "iching" && styles.methodSelected, pressed && styles.pressed]}><View style={[styles.methodIcon, { backgroundColor: "#7D9077" }]}><MaterialIcons name="spa" size={23} color="#101321" /></View><View style={styles.methodCopy}><Text style={styles.methodName}>I Ching</Text><Text style={styles.methodDescription}>A present address and the direction of change.</Text></View><MaterialIcons name={method === "iching" ? "radio-button-checked" : "radio-button-unchecked"} size={22} color={method === "iching" ? "#7D9077" : "#858A99"} /></Pressable><Pressable onPress={() => { setMethod("lunar"); haptic.select(); }} style={({ pressed }) => [styles.methodCard, method === "lunar" && styles.methodSelected, pressed && styles.pressed]}><View style={[styles.methodIcon, { backgroundColor: "#9B82C8" }]}><MaterialIcons name="nights-stay" size={23} color="#101321" /></View><View style={styles.methodCopy}><Text style={styles.methodName}>Lunar Mansion Mode</Text><Text style={styles.methodDescription}>36 cards (2–10). Each spans a 10° decan with its ruler, Nakshatra and Arabic Manzil layers.</Text></View><MaterialIcons name={method === "lunar" ? "radio-button-checked" : "radio-button-unchecked"} size={22} color={method === "lunar" ? "#9B82C8" : "#858A99"} /></Pressable><Pressable onPress={() => { setMethod("angelic"); haptic.select(); }} style={({ pressed }) => [styles.methodCard, method === "angelic" && styles.methodSelected, pressed && styles.pressed]}><View style={[styles.methodIcon, { backgroundColor: "#9B6B70" }]}><MaterialIcons name="auto-awesome" size={23} color="#101321" /></View><View style={styles.methodCopy}><Text style={styles.methodName}>Angelic Wisdom</Text><Text style={styles.methodDescription}>The 72 Kabbalistic Shem HaMephorash angels, with six supplementary archangels kept separate from the 72.</Text></View><MaterialIcons name={method === "angelic" ? "radio-button-checked" : "radio-button-unchecked"} size={22} color={method === "angelic" ? "#C6A86A" : "#858A99"} /></Pressable><Pressable onPress={() => { setMethod("unified"); haptic.select(); }} style={({ pressed }) => [styles.methodCard, method === "unified" && styles.methodSelected, pressed && styles.pressed]}><View style={[styles.methodIcon, { backgroundColor: "#D1B77A" }]}><MaterialIcons name="all-inclusive" size={23} color="#101321" /></View><View style={styles.methodCopy}><Text style={styles.methodName}>Unified Oracle</Text><Text style={styles.methodDescription}>One integrated 78-card deck: every Tarot card carries its mapped Shem angel, I Ching hexagram, and Kabbalistic Tree-of-Life correspondence; eligible numbered Minor Arcana also carry Nakshatra, decan, and Manzil overlays, with one live I Ching cast for the consultation.</Text></View><MaterialIcons name={method === "unified" ? "radio-button-checked" : "radio-button-unchecked"} size={22} color={method === "unified" ? "#C6A86A" : "#858A99"} /></Pressable><View style={styles.flowSpacer} /><PrimaryButton label="Continue" onPress={() => go("spread")} /></ScrollView></ScreenContainer>;
  }

  if (stage === "spread") {
    const availableSpreads = method === "unified" ? UNIFIED_SPREADS : method === "iching" ? ICHING_SPREADS : method === "lunar" ? LUNAR_SPREADS : method === "angelic" ? ANGELIC_SPREADS : TAROT_SPREADS;
    return <ScreenContainer containerClassName="bg-[#101321]"><FlatList data={availableSpreads} keyExtractor={(item) => item.id} contentContainerStyle={styles.flatContent} ListHeaderComponent={<><View style={styles.flowHeader}><BackButton onPress={() => go("method")} /><Text style={styles.step}>03 / SPREAD</Text></View><Text style={styles.flowTitle}>How much of the matter needs to be seen?</Text><Text style={styles.flowCopy}>{method === "unified" ? "Choose a spread from the unified 78-card deck. Each Tarot card activates its mapped angel, I Ching hexagram, and Kabbalah correspondence; eligible Two–Ten Minor Arcana also carry Nakshatra, decan, and Manzil overlays. One live I Ching cast informs the whole consultation." : method === "iching" ? "Choose one complete I Ching consultation or a multi-position reading. Each position receives its own six-line cast. You do not need to enter a question." : "Choose the shape that fits the question. You can draw here or enter cards from your own deck. Lunar Mansion Mode uses only the 36 numbered Minor Arcana cards."}</Text></>} renderItem={({ item }) => <Pressable onPress={() => { setSpread(item); haptic.select(); go("draw-method"); }} style={({ pressed }) => [styles.spreadCard, pressed && styles.pressed]}><View style={[styles.spreadNumber, { backgroundColor: item.accent === "moss" ? "#7D9077" : item.accent === "clay" ? "#C98072" : item.accent === "ink" ? "#596174" : "#C6A86A" }]}><Text style={styles.spreadNumberText}>{item.positions.length}</Text></View><View style={styles.spreadCopy}><Text style={styles.spreadName}>{item.name}</Text><Text style={styles.spreadDescription}>{item.description}</Text><Text style={styles.spreadPositions}>{item.positions.join(" · ")}</Text></View><MaterialIcons name="chevron-right" size={22} color="#9FA5B4" /></Pressable>} ListFooterComponent={<Pressable onPress={() => go("custom-spread")} style={({ pressed }) => [styles.spreadCard, pressed && styles.pressed]}><MaterialIcons name="add-circle-outline" size={25} color="#C6A86A" /><View style={styles.spreadCopy}><Text style={styles.spreadName}>Build a custom spread</Text><Text style={styles.spreadDescription}>Design and edit 2–10 distinct positions for this divination.</Text></View><MaterialIcons name="chevron-right" size={22} color="#9FA5B4" /></Pressable>} /></ScreenContainer>;
  }

  if (stage === "custom-spread") {
    const positionsCount = customSpreadPositions.split("\n").map((position) => position.trim()).filter(Boolean).length;
    return <ScreenContainer className="p-5" containerClassName="bg-[#101321]"><ProgressHeader step="CUSTOM SPREAD" onBack={() => go("spread")} /><ScrollView contentContainerStyle={styles.flowContent} keyboardShouldPersistTaps="handled"><Text style={styles.flowTitle}>Build the spread around the matter.</Text><Text style={styles.flowCopy}>A question helps shape the positions, but it is not required. Without one, Numinous can design an open reading. Edit, reorder, add, or remove positions before casting.</Text><Text style={styles.quickLabel}>QUESTION OR INTENTION · OPTIONAL</Text><Text style={styles.spreadDescription}>{intention.trim() || "Open consultation: no question supplied."}</Text><PrimaryButton label={spreadDesigner.isPending ? "Designing…" : "Design positions"} icon="auto-awesome" disabled={spreadDesigner.isPending} onPress={() => void designCustomSpread()} /><Text style={styles.quickLabel}>SPREAD NAME</Text><TextInput value={customSpreadName} onChangeText={setCustomSpreadName} maxLength={60} placeholder="Name your spread" placeholderTextColor="#858A99" style={styles.searchInput} /><Text style={styles.quickLabel}>POSITIONS · ONE DISTINCT QUESTION PER LINE</Text><TextInput value={customSpreadPositions} onChangeText={setCustomSpreadPositions} multiline textAlignVertical="top" placeholder={"The present condition\nWhat is shaping it beneath the surface?\nWhere is the pattern leading?"} placeholderTextColor="#858A99" style={[styles.textInput, { minHeight: 210, marginTop: 0 }]} /><Text style={styles.spreadDescription}>{positionsCount} of 10 positions. Use 2–10 distinct positions.</Text>{spreadDesigner.error && <Text style={{ color: "#E7A49A", fontSize: 12, lineHeight: 18 }}>{spreadDesigner.error.message}</Text>}<View style={styles.flowSpacer} /><PrimaryButton label="Use this custom spread" disabled={!customSpreadName.trim() || positionsCount < 2 || positionsCount > 10} onPress={saveCustomSpread} /></ScrollView></ScreenContainer>;
  }

  if (stage === "draw-method") {
    const isIChing = method === "iching";
    const isUnified = method === "unified";
    return <ScreenContainer className="p-5" containerClassName="bg-[#101321]"><ProgressHeader step="04 / CAST" onBack={() => go("spread")} /><ScrollView contentContainerStyle={styles.flowContent} showsVerticalScrollIndicator={false}><Text style={styles.flowTitle}>{spread.name}</Text><Text style={styles.flowCopy}>{spread.positions.length} {spread.positions.length === 1 ? "position" : "positions"}: {spread.positions.join(" · ")}</Text><Pressable onPress={() => { setDrawMethod("app"); haptic.select(); }} style={({ pressed }) => [styles.methodCard, drawMethod === "app" && styles.methodSelected, pressed && styles.pressed]}><View style={[styles.methodIcon, { backgroundColor: isIChing ? "#7D9077" : "#C6A86A" }]}><MaterialIcons name={isIChing ? "spa" : "shuffle"} size={23} color="#101321" /></View><View style={styles.methodCopy}><Text style={styles.methodName}>{isIChing ? "Cast the I Ching" : isUnified ? "Draw Tarot and activate all correspondences" : "Draw in Numinous Path"}</Text><Text style={styles.methodDescription}>{isIChing ? "Each position receives a fresh six-line, three-coin cast, including its changing lines and resulting hexagram." : isUnified ? "Each Tarot position activates its mapped Shem angel and King Wen hexagram. One live six-line I Ching cast is shared across the consultation." : "Let the app select each card for this spread."}</Text></View><MaterialIcons name={drawMethod === "app" ? "radio-button-checked" : "radio-button-unchecked"} size={22} color={drawMethod === "app" ? "#C6A86A" : "#858A99"} /></Pressable>{!isIChing && <Pressable onPress={() => { setDrawMethod("physical"); haptic.select(); }} style={({ pressed }) => [styles.methodCard, drawMethod === "physical" && styles.methodSelected, pressed && styles.pressed]}><View style={[styles.methodIcon, { backgroundColor: "#7D9077" }]}><MaterialIcons name="style" size={23} color="#101321" /></View><View style={styles.methodCopy}><Text style={styles.methodName}>I have my own cards</Text><Text style={styles.methodDescription}>Choose what you pulled from your physical deck, including reversals.</Text></View><MaterialIcons name={drawMethod === "physical" ? "radio-button-checked" : "radio-button-unchecked"} size={22} color={drawMethod === "physical" ? "#7D9077" : "#858A99"} /></Pressable>}<View style={styles.flowSpacer} /><PrimaryButton label={isIChing ? "Cast and interpret" : isUnified ? drawMethod === "app" ? "Draw Tarot and synthesize" : "Enter my Tarot cards" : drawMethod === "app" ? "Draw the spread" : "Enter my cards"} onPress={() => { if (isIChing || drawMethod === "app") drawInApp(); else { setManualCards([]); setManualIndex(0); go("manual"); } }} icon={isIChing || drawMethod === "app" ? "shuffle" : "style"} /></ScrollView></ScreenContainer>;
  }

  if (stage === "manual") {
    const position = spread.positions[manualIndex];
    return <ScreenContainer containerClassName="bg-[#101321]"><FlatList data={filteredDeck} keyExtractor={(item) => item} keyboardShouldPersistTaps="handled" contentContainerStyle={styles.flatContent} ListHeaderComponent={<><View style={styles.flowHeader}><BackButton onPress={() => go("draw-method")} /><Text style={styles.step}>CARD {manualIndex + 1} OF {spread.positions.length}</Text></View><Text style={styles.flowTitle}>{position}</Text><Text style={styles.flowCopy}>Name the card you pulled. It will remain tied to this position in the reading.</Text><TextInput value={manualQuery} onChangeText={setManualQuery} placeholder={method === "angelic" ? "Search the angel deck…" : "Search the Tarot deck…"} placeholderTextColor="#858A99" style={styles.searchInput} />{method !== "angelic" && <View style={styles.reversedRow}><View><Text style={styles.reversedTitle}>Reversed card</Text><Text style={styles.reversedCopy}>Turn the image inward rather than treating it as bad news.</Text></View><Switch value={manualReversed} onValueChange={(value) => { setManualReversed(value); haptic.select(); }} trackColor={{ false: "#3E4658", true: "#C6A86A" }} thumbColor="#F5F0E6" /></View>}<Text style={styles.deckLabel}>{method === "lunar" ? "36 DECAN CARDS" : method === "angelic" ? "72 SHEM ANGELS + 6 ARCHANGELS" : "ALL CARDS"}</Text></>} renderItem={({ item }) => <Pressable onPress={() => choosePhysicalCard(item)} style={({ pressed }) => [styles.deckCard, pressed && styles.pressed]}><Text style={styles.deckCardName}>{item}</Text><MaterialIcons name="add" size={20} color="#C6A86A" /></Pressable>} ListEmptyComponent={<Text style={styles.emptySearch}>No card matches that search.</Text>} /></ScreenContainer>;
  }

  if (stage === "reading") {
    return <ScreenContainer className="p-5" containerClassName="bg-[#101321]"><ProgressHeader step="YOUR READING" onBack={() => void beginAgain()} /><ScrollView contentContainerStyle={styles.readingContent} showsVerticalScrollIndicator={false}>{isGenerating ? <View style={styles.loadingReading}><ActivityIndicator color="#C6A86A" size="large" /><Text style={styles.loadingTitle}>The companion is reading the whole spread.</Text><Text style={styles.loadingCopy}>It is bringing the meaning of the whole spread together before speaking.</Text></View> : reading ? <><View style={styles.readingSpreadHeader}><Text style={styles.symbolMethod}>{reading.spreadName.toUpperCase()}</Text><Text style={styles.readingCount}>{reading.method === "unified" ? `${reading.cards.filter((entry) => entry.position.startsWith("Tarot")).length} TAROT + 1 CAST` : `${reading.cards.length} ${reading.method === "iching" ? (reading.cards.length === 1 ? "CAST" : "CASTS") : reading.cards.length === 1 ? "CARD" : "CARDS"}`}</Text></View><View style={styles.cardStack}>{reading.cards.map((card) => <View key={`${card.position}-${card.card}`} style={styles.readingCard}><Text style={styles.positionName}>{card.position}</Text><Text style={styles.cardName}>{reading.method === "iching" || (reading.method === "unified" && card.position.startsWith("I Ching")) ? card.card.split("\n")[0] : card.card}{card.reversed ? " · Reversed" : ""}</Text>{reading.method === "iching" || (reading.method === "unified" && card.position.startsWith("I Ching")) ? <Text style={styles.spreadDescription}>{card.card.split("\n").slice(1).join(" · ")}</Text> : null}{reading.method === "angelic" ? (() => { const interpretation = reading.cardInterpretations?.find((item) => item.position === card.position && item.card === card.card); return interpretation ? <Text style={{ color: "#D8D3C9", fontSize: 14, lineHeight: 22, marginTop: 10 }}>{interpretation.interpretation}</Text> : null; })() : null}{reading.method === "unified" && card.position.startsWith("Tarot") && (() => { const mapping = getUnifiedCardCorrespondence(card.card); const mansion = getLunarMansionCard(card.card); const qabalah = getKabbalahCard(card.card); return mapping ? <View style={{ marginTop: 8, gap: 5 }}><Text style={{ color: "#C6A86A", fontSize: 12 }}>Angel: {mapping.angelName}</Text><Text style={{ color: "#A3B5A8", fontSize: 12 }}>Mapped I Ching: {mapping.hexagramNumber} · {mapping.hexagramName} — {mapping.hexagramTitle}</Text>{qabalah ? <Text style={{ color: "#D1B77A", fontSize: 12 }}>Kabbalah: {qabalah.layer === "path" ? "Path " + qabalah.hebrewLetter + " · " + qabalah.connection : qabalah.connection + " · " + (qabalah.world || "")} — {qabalah.note}</Text> : null}<Text style={{ color: "#8F96A8", fontSize: 11, lineHeight: 16 }}>{getUnifiedCrosswalkNote(card.card)}</Text>{mansion ? <View style={{ marginTop: 5, gap: 4 }}><Text style={{ color: "#C6A86A", fontSize: 12 }}>{mansion.sign} · Decan {mansion.decan} · {mansion.longitudeStart}°–{mansion.longitudeEnd}° · {mansion.element}</Text><Text style={{ color: "#A3B5A8", fontSize: 12 }}>Nakshatra overlay: {mansion.nakshatras.map(n => n.name + " " + n.sharePercent + "%").join(" · ")}</Text><Text style={{ color: "#B7ADC8", fontSize: 12 }}>Manzil overlay: {mansion.manazil.map(n => n.name + " " + n.sharePercent + "%").join(" · ")}</Text></View> : null}</View> : null; })()}{reading.method === "lunar" && (() => { const m = getLunarMansionCard(card.card); return m ? <View style={{ marginTop: 8, gap: 4 }}><Text style={{ color: "#C6A86A", fontSize: 12 }}>{m.sign} · Decan {m.decan} · {m.longitudeStart}°–{m.longitudeEnd}° · {m.element}</Text><Text style={{ color: "#B4B6CA", fontSize: 12 }}>Sign ruler: {m.signRuler} · Elemental family ruler: {m.planetaryRuler} ({m.familySign})</Text><Text style={{ color: "#A3B5A8", fontSize: 12 }}>Nakshatra: {m.nakshatras.map(n => `${n.name} ${n.sharePercent}%`).join(" · ")}</Text><Text style={{ color: "#B7ADC8", fontSize: 12 }}>Manzil: {m.manazil.map(n => `${n.name} ${n.sharePercent}%`).join(" · ")}</Text></View> : null; })()}</View>)}</View><View style={styles.audioRow}><Pressable onPress={() => void listen()} style={({ pressed }) => [styles.listenButton, pressed && styles.pressed]}><MaterialIcons name={isSpeaking ? "stop" : "volume-up"} size={20} color="#101321" /><Text style={styles.listenText}>{isSpeaking ? "Stop listening" : "Listen"}</Text></Pressable><Text style={styles.audioHint}>Uses your device voice</Text></View>{(aiUnavailable || (reading.method === "angelic" && (reading.cardInterpretations?.length ?? 0) !== reading.cards.length)) && (reading.method === "tarot" || reading.method === "lunar" || reading.method === "iching" || reading.method === "angelic" || reading.method === "unified") && <View style={{ marginTop: 18, padding: 14, borderRadius: 12, backgroundColor: "#272230", borderColor: "#725B36", borderWidth: 1 }}><Text style={{ color: "#F2DDAE", fontWeight: "700", marginBottom: 7 }}>{aiUnavailable ? "AI unavailable — showing the saved divination" : "Individual card interpretations are missing"}</Text><Text style={{ color: "#C9C4BD", lineHeight: 20, marginBottom: 12 }}>Your spread is saved. Retry the AI interpretation without drawing again.</Text><Pressable disabled={isGenerating} onPress={() => void completeReading(reading, reading.initialReading)} style={{ paddingVertical: 10, borderRadius: 8, backgroundColor: "#C6A86A", alignItems: "center" }}><Text style={{ color: "#101321", fontWeight: "800" }}>Retry AI interpretation</Text></Pressable></View>}<Text style={styles.readingKicker}>AN ADDRESS FOR THIS MOMENT</Text><Text style={styles.reflection}>{reading.initialReading}</Text><Pressable onPress={() => router.push("/(tabs)/companion")} style={({ pressed }) => [styles.companionButton, pressed && styles.pressed]}><View style={styles.companionIcon}><MaterialIcons name="chat-bubble" size={20} color="#C6A86A" /></View><View style={styles.companionCopy}><Text style={styles.companionTitle}>Continue with the companion</Text><Text style={styles.companionSub}>Ask about a card, a position, or what the spread is asking of you.</Text></View><MaterialIcons name="chevron-right" size={22} color="#AEB3C0" /></Pressable><PrimaryButton label="Begin another reading" onPress={() => void beginAgain()} icon="refresh" muted /></> : null}</ScrollView></ScreenContainer>;
  }

  return <ScreenContainer className="p-5" containerClassName="bg-[#101321]"><ScrollView contentContainerStyle={styles.homeContent} showsVerticalScrollIndicator={false}><View style={styles.homeTopline}><Text style={styles.brand}>NUMINOUS PATH</Text><View style={styles.privatePill}><MaterialIcons name="lock-outline" size={13} color="#C6A86A" /><Text style={styles.privatePillText}>PRIVATE</Text></View></View><View style={styles.homeHero}><View style={styles.homeMark}><View style={styles.markGlow} /><MaterialIcons name="nightlight-round" size={42} color="#F5F0E6" /></View><Text style={styles.homeTitle}>Make room for what is asking to be heard.</Text><Text style={styles.homeSubtitle}>Choose a spread, draw here or enter your own cards, then keep the conversation open.</Text></View><View style={styles.homeNote}><MaterialIcons name="info-outline" size={19} color="#7D9077" /><Text style={styles.homeNoteText}>A reading offers reflection, not a verdict. Your life remains your own.</Text></View><View style={styles.homeSpacer} /><PrimaryButton label="Begin a reading" onPress={() => go("intention")} /><Text style={styles.homeFooter}>TAROT · ASTROLOGY & DECANS · NAKSHATRAS · MANAZIL · KABBALAH · I CHING · SHEM ANGELS · UNIFIED ORACLE · COMPANION</Text></ScrollView></ScreenContainer>;
}

const styles = StyleSheet.create({
  pressed: { opacity: 0.78, transform: [{ scale: 0.98 }] },
  disabled: { opacity: 0.5 },
  homeContent: { flexGrow: 1, paddingBottom: 22 },
  homeTopline: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginTop: 8 },
  brand: { color: "#F5F0E6", fontSize: 12, fontWeight: "800", letterSpacing: 2.2 },
  privatePill: { flexDirection: "row", gap: 5, alignItems: "center", borderWidth: 1, borderColor: "#2F3445", borderRadius: 99, paddingHorizontal: 9, paddingVertical: 5 },
  privatePillText: { color: "#C6A86A", fontSize: 10, fontWeight: "800", letterSpacing: 1 },
  homeHero: { alignItems: "center", marginTop: 52, paddingHorizontal: 14 },
  homeMark: { height: 106, width: 106, alignItems: "center", justifyContent: "center", borderWidth: 1, borderColor: "#4D4534", borderRadius: 53, marginBottom: 31, overflow: "hidden" },
  markGlow: { position: "absolute", height: 76, width: 76, borderRadius: 38, backgroundColor: "#C6A86A", opacity: 0.16 },
  homeTitle: { color: "#F5F0E6", fontSize: 35, lineHeight: 42, fontWeight: "700", letterSpacing: -1.1, textAlign: "center" },
  homeSubtitle: { color: "#B0B4C1", fontSize: 16, lineHeight: 24, textAlign: "center", marginTop: 17, maxWidth: 320 },
  homeNote: { flexDirection: "row", alignItems: "flex-start", gap: 10, backgroundColor: "#171B2B", borderWidth: 1, borderColor: "#262B3D", borderRadius: 18, padding: 16, marginTop: 42 },
  homeNoteText: { flex: 1, color: "#B8BCC7", fontSize: 13, lineHeight: 19 },
  homeSpacer: { flex: 1, minHeight: 56 },
  homeFooter: { color: "#73798A", fontSize: 10, fontWeight: "800", letterSpacing: 1.5, textAlign: "center", marginTop: 20 },
  primaryButton: { minHeight: 56, borderRadius: 18, backgroundColor: "#C6A86A", flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 10, paddingHorizontal: 20 },
  secondaryButton: { backgroundColor: "#22283A", borderWidth: 1, borderColor: "#333A4E", marginTop: 12 },
  primaryButtonText: { color: "#101321", fontSize: 16, fontWeight: "800" },
  secondaryButtonText: { color: "#F5F0E6" },
  flowHeader: { flexDirection: "row", alignItems: "center", gap: 13, minHeight: 41 },
  backButton: { height: 40, width: 40, borderRadius: 20, borderWidth: 1, borderColor: "#343A4F", alignItems: "center", justifyContent: "center" },
  step: { color: "#A3A8B6", fontSize: 11, fontWeight: "800", letterSpacing: 1.6 },
  flowContent: { flexGrow: 1, paddingTop: 39, paddingBottom: 18 },
  flatContent: { paddingHorizontal: 20, paddingTop: 18, paddingBottom: 28, gap: 11 },
  flowTitle: { color: "#F5F0E6", fontSize: 31, lineHeight: 38, fontWeight: "700", letterSpacing: -0.8, marginTop: 20 },
  flowCopy: { color: "#AEB3C0", fontSize: 15, lineHeight: 23, marginTop: 13, marginBottom: 7 },
  textInput: { minHeight: 142, color: "#F5F0E6", fontSize: 17, lineHeight: 25, backgroundColor: "#171B2B", borderWidth: 1, borderColor: "#30364A", borderRadius: 18, padding: 16, marginTop: 28 },
  quickLabel: { color: "#7F8596", fontSize: 10, fontWeight: "800", letterSpacing: 1.5, marginTop: 25, marginBottom: 12 },
  chipWrap: { flexDirection: "row", flexWrap: "wrap", gap: 9 },
  questionGroup: { color: "#C6A86A", fontSize: 12, fontWeight: "800", letterSpacing: 0.8, marginTop: 17, marginBottom: 9 },
  chip: { paddingHorizontal: 13, paddingVertical: 10, borderWidth: 1, borderColor: "#343A4F", borderRadius: 99 },
  chipActive: { backgroundColor: "#F5F0E6", borderColor: "#F5F0E6" },
  chipText: { color: "#C7CBD5", fontSize: 13, fontWeight: "600" },
  chipTextActive: { color: "#101321" },
  flowSpacer: { flex: 1, minHeight: 32 },
  methodCard: { flexDirection: "row", alignItems: "center", gap: 14, backgroundColor: "#171B2B", borderRadius: 20, borderWidth: 1, borderColor: "#30364A", padding: 16, marginTop: 22 },
  methodSelected: { borderColor: "#C6A86A" },
  methodIcon: { height: 48, width: 48, borderRadius: 15, alignItems: "center", justifyContent: "center" },
  methodCopy: { flex: 1 },
  methodName: { color: "#F5F0E6", fontSize: 17, fontWeight: "800" },
  methodDescription: { color: "#AEB3C0", fontSize: 13, lineHeight: 18, marginTop: 3 },
  spreadCard: { flexDirection: "row", gap: 13, backgroundColor: "#171B2B", borderRadius: 20, borderWidth: 1, borderColor: "#30364A", padding: 15, alignItems: "center" },
  spreadNumber: { width: 42, height: 42, borderRadius: 14, alignItems: "center", justifyContent: "center" },
  spreadNumberText: { color: "#101321", fontWeight: "900", fontSize: 16 },
  spreadCopy: { flex: 1 },
  spreadName: { color: "#F5F0E6", fontSize: 16, fontWeight: "800" },
  spreadDescription: { color: "#B0B5C1", fontSize: 13, lineHeight: 18, marginTop: 3 },
  spreadPositions: { color: "#7F8798", fontSize: 10, lineHeight: 15, fontWeight: "700", letterSpacing: 0.4, marginTop: 6 },
  searchInput: { minHeight: 51, borderRadius: 16, backgroundColor: "#171B2B", borderWidth: 1, borderColor: "#30364A", color: "#F5F0E6", paddingHorizontal: 15, fontSize: 15, marginTop: 23 },
  reversedRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", backgroundColor: "#171B2B", borderWidth: 1, borderColor: "#30364A", borderRadius: 16, padding: 14, marginTop: 12 },
  reversedTitle: { color: "#F5F0E6", fontSize: 14, fontWeight: "800" },
  reversedCopy: { color: "#AEB3C0", fontSize: 12, lineHeight: 17, maxWidth: 245, marginTop: 3 },
  deckLabel: { color: "#7E8595", fontSize: 10, fontWeight: "800", letterSpacing: 1.5, marginTop: 25, marginBottom: 4 },
  deckCard: { minHeight: 55, flexDirection: "row", alignItems: "center", justifyContent: "space-between", borderBottomWidth: 1, borderBottomColor: "#262D40", paddingHorizontal: 3 },
  deckCardName: { color: "#E7E2D8", fontSize: 15, fontWeight: "700" },
  emptySearch: { color: "#AEB3C0", fontSize: 14, textAlign: "center", marginTop: 25 },
  readingContent: { paddingTop: 24, paddingBottom: 26 },
  loadingReading: { minHeight: 410, alignItems: "center", justifyContent: "center", paddingHorizontal: 40 },
  loadingTitle: { color: "#F5F0E6", fontSize: 20, fontWeight: "800", textAlign: "center", marginTop: 20 },
  loadingCopy: { color: "#AEB3C0", fontSize: 14, lineHeight: 21, textAlign: "center", marginTop: 8 },
  readingSpreadHeader: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  symbolMethod: { color: "#C6A86A", fontSize: 10, fontWeight: "800", letterSpacing: 1.5 },
  readingCount: { color: "#8990A0", fontSize: 10, fontWeight: "800", letterSpacing: 1.4 },
  cardStack: { marginTop: 13, gap: 8 },
  readingCard: { padding: 14, backgroundColor: "#171B2B", borderRadius: 15, borderWidth: 1, borderColor: "#2B3245" },
  positionName: { color: "#8890A0", fontSize: 10, fontWeight: "800", letterSpacing: 1.3 },
  cardName: { color: "#F5F0E6", fontSize: 16, fontWeight: "800", marginTop: 4 },
  audioRow: { flexDirection: "row", alignItems: "center", gap: 12, marginTop: 21 },
  listenButton: { minHeight: 43, backgroundColor: "#C6A86A", borderRadius: 14, paddingHorizontal: 15, flexDirection: "row", alignItems: "center", gap: 8 },
  listenText: { color: "#101321", fontSize: 14, fontWeight: "900" },
  audioHint: { color: "#858C9D", fontSize: 12 },
  readingKicker: { color: "#C6A86A", fontSize: 10, fontWeight: "800", letterSpacing: 1.7, marginTop: 29 },
  reflection: { color: "#E1DDD3", fontSize: 17, lineHeight: 29, marginTop: 14 },
  companionButton: { flexDirection: "row", alignItems: "center", gap: 12, borderRadius: 19, padding: 15, borderWidth: 1, borderColor: "#394052", backgroundColor: "#1A2030", marginTop: 28 },
  companionIcon: { height: 42, width: 42, borderRadius: 14, alignItems: "center", justifyContent: "center", backgroundColor: "#252C3E" },
  companionCopy: { flex: 1 },
  companionTitle: { color: "#F5F0E6", fontSize: 15, fontWeight: "800" },
  companionSub: { color: "#ABB1BF", fontSize: 12, lineHeight: 18, marginTop: 3 },
});
