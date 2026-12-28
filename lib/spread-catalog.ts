import type { TarotSpread } from "./tarot-spreads";

type Accent = TarotSpread["accent"];
const make = (id: string, name: string, description: string, positions: string[], accent: Accent = "gold"): TarotSpread => ({
  id, name, description, positions, accent,
});

export const TAROT_SPREADS: TarotSpread[] = [
  make("one-card", "One Card", "One image for the matter before you.", ["The matter"], "gold"),
  make("three-card", "Three Card", "What is known, what is hidden, what must be done.", ["What is known", "What is hidden", "What must be done"], "moss"),
  make("past-present-future", "Past · Present · Future", "The ground you left, what is uncovered now, and what comes next.", ["Past", "Present", "Future"]),
  make("relationship", "Relationship", "You, the other, the bond, and what asks to be faced.", ["You", "The other", "The bond", "What must be faced"], "clay"),
  make("celtic-cross", "Celtic Cross", "A ten-card map for the whole matter and its horizon.", ["The heart of it", "What crosses it", "What is beneath", "What is behind", "What is above", "What approaches", "Your stance", "The field around you", "Hope and fear", "Where it is leading"], "ink"),
  make("decision", "The Decision", "Compare two paths and the consequences of each.", ["The choice before you", "Path A: its promise", "Path A: its cost", "Path B: its promise", "Path B: its cost", "What you are overlooking", "The wiser next step"], "moss"),
  make("horseshoe", "Horseshoe", "Trace the forces shaping a situation and its likely direction.", ["Past influence", "Present condition", "Hidden influence", "Obstacle", "Outside influence", "Guidance", "Likely direction"], "ink"),
  make("crossroads", "Crossroads", "Understand the threshold, competing pulls, and the road opening.", ["Where you stand", "What is ending", "What is calling", "What blocks the crossing", "What supports you", "The threshold choice", "The road opened"], "clay"),
  make("shadow-work", "Shadow & Integration", "Bring an avoided pattern into awareness and integration.", ["The visible self", "The disowned pattern", "Its origin", "What it protects", "What it costs", "The gift within it", "A practice of integration"], "ink"),
  make("career-purpose", "Work & Vocation", "Examine purpose, resources, obstacles, and sustainable direction.", ["Current work condition", "Your deeper calling", "Strength to use", "Skill to develop", "External opportunity", "Practical obstacle", "Next aligned move"], "moss"),
  make("healing-renewal", "Healing & Renewal", "Explore what is depleted, what can be restored, and how to begin.", ["What needs attention", "What has been carried", "What can be released", "What nourishes you", "Available support", "The first restorative step"], "clay"),
  make("seven-day", "Seven-Day Outlook", "A focused sequence for the coming seven days.", ["Day one: opening tone", "Day two: emerging influence", "Day three: point of attention", "Day four: turning point", "Day five: opportunity", "Day six: needed adjustment", "Day seven: integration"], "gold"),
  make("month-ahead", "Month Ahead", "Read the month's central theme, phases, and culmination.", ["The month's theme", "What begins", "What grows", "What challenges", "What supports", "What must change", "The month's culmination"], "gold"),
  make("truth-underneath", "Truth Beneath the Surface", "Separate appearance, motive, omission, and what is ready to be known.", ["What appears true", "What is actually operating", "What is concealed", "What is misunderstood", "What evidence matters", "What becomes clear"], "ink"),
  make("spiritual-path", "Spiritual Path", "Explore the present lesson, inner resource, and embodied practice.", ["Where you are on the path", "The lesson now", "The inner resource", "The resistance", "The guide or teaching", "The practice", "The next threshold"], "moss"),
];

