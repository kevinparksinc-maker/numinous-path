import type { ActiveReading, CardSelection } from "../shared/reading";

function purposeFor(position: string, spreadDescription: string): string {
  const label = position.replace(/^Tarot\s*[·:]\s*/i, "").trim();
  const value = label.toLowerCase();
  const rules: Array<[RegExp, string]> = [
    [/choice|decision|crossroads|threshold choice/, "Define the actual decision point and the competing considerations that make this a choice. Do not decide for the reader; clarify what the symbol says about the decision itself."],
    [/field around|outside influence|external|environment|surrounding/, "Read the external conditions, people, institutions, or environmental pressures surrounding the subject. Keep these distinct from the querent's own stance."],
    [/above|conscious|aspiration|what is calling|higher perspective/, "Read the conscious aim, stated ideal, guiding perspective, or force the situation is moving toward. Compare it with the underlying and practical positions."],
    [/active decan|dominant nakshatra|station now|current station/, "Identify the active celestial or temporal signature represented by this position and explain its specific influence within the spread's question."],
    [/motivating impulse|impulse/, "Identify the underlying drive or animating principle represented here and how it shapes the matter."],
    [/what is ending|release|waning/, "Identify what is completing, declining, or ready to be released, and explain how that transition affects what follows."],
    [/cultivat|preserv|nourish|restore|healing/, "Identify what should be protected, strengthened, restored, or deliberately developed in response to the situation."],
    [/day two|day 2|second influence|growth phase|waxing/, "Read this as a developing phase: show how the opening condition is gaining form and what it sets in motion."],
    [/day three|day 3|third influence|full expression|harvest/, "Read this as a fuller expression or midpoint of the sequence, showing what has become visible or reached maturity."],
    [/pivot|turning point|day four|day 4|transition/, "Read this as a turning point: explain what changes here and how it redirects the preceding pattern toward what follows."],
    [/past|behind|preced|origin|root|foundation|formative|what has been carried/, "Investigate the history, originating condition, or accumulated influence that has shaped the matter. Distinguish what is still active from what is merely background."],
    [/present|current|now|heart|central|where you stand|situation as it stands|condition/, "Define the matter's current state. Establish what is actually operating now before interpreting movement or advice."],
    [/future|outcome|direction|leading|approach|emerging|what follows|next movement|culminat|destination|tendency/, "Describe the trajectory or developing tendency indicated by the symbol. Treat it as conditional movement, not an unavoidable prediction."],
    [/hidden|beneath|unseen|concealed|shadow|what is actually operating|underlying|secret/, "Investigate the less visible driver, assumption, pressure, or pattern beneath the surface. Do not turn 'hidden' into proof of deception or secret intent."],
    [/obstacle|challenge|block|cross|friction|resistance|test|danger|cost|what worsens/, "Identify the specific friction, limitation, risk, or opposing force and explain how it affects the central matter."],
    [/support|resource|strength|gift|help|opportunity|what nourishes|available/, "Identify the resource, opening, capacity, or support available and explain how it can materially affect the situation."],
    [/you|your part|your stance|your role|your present position/, "Read this as the querent's position, agency, conduct, or experience within the stated subject—not as a generic description of their personality."],
    [/their|other|other role|other side/, "Read this as the other party or external side named by the position. Do not claim access to private thoughts or motives; focus on observable dynamics and symbolic indications."],
    [/bond|relationship|shared field|reciprocity|between|connection/, "Examine the interaction itself: mutual pattern, exchange, balance, tension, or connection. Do not merely repeat either party's individual position."],
    [/path a|course a|option a|choice a|promise/, "Evaluate the first named option on its own terms: what it offers, how it operates, and what the symbol says about its fit with the question."],
    [/path b|course b|option b|choice b/, "Evaluate the second named option on its own terms, then preserve a fair comparison with the other path rather than treating it as an afterthought."],
    [/hope|fear|expectation/, "Separate aspiration, anxiety, and projection from the external conditions shown elsewhere in the spread. This position describes the emotional lens, not proof of an outcome."],
    [/advice|guidance|counsel|action|step|practice|what to do|way forward|how to work/, "Translate the symbol into the specific conduct, decision, practice, or next step relevant to this spread. Make the advice answer the original question."],
    [/timing|when|ripen|premature|patience|opening/, "Assess readiness, sequence, and conditions for action. Avoid inventing a calendar date unless the method supplies one."],
    [/lesson|meaning|virtue|integration|what must be faced|what to cultivate|what to release/, "Identify the central lesson, responsibility, or integration this position asks the reader to recognize."],
    [/begin|seed|opening|first|day \d+/, "Read this as the opening phase of the sequence and establish the tone or first development that later positions build upon."],
    [/middle|pivot|turning|threshold|transition|change/, "Read this as a transition or pivot. Explain what changes here and how it connects the preceding and following positions."],
    [/end|final|lasting|harvest|integration|culmination/, "Read this as the closing or integrating phase. Explain what the earlier positions lead toward and what is carried forward."],
  ];
  const match = rules.find(([pattern]) => pattern.test(value));
  return match?.[1] ?? "Treat the exact position label as the question this symbol must answer. Spread purpose: " + spreadDescription + " Do not replace it with a generic card meaning or invent a role the label does not support.";
}