export const LUNAR_SPREADS: TarotSpread[] = [
  make("lunar-one", "One Mansion", "A single decan card as the address of the moment.", ["The active decan"], "gold"),
  make("lunar-three", "Threefold Sky", "Read the current influence, its hidden root, and its movement.", ["The visible influence", "The hidden root", "The movement ahead"], "moss"),
  make("lunar-cycle", "Lunar Cycle", "Trace the opening, fullness, waning, and integration of a matter.", ["The seed", "The waxing force", "The full expression", "The waning lesson", "The integration"], "gold"),
  make("lunar-cross", "Mansion Cross", "A cross-shaped reading of the forces around this moment.", ["The central condition", "The crossing influence", "The root", "The approaching force", "The higher perspective"], "ink"),
  make("lunar-path", "Path Through the Mansions", "Follow the sequence from present station to emerging direction.", ["The current station", "What precedes it", "What follows", "The passage", "The destination"], "moss"),
  make("lunar-decan", "Decan & Ruler", "Examine the decan, its planetary ruler, and how its force is expressed.", ["The decan's condition", "Its ruling force", "How the ruler acts", "What intensifies it", "How to work with it"], "clay"),
  make("lunar-nakshatra", "Nakshatra Influence", "Explore the lunar mansion's character and its overlapping influences.", ["The dominant Nakshatra", "Its motivating impulse", "Its challenge", "Its supporting influence", "Its invitation"], "gold"),
  make("lunar-manzil", "Manzil Passage", "Read the Arabic lunar station as a sequence of condition and counsel.", ["The station now", "What is being cultivated", "What must be guarded", "The favorable action", "The outcome of wise timing"], "ink"),
  make("lunar-relationship", "Celestial Relationship", "Examine two people, their shared field, and the changing conditions.", ["Your current station", "Their current station", "The shared field", "The point of friction", "The point of harmony", "The next movement"], "clay"),
  make("lunar-decision", "Celestial Crossroads", "Compare two courses through timing, support, and consequence.", ["The threshold", "Course A: its current", "Course A: its cost", "Course B: its current", "Course B: its cost", "The timing counsel", "The grounded choice"], "moss"),
  make("lunar-work", "Vocation & Timing", "Assess work, opportunity, and the rhythm for taking action.", ["Work's present climate", "The opportunity", "The decan's support", "The obstacle", "The right preparation", "The next opening"], "gold"),
  make("lunar-shadow", "Hidden Currents", "Bring the unseen pattern and its recurring lunar signatures into view.", ["The surface pattern", "The hidden current", "The recurring lesson", "What feeds it", "What interrupts it", "The way forward"], "ink"),
  make("lunar-seven", "Seven Stations", "A seven-part outlook through the next phase of a matter.", ["Opening station", "First influence", "Second influence", "The pivot", "The challenge", "The opportunity", "The integration"], "moss"),
  make("lunar-year", "Long Cycle", "Read the broader cycle and the stations that mark its development.", ["The cycle's theme", "The first phase", "The growth phase", "The test", "The transition", "The harvest", "The lasting lesson"], "gold"),
  make("lunar-guidance", "Mansion Counsel", "A practical reading of what to cultivate, avoid, and undertake.", ["The present condition", "What to cultivate", "What to avoid", "What is favorable", "What requires patience", "The next right action"], "clay"),
];

export const ANGELIC_SPREADS: TarotSpread[] = [
  make("angel-one", "One Angel", "Receive one angelic address for the matter before you.", ["The angelic message"], "gold"),
  make("angel-three", "Threefold Counsel", "Read the message, the resistance, and the guidance.", ["The message", "What resists it", "The guidance"], "moss"),
  make("angel-past-present-future", "Past · Present · Future", "Trace the spiritual pattern through time.", ["Past influence", "Present lesson", "Emerging direction"], "gold"),
  make("angel-cross", "Angelic Cross", "A five-part reading of the central matter and its surrounding influences.", ["The central message", "The challenge", "The foundation", "The higher counsel", "The way forward"], "ink"),
  make("angel-seven", "Sevenfold Guidance", "A broad counsel across the dimensions of a situation.", ["The heart of the matter", "The gift available", "The obstacle", "The needed virtue", "The support around you", "The action to take", "The lesson to carry"], "moss"),
  make("angel-relationship", "Relationship Blessing & Truth", "Explore the bond, its lesson, and the conduct it asks of each person.", ["Your part in the bond", "Their part in the bond", "The bond's lesson", "What needs healing", "What needs honesty", "The next loving action"], "clay"),
  make("angel-decision", "Choice & Discernment", "Clarify competing paths without surrendering your agency.", ["The choice", "What draws you to A", "The lesson of A", "What draws you to B", "The lesson of B", "What is clouding judgment", "The discerning action"], "gold"),
  make("angel-protection", "Protection & Boundaries", "Examine vulnerability, boundaries, and wise protection.", ["Where you are exposed", "What needs protection", "The boundary to establish", "The strength available", "What to release", "The protective action"], "ink"),
  make("angel-healing", "Restoration & Healing", "Reflect on grief, renewal, support, and the next restorative step.", ["What is wounded", "What has been endured", "What can be released", "What restores", "Who or what supports", "The next step"], "clay"),
  make("angel-purpose", "Calling & Purpose", "Explore gifts, service, resistance, and meaningful work.", ["The gift within you", "The call emerging", "The fear or resistance", "The service required", "The practical step", "The fruit of alignment"], "moss"),
  make("angel-shadow", "Virtue & Shadow", "Recognize a recurring pattern and the virtue that transforms it.", ["The pattern in view", "The shadow beneath", "The virtue being asked", "The temptation to resist", "The practice of change", "The integrated expression"], "ink"),
  make("angel-seven-days", "Seven Days of Counsel", "A seven-part sequence of guidance for the coming week.", ["The week's opening", "What to notice", "What to practice", "The challenge", "The support", "The action", "The week's lesson"], "gold"),
  make("angel-prayer", "Prayer & Intention", "Give shape to an intention through reflection and action.", ["The intention", "What is sincere within it", "What must be surrendered", "What can be asked", "What must be done", "How to embody the answer"], "moss"),
  make("angel-truth", "Truth & Revelation", "Distinguish wish, fear, fact, and the truth you are ready to face.", ["What you hope is true", "What you fear is true", "What is actually shown", "What remains unseen", "What truth asks of you"], "ink"),
  make("angel-threshold", "Threshold & Initiation", "Read the ending, the passage, and the responsibility of a new beginning.", ["What is ending", "What is being released", "The threshold", "The test of passage", "The new responsibility", "The first step"], "clay"),
];

export const ICHING_SPREADS: TarotSpread[] = [
  make("iching-open", "Open I Ching Consultation", "A complete reading of the present condition and its direction. No question required.", ["The present condition"], "moss"),
  make("iching-threefold", "Threefold Consultation", "Separate casts for the situation, its underlying influence, and its direction.", ["The situation as it stands", "The influence beneath the situation", "The direction of change"], "moss"),
  make("iching-past-present-future", "Past · Present · Future", "Three independent casts trace the pattern through time.", ["The formative past", "The present configuration", "The emerging tendency"], "gold"),
  make("iching-decision", "The Decision", "Compare two courses through their conditions and likely tendencies.", ["The decision's true nature", "Course A", "Course A's changing tendency", "Course B", "Course B's changing tendency", "The governing counsel"], "ink"),
  make("iching-relationship", "Relationship & Reciprocity", "Read each side, the shared dynamic, and the way to restore balance.", ["Your present position", "Their present position", "The relationship itself", "The imbalance", "The way toward reciprocity"], "clay"),
  make("iching-work", "Work & Enterprise", "Examine the work's condition, timing, obstacles, and next action.", ["The enterprise now", "The opportunity", "The obstacle", "The timing", "The wise strategy", "The likely development"], "moss"),
  make("iching-crossroads", "Crossroads", "Understand the threshold and the movement required to cross it.", ["Where you stand", "What keeps you here", "What calls you forward", "The danger of haste", "The support available", "The way through"], "gold"),
  make("iching-inner", "Inner Condition", "Explore the inner pattern beneath outer events.", ["The conscious condition", "The hidden condition", "The source of tension", "What restores balance", "The inner change"], "ink"),
  make("iching-obstacle", "Obstacle & Breakthrough", "Identify the obstruction, its lesson, and the conditions for movement.", ["The obstruction", "Its root", "What worsens it", "What helps", "The turning point", "The opening beyond it"], "clay"),
  make("iching-timing", "Timing & Opportunity", "Consider when to advance, wait, prepare, or withdraw.", ["The current timing", "What is ripening", "What is premature", "What requires patience", "The favorable moment", "The action when it arrives"], "moss"),
  make("iching-change", "The Change Process", "Follow a transformation from its first signal to its new form.", ["The old pattern", "The first sign of change", "What is being disrupted", "What must be preserved", "The new pattern", "The integration"], "gold"),
  make("iching-seven", "Seven-Part Situation Map", "A detailed map of the forces surrounding a complex matter.", ["The central situation", "The past influence", "The hidden factor", "The external field", "The obstacle", "The counsel", "The tendency"], "ink"),
  make("iching-family", "Family & Community", "Read roles, shared responsibilities, tensions, and repair.", ["Your role", "The other roles", "The shared pattern", "The source of discord", "The needed boundary", "The path to accord"], "clay"),
  make("iching-spirit", "The Way & the Work", "A reflective consultation on alignment, conduct, and practice.", ["Your present way", "What is out of alignment", "The virtue to cultivate", "The action to take", "The lesson unfolding"], "moss"),
  make("iching-complete", "Complete Hexagram Council", "A six-part consultation; each position receives a full independent six-line cast.", ["The present", "The root", "The hidden influence", "The obstacle", "The counsel", "The outcome"], "gold"),
];