export function buildPositionIntelligenceContext(reading: ActiveReading, cards: CardSelection[] = reading.cards): string {
  const spreadDescription = reading.spreadDescription?.trim() || "No separate spread description was supplied; use the spread name and exact position labels as the structural guide.";
  const positions = cards.filter((entry) => !entry.position.startsWith("I Ching · Consultation-wide live cast"));
  const definitions = positions.map((entry, index) => {
    const label = entry.position.replace(/^Tarot\s*[·:]\s*/i, "").trim();
    return [
      (index + 1) + ". POSITION: " + entry.position,
      "Position purpose: " + purposeFor(label, spreadDescription),
      "Interpretation requirement: explain why this exact card/symbol answers this exact position in this spread, and what it contributes that the other positions do not.",
    ].join("\n");
  });
  return [
    "POSITIONAL INTELLIGENCE — REQUIRED FOR EVERY POSITION",
    "Spread: " + reading.spreadName,
    "Spread description and intended investigative scope: " + spreadDescription,
    "The position label is not decorative metadata. It defines the investigative question assigned to that card. Interpret the card through that question first, then use its general symbolism only to clarify the position-specific answer.",
    definitions.join("\n\n"),
    "Do not silently rename, merge, skip, or swap positions. If a label is ambiguous, state the narrowest defensible reading supported by the label and spread description rather than inventing a backstory.",
  ].join("\n\n");
}

export function buildRelationshipAnalysisInstruction(reading: ActiveReading, cards: CardSelection[], phase: "analysis" | "synthesis" = "analysis"): string {
  const positions = cards.filter((entry) => !entry.position.startsWith("I Ching · Consultation-wide live cast"));
  const register = positions.map((entry, index) =>
    (index + 1) + ". " + entry.position + " — " + entry.card + (entry.reversed ? " (reversed)" : "")
  ).join("\n");
  return [
    "WHOLE-SPREAD RELATIONSHIP ANALYSIS — ALL POSITIONS MUST BE CONSIDERED",
    "Spread: " + reading.spreadName + ". Purpose: " + (reading.spreadDescription || "Use the position labels as the spread's structural guide."),
    "Question: " + (reading.intention || "No question supplied; interpret the spread openly without inventing a hidden question."),
    "Complete position/card register:",
    register,
    "Analyze the spread as a connected structure, not a stack of isolated definitions. Compare every materially relevant pair and group of positions. Identify which cards reinforce, contradict, qualify, intensify, redirect, explain, or resolve one another. Explain the specific evidence for each relationship.",
    "Track the spread's progression from its opening or root through present conditions, pressures, resources, turning points, counsel, and outcome where those roles exist. Do not force a timeline onto a spread that is not sequential.",
    "Look for repeated motifs, suits, ranks, elements, numbers, figures, themes, changing lines, or correspondences where the divination system supports them. Distinguish meaningful patterns from coincidence; never invent correspondences.",
    "For comparison spreads, compare the alternatives symmetrically. For relationship spreads, distinguish each side from the shared dynamic. For advice/outcome positions, show how earlier positions justify or complicate the guidance.",
    phase === "analysis" ? "Return a compact but substantive relationship map that preserves exact position labels, key agreements, key tensions, the spread overall movement, and what the pattern means for the original question. Do not write the final reading yet." : "Use this complete position register and relationship framework to synthesize the final reading. Explicitly connect the positions and explain the spread overall movement in relation to the original question.",
  ].join("\n\n");
}