export const UNIFIED_SPREADS: TarotSpread[] = [
  make("unified-threefold", "Unified Threefold", "Three Tarot positions, each carrying a dice-generated I Ching line; six cards form one hexagram. Eligible decanic minors carry their two Shem angels.", ["Core condition", "Hidden influence", "Direction of movement"], "gold"),
  make("unified-cross", "Unified Cross", "A five-position Hermetic synthesis with five generated I Ching lines; the hexagram remains partial.", ["The heart of the matter", "The crossing force", "The hidden root", "The approaching influence", "The way forward"], "ink"),
  make("unified-celtic", "Unified Celtic Cross", "A ten-position Hermetic reading with one complete hexagram and four additional I Ching lines.", ["The heart of it", "What crosses it", "What is beneath", "What is behind", "What is above", "What approaches", "Your stance", "The field around you", "Hope and fear", "Where it is leading"], "ink"),
  make("unified-relationship", "Unified Relationship", "Explore both sides, the bond, and the deeper pattern across the Hermetic angel, line, and Kabbalah layers.", ["You in the bond", "The other in the bond", "The shared field", "The hidden pattern", "The challenge", "The next movement"], "clay"),
  make("unified-decision", "Unified Decision", "Compare two paths and their consequences through the Hermetic Tarot and its generated I Ching line sequence.", ["The choice", "Path A: promise", "Path A: cost", "Path B: promise", "Path B: cost", "What is overlooked", "The wiser action"], "moss"),
  make("unified-crossroads", "Unified Crossroads", "Read the threshold, resistance, support, and direction.", ["Where you stand", "What is ending", "What calls", "What blocks", "What supports", "The crossing", "The road ahead"], "gold"),
  make("unified-shadow", "Unified Shadow Work", "Bring a recurring pattern into view and identify its path toward integration.", ["The visible pattern", "The hidden root", "What it protects", "What it costs", "The transforming insight", "The integrating action"], "ink"),
  make("unified-purpose", "Unified Purpose & Vocation", "Explore calling, gifts, obstacles, timing, and practical movement.", ["The present vocation", "The deeper calling", "The gift to use", "The obstacle", "The opportunity", "The next step"], "moss"),
  make("unified-healing", "Unified Renewal", "Read depletion, release, support, and the movement toward renewal.", ["What needs attention", "What is being carried", "What can be released", "What restores", "The available support", "The next restorative step"], "clay"),
  make("unified-horseshoe", "Unified Horseshoe", "A seven-position overview with one complete hexagram and one additional line.", ["Past influence", "Present condition", "Hidden influence", "Obstacle", "External influence", "Counsel", "Likely direction"], "ink"),
  make("unified-seven", "Unified Sevenfold Map", "A broad synthesis across the central issue and six surrounding dimensions.", ["The central issue", "The root", "The unseen factor", "The challenge", "The resource", "The counsel", "The direction"], "gold"),
  make("unified-month", "Unified Month Ahead", "A seven-position outlook with one complete hexagram and one additional line.", ["The month's theme", "What begins", "What develops", "The challenge", "The opportunity", "The adjustment", "The culmination"], "moss"),
  make("unified-truth", "Unified Truth Beneath", "Separate appearance, hidden dynamics, conflict, and the clearest response.", ["What appears", "What is operating beneath", "What is concealed", "Where traditions converge", "Where they differ", "What truth asks"], "ink"),
  make("unified-spiritual", "Unified Spiritual Path", "Explore the lesson, inner resource, and embodied spiritual practice.", ["The present station", "The lesson", "The inner resource", "The resistance", "The higher perspective", "The practice", "The next threshold"], "clay"),
  make("unified-complete", "Unified Complete Consultation", "A ten-position deep reading with one I Ching line per Tarot card and one complete hexagram plus four additional lines.", ["The central matter", "Its origin", "The hidden influence", "The past", "The conscious aim", "The approaching change", "Your agency", "The outside field", "Hope and fear", "The integrated direction"], "gold"),
];
