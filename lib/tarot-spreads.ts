export type TarotSpread = {
  id: string;
  name: string;
  description: string;
  positions: string[];
  accent: "gold" | "moss" | "clay" | "ink";
};

export const TAROT_SPREADS: TarotSpread[] = [
  {
    "id": "one-card",
    "name": "One Card",
    "description": "A focused image for the central matter.",
    "positions": [
      "The matter"
    ],
    "accent": "gold"
  },
  {
    "id": "three-card",
    "name": "Three Card",
    "description": "What is known, what is hidden, and what asks to be done.",
    "positions": [
      "What is known",
      "What is hidden",
      "What asks to be done"
    ],
    "accent": "moss"
  },
  {
    "id": "past-present-future",
    "name": "Past · Present · Future",
    "description": "The roots of the matter, its present condition, and its developing direction.",
    "positions": [
      "Past",
      "Present",
      "Future"
    ],
    "accent": "gold"
  },
  {
    "id": "relationship",
    "name": "Relationship",
    "description": "Examine each person, the bond, and the work the relationship requires.",
    "positions": [
      "Your experience",
      "The other person's expressed position",
      "The bond between you",
      "What needs honest attention"
    ],
    "accent": "clay"
  },
  {
    "id": "celtic-cross",
    "name": "Celtic Cross",
    "description": "A ten-position examination of the matter, its pressures, and its likely direction.",
    "positions": [
      "The heart of the matter",
      "The immediate crossing influence",
      "The foundation beneath it",
      "The recent past",
      "The conscious aim",
      "The approaching influence",
      "Your position",
      "The surrounding environment",
      "Hopes and fears",
      "The direction if the pattern continues"
    ],
    "accent": "ink"
  },
  {
    "id": "horseshoe",
    "name": "Horseshoe",
    "description": "Trace the sequence of influences shaping the situation.",
    "positions": [
      "The past influence",
      "The present condition",
      "What is hidden",
      "The obstacle",
      "The external influence",
      "The advice",
      "The likely development"
    ],
    "accent": "moss"
  },
  {
    "id": "decision",
    "name": "Decision & Consequence",
    "description": "Compare the two paths without surrendering your judgment to the cards.",
    "positions": [
      "The choice before you",
      "What supports path A",
      "The cost of path A",
      "What supports path B",
      "The cost of path B",
      "What you have not considered",
      "The wisest basis for choice"
    ],
    "accent": "clay"
  },
  {
    "id": "shadow-work",
    "name": "Shadow Work",
    "description": "Bring a recurring pattern into view with compassion and accountability.",
    "positions": [
      "The pattern you can see",
      "What feeds it beneath awareness",
      "What it protects you from",
      "What it costs",
      "The truth to integrate",
      "A grounded next step"
    ],
    "accent": "ink"
  },
  {
    "id": "career",
    "name": "Work & Vocation",
    "description": "Examine present work, capacity, constraints, and a practical direction.",
    "positions": [
      "Your present work condition",
      "Your strongest resource",
      "The constraint or friction",
      "An overlooked opportunity",
      "What needs development",
      "The next practical move"
    ],
    "accent": "gold"
  },
  {
    "id": "healing",
    "name": "Healing & Restoration",
    "description": "Explore the wound, the resources available, and the conditions for repair.",
    "positions": [
      "What asks for care",
      "The source or history",
      "What is supporting recovery",
      "What is obstructing it",
      "What can be released",
      "A restorative practice"
    ],
    "accent": "moss"
  },
  {
    "id": "as-above-so-below",
    "name": "As Above, So Below",
    "description": "Explore the connection between divine guidance, your present position, the earthly foundation, and the thoughts and actions moving in light and shadow. The bottom-of-the-deck card is the foundation of the entire reading.",
    "positions": [
      "Where You Stand",
      "Your Connection to the Divine",
      "So Below",
      "Thoughts in the Light",
      "Thoughts in the Shadow",
      "Actions in the Light",
      "Actions in the Shadow",
      "Bottom of the Deck · Foundation"
    ],
    "accent": "gold"
  },
  {
    "id": "crossroads",
    "name": "Crossroads",
    "description": "Clarify what is ending, what is opening, and what must be chosen.",
    "positions": [
      "Where you stand",
      "What is closing",
      "What is opening",
      "What pulls you backward",
      "What calls you forward",
      "The threshold action"
    ],
    "accent": "clay"
  },
  {
    "id": "seven-day",
    "name": "Seven-Day Outlook",
    "description": "A short-range map for the coming week, one position for each day.",
    "positions": [
      "Day 1 · Monday",
      "Day 2 · Tuesday",
      "Day 3 · Wednesday",
      "Day 4 · Thursday",
      "Day 5 · Friday",
      "Day 6 · Saturday",
      "Day 7 · Sunday"
    ],
    "accent": "gold"
  },
  {
    "id": "self-knowledge",
    "name": "Self-Knowledge",
    "description": "Examine identity, values, inner resources, and the next stage of growth.",
    "positions": [
      "The self you are expressing",
      "A value asking to be honored",
      "A strength you underuse",
      "A belief ready for review",
      "What wants to emerge",
      "How to embody it"
    ],
    "accent": "ink"
  },
  {
    "id": "conflict",
    "name": "Conflict & Reconciliation",
    "description": "Separate the visible dispute from its underlying needs and possible repair.",
    "positions": [
      "The visible disagreement",
      "Your stake and need",
      "The other side as observable",
      "The underlying tension",
      "A boundary or truth required",
      "A constructive opening"
    ],
    "accent": "clay"
  },
  {
    "id": "manifestation",
    "name": "Intention into Action",
    "description": "Translate aspiration into conditions, choices, and sustained action.",
    "positions": [
      "The intention",
      "What is already in motion",
      "The resource available",
      "The limiting assumption",
      "The action required",
      "What will show genuine progress"
    ],
    "accent": "moss"
  }
];

export const LUNAR_SPREADS: TarotSpread[] = [
  {
    "id": "lunar-open",
    "name": "Lunar Mansion · Open Consultation",
    "description": "A single mansion-mapped card to illuminate the present lunar condition.",
    "positions": [
      "The lunar condition"
    ],
    "accent": "moss"
  },
  {
    "id": "lunar-cycle",
    "name": "Lunar Cycle",
    "description": "Follow a matter through emergence, growth, culmination, and release.",
    "positions": [
      "The seed",
      "Waxing influence",
      "The approaching culmination",
      "What is illuminated",
      "What is waning",
      "What must be released"
    ],
    "accent": "gold"
  },
  {
    "id": "lunar-timing",
    "name": "Timing & Readiness",
    "description": "Explore readiness and conditions rather than treating symbolism as a calendar prediction.",
    "positions": [
      "The present timing condition",
      "What is ripening",
      "What is premature",
      "The favorable condition",
      "The practical readiness test"
    ],
    "accent": "moss"
  },
  {
    "id": "lunar-relationship",
    "name": "Lunar Relationship",
    "description": "Read relational rhythm, mutual needs, and the conditions for steadier connection.",
    "positions": [
      "Your emotional climate",
      "The other person's visible climate",
      "The shared rhythm",
      "A point of mismatch",
      "What nourishes connection",
      "The next honest exchange"
    ],
    "accent": "clay"
  },
  {
    "id": "lunar-work",
    "name": "Lunar Work & Prosperity",
    "description": "Explore work rhythms, resources, and opportunities for tangible progress.",
    "positions": [
      "The current work climate",
      "Your productive strength",
      "The resource in reach",
      "The constraint",
      "An opening for growth",
      "The next grounded effort"
    ],
    "accent": "gold"
  },
  {
    "id": "lunar-crossroads",
    "name": "Lunar Crossroads",
    "description": "Identify what is passing, what is gathering, and where commitment is needed.",
    "positions": [
      "The threshold",
      "What is passing",
      "What is gathering",
      "The competing pull",
      "The necessary choice",
      "The first step"
    ],
    "accent": "ink"
  },
  {
    "id": "lunar-shadow",
    "name": "Lunar Shadow & Renewal",
    "description": "Observe recurring patterns and the conditions under which they can change.",
    "positions": [
      "The recurring pattern",
      "Its hidden nourishment",
      "Its protective purpose",
      "Its cost",
      "The balancing influence",
      "A renewal practice"
    ],
    "accent": "clay"
  },
  {
    "id": "lunar-healing",
    "name": "Lunar Healing",
    "description": "Map the conditions for restoration, patience, and renewed strength.",
    "positions": [
      "What needs tending",
      "The depleted area",
      "The available support",
      "What disrupts recovery",
      "The restorative rhythm",
      "A sustainable next step"
    ],
    "accent": "moss"
  },
  {
    "id": "lunar-family",
    "name": "Home & Family",
    "description": "Examine belonging, household patterns, care, and boundaries.",
    "positions": [
      "The household atmosphere",
      "An inherited pattern",
      "A current need",
      "A source of support",
      "A boundary to clarify",
      "What can strengthen belonging"
    ],
    "accent": "gold"
  },
  {
    "id": "lunar-creative",
    "name": "Creative Fertility",
    "description": "Explore the conditions that help an idea or creative work take form.",
    "positions": [
      "The creative seed",
      "What inspires it",
      "What gives it structure",
      "What blocks expression",
      "The next experiment",
      "How to sustain momentum"
    ],
    "accent": "clay"
  },
  {
    "id": "lunar-seven",
    "name": "Seven-Mansion Outlook",
    "description": "A seven-position sequence for observing the week's changing conditions.",
    "positions": [
      "Opening condition",
      "What gathers",
      "What requires patience",
      "What becomes visible",
      "A useful opportunity",
      "What to avoid forcing",
      "The week's integration"
    ],
    "accent": "ink"
  },
  {
    "id": "lunar-purpose",
    "name": "Purpose & Direction",
    "description": "Examine alignment between values, capacity, and the work ahead.",
    "positions": [
      "The direction calling",
      "The value beneath it",
      "A natural capacity",
      "A misalignment",
      "What must be learned",
      "The next aligned action"
    ],
    "accent": "gold"
  },
  {
    "id": "lunar-release",
    "name": "Release & Completion",
    "description": "Understand what has reached completion and how to leave it well.",
    "positions": [
      "What is complete",
      "What still binds you",
      "What deserves gratitude",
      "What must be relinquished",
      "What remains to carry forward",
      "The closing act"
    ],
    "accent": "moss"
  },
  {
    "id": "lunar-community",
    "name": "Community & Alliances",
    "description": "Read group dynamics, reciprocal support, and shared responsibilities.",
    "positions": [
      "Your place in the group",
      "The group's present condition",
      "A shared strength",
      "A point of strain",
      "The needed contribution",
      "The healthier arrangement"
    ],
    "accent": "clay"
  },
  {
    "id": "lunar-integration",
    "name": "Lunar Integration",
    "description": "Bring the mansion's symbolic themes into a coherent practical response.",
    "positions": [
      "The central lunar theme",
      "The strongest supporting influence",
      "The complicating influence",
      "What is changing",
      "What remains stable",
      "The integrated response"
    ],
    "accent": "ink"
  }
];

export const ANGELIC_SPREADS: TarotSpread[] = [
  {
    "id": "angelic-open",
    "name": "Angelic · Open Counsel",
    "description": "A single angelic symbol for a question or open consultation.",
    "positions": [
      "The counsel before you"
    ],
    "accent": "gold"
  },
  {
    "id": "angelic-guidance",
    "name": "Guidance & Discernment",
    "description": "Distinguish the central lesson, the distortion, and the wise response.",
    "positions": [
      "The central counsel",
      "What clouds discernment",
      "The virtue to cultivate",
      "The action aligned with integrity"
    ],
    "accent": "moss"
  },
  {
    "id": "angelic-protection",
    "name": "Protection & Boundaries",
    "description": "Explore vulnerability, protection, and responsible boundaries.",
    "positions": [
      "Where protection is needed",
      "The vulnerability to recognize",
      "A source of strength",
      "The boundary to establish",
      "The wise response"
    ],
    "accent": "ink"
  },
  {
    "id": "angelic-healing",
    "name": "Healing & Consolation",
    "description": "Attend to pain, support, and the patient work of restoration.",
    "positions": [
      "The wound asking to be witnessed",
      "The comfort available",
      "What needs forgiveness or release",
      "The strength returning",
      "A compassionate next step"
    ],
    "accent": "clay"
  },
  {
    "id": "angelic-relationship",
    "name": "Love & Reconciliation",
    "description": "Examine truth, repair, mutual responsibility, and relational integrity.",
    "positions": [
      "Your heart's position",
      "The other person's observable position",
      "The truth between you",
      "What may be reconciled",
      "The boundary that remains necessary",
      "The next honest act"
    ],
    "accent": "gold"
  },
  {
    "id": "angelic-purpose",
    "name": "Calling & Purpose",
    "description": "Explore vocation through gifts, responsibility, and service.",
    "positions": [
      "The calling taking shape",
      "A gift to develop",
      "A fear or distraction",
      "The responsibility involved",
      "How to serve through action"
    ],
    "accent": "moss"
  },
  {
    "id": "angelic-wisdom",
    "name": "Wisdom & Learning",
    "description": "Identify what is known, what remains unclear, and what study is needed.",
    "positions": [
      "The question beneath the question",
      "Knowledge already available",
      "What is misunderstood",
      "The teacher or resource to seek",
      "The lesson to embody"
    ],
    "accent": "ink"
  },
  {
    "id": "angelic-courage",
    "name": "Courage in Adversity",
    "description": "Name the pressure, the courage required, and the next sound action.",
    "positions": [
      "The adversity",
      "The strength already present",
      "The fear to face clearly",
      "The support to accept",
      "The courageous next step"
    ],
    "accent": "clay"
  },
  {
    "id": "angelic-justice",
    "name": "Justice & Truth",
    "description": "Examine fairness, evidence, responsibility, and proportionate action.",
    "positions": [
      "The matter requiring truth",
      "What is established",
      "What remains unverified",
      "Your responsibility",
      "A fair and proportionate response"
    ],
    "accent": "gold"
  },
  {
    "id": "angelic-prosperity",
    "name": "Provision & Stewardship",
    "description": "Consider resources, work, generosity, and responsible stewardship.",
    "positions": [
      "The present resource condition",
      "A capacity to use well",
      "An obstacle to provision",
      "A wise opportunity",
      "The stewardship required"
    ],
    "accent": "moss"
  },
  {
    "id": "angelic-transition",
    "name": "Transition & Release",
    "description": "Meet endings and change without mistaking symbolism for certainty.",
    "positions": [
      "What is changing",
      "What must be mourned",
      "What remains trustworthy",
      "What is ready to begin",
      "The step across the threshold"
    ],
    "accent": "ink"
  },
  {
    "id": "angelic-family",
    "name": "Family & Belonging",
    "description": "Explore loyalty, care, inherited patterns, and healthy limits.",
    "positions": [
      "The family pattern at work",
      "A bond to honor",
      "A burden to stop carrying",
      "A needed boundary",
      "A path toward healthier belonging"
    ],
    "accent": "clay"
  },
  {
    "id": "angelic-service",
    "name": "Service & Leadership",
    "description": "Examine authority as responsibility, contribution, and ethical influence.",
    "positions": [
      "Where leadership is asked of you",
      "Whom your choices affect",
      "A strength to offer",
      "A temptation to resist",
      "The service-minded action"
    ],
    "accent": "gold"
  },
  {
    "id": "angelic-night",
    "name": "Dreams & Inner Listening",
    "description": "Approach inner imagery with humility, context, and grounded discernment.",
    "positions": [
      "The image or feeling to attend to",
      "The personal context",
      "A possible symbolic theme",
      "What should not be assumed",
      "A grounded way to explore it"
    ],
    "accent": "moss"
  },
  {
    "id": "angelic-integration",
    "name": "Angelic Integration",
    "description": "Synthesize the counsel into a coherent and practical response.",
    "positions": [
      "The primary counsel",
      "A supporting virtue",
      "A challenge to that counsel",
      "What needs to be accepted",
      "The response to embody"
    ],
    "accent": "ink"
  }
];

export const ICHING_SPREADS: TarotSpread[] = [
  {
    "id": "iching-open",
    "name": "Open I Ching Consultation",
    "description": "A complete six-line cast for the present condition. No question is required.",
    "positions": [
      "The present condition"
    ],
    "accent": "moss"
  },
  {
    "id": "iching-threefold",
    "name": "Threefold Consultation",
    "description": "Separate casts examine the situation, its underlying influence, and its direction.",
    "positions": [
      "The situation as it stands",
      "The influence beneath the situation",
      "The direction of change"
    ],
    "accent": "moss"
  },
  {
    "id": "iching-decision",
    "name": "Decision & Timing",
    "description": "Use the cast to examine conditions and conduct, not to outsource the decision.",
    "positions": [
      "The present configuration",
      "What favors proceeding",
      "What counsels restraint",
      "The hidden condition",
      "The appropriate conduct"
    ],
    "accent": "gold"
  },
  {
    "id": "iching-relationship",
    "name": "Relationship & Harmony",
    "description": "Examine the relational pattern, imbalance, and the conduct that may restore harmony.",
    "positions": [
      "The relationship's present pattern",
      "Your position",
      "The other position",
      "The source of disharmony",
      "The conduct that may restore balance"
    ],
    "accent": "clay"
  },
  {
    "id": "iching-work",
    "name": "Work & Enterprise",
    "description": "Read the changing conditions around work, responsibility, and opportunity.",
    "positions": [
      "The enterprise as it stands",
      "The opportunity",
      "The obstacle",
      "The right use of resources",
      "The next appropriate action"
    ],
    "accent": "gold"
  },
  {
    "id": "iching-conflict",
    "name": "Conflict & Resolution",
    "description": "Clarify the nature of contention and the limits of forceful action.",
    "positions": [
      "The nature of the conflict",
      "Your contribution to it",
      "The opposing pressure",
      "What escalates the matter",
      "The way toward resolution"
    ],
    "accent": "ink"
  },
  {
    "id": "iching-change",
    "name": "Change & Transformation",
    "description": "Understand what is changing, what endures, and how to respond.",
    "positions": [
      "The condition now",
      "The force of change",
      "What is passing away",
      "What is taking shape",
      "The response suited to the transition"
    ],
    "accent": "moss"
  },
  {
    "id": "iching-self",
    "name": "Self-Cultivation",
    "description": "Focus on conduct, inner discipline, and the correction within one's reach.",
    "positions": [
      "Your present inner condition",
      "The habit to examine",
      "The virtue to strengthen",
      "The influence to moderate",
      "The practice to begin"
    ],
    "accent": "clay"
  },
  {
    "id": "iching-family",
    "name": "Family & Community",
    "description": "Explore roles, responsibilities, and harmony within a group.",
    "positions": [
      "The family or group condition",
      "Your proper role",
      "A neglected responsibility",
      "The source of support",
      "The conduct that strengthens the whole"
    ],
    "accent": "gold"
  },
  {
    "id": "iching-travel",
    "name": "Journey & Transition",
    "description": "Read the conditions surrounding movement, departure, or a new phase.",
    "positions": [
      "The journey's present condition",
      "What prepares the way",
      "What may obstruct progress",
      "The support to seek",
      "The manner of proceeding"
    ],
    "accent": "moss"
  },
  {
    "id": "iching-prosperity",
    "name": "Resources & Prosperity",
    "description": "Examine increase, limitation, reciprocity, and prudent use of resources.",
    "positions": [
      "The resource condition",
      "Where increase is possible",
      "What must be conserved",
      "The reciprocal obligation",
      "The wise use of what is gained"
    ],
    "accent": "gold"
  },
  {
    "id": "iching-health",
    "name": "Restoration & Balance",
    "description": "Reflect on imbalance and supportive conduct without making medical predictions.",
    "positions": [
      "The present balance",
      "What drains vitality",
      "What supports restoration",
      "What requires moderation",
      "A sustainable adjustment"
    ],
    "accent": "clay"
  },
  {
    "id": "iching-seven",
    "name": "Seven-Position Change Map",
    "description": "A broader consultation tracking multiple dimensions of one evolving situation.",
    "positions": [
      "The outer situation",
      "The inner response",
      "The root condition",
      "The obstacle",
      "The available aid",
      "The turning point",
      "The direction if the pattern continues"
    ],
    "accent": "ink"
  },
  {
    "id": "iching-opportunity",
    "name": "Opportunity & Restraint",
    "description": "Distinguish a genuine opening from haste, excess, or poor timing.",
    "positions": [
      "The opening before you",
      "The condition that makes it possible",
      "The risk of haste",
      "What must be prepared",
      "The measured response"
    ],
    "accent": "moss"
  },
  {
    "id": "iching-integration",
    "name": "The Way Forward",
    "description": "Synthesize the present pattern, changing lines, and appropriate conduct.",
    "positions": [
      "The central condition",
      "The decisive changing influence",
      "The lesson of the relating hexagram",
      "What to accept",
      "What to do next"
    ],
    "accent": "gold"
  }
];

export const UNIFIED_SPREADS: TarotSpread[] = [
  {
    "id": "unified-threefold",
    "name": "Unified Oracle · Threefold Synthesis",
    "description": "Tarot-centered synthesis with mapped angel, hexagram, and Tree-of-Life correspondences, eligible lunar overlays, and one consultation-wide live I Ching cast.",
    "positions": [
      "Core condition",
      "Hidden influence",
      "Direction of movement"
    ],
    "accent": "gold"
  },
  {
    "id": "unified-crossroads",
    "name": "Unified Oracle · Crossroads",
    "description": "Integrate the threshold, competing forces, and the choice requiring conscious participation.",
    "positions": [
      "Where you stand",
      "What is ending",
      "What is emerging",
      "The hidden pressure",
      "The choice to face",
      "The integrated next step"
    ],
    "accent": "clay"
  },
  {
    "id": "unified-relationship",
    "name": "Unified Oracle · Relationship",
    "description": "Bring relational positions and cross-tradition correspondences into one coherent reading.",
    "positions": [
      "Your experience",
      "The other person's observable position",
      "The bond",
      "The unspoken pattern",
      "What needs repair or boundary",
      "The relationship's present direction"
    ],
    "accent": "moss"
  },
  {
    "id": "unified-celtic",
    "name": "Unified Oracle · Celtic Cross",
    "description": "A ten-position integrated map of the matter and its wider field.",
    "positions": [
      "The heart of the matter",
      "The crossing influence",
      "The foundation",
      "The recent past",
      "The conscious aim",
      "What approaches",
      "Your stance",
      "The surrounding field",
      "Hopes and fears",
      "The direction if the pattern continues"
    ],
    "accent": "ink"
  },
  {
    "id": "unified-decision",
    "name": "Unified Oracle · Decision",
    "description": "Compare the real costs and supports around a consequential choice.",
    "positions": [
      "The decision",
      "Path A · support",
      "Path A · cost",
      "Path B · support",
      "Path B · cost",
      "The overlooked factor",
      "The integrated counsel"
    ],
    "accent": "gold"
  },
  {
    "id": "unified-shadow",
    "name": "Unified Oracle · Shadow Work",
    "description": "Synthesize visible behavior, hidden motives, and the work of integration.",
    "positions": [
      "The visible pattern",
      "The hidden influence",
      "What the pattern protects",
      "Its cost",
      "The truth to integrate",
      "The grounded response"
    ],
    "accent": "clay"
  },
  {
    "id": "unified-purpose",
    "name": "Unified Oracle · Purpose",
    "description": "Read calling, capacity, obstacles, and service through the combined symbolic architecture.",
    "positions": [
      "The direction calling",
      "The gift available",
      "The hidden resistance",
      "The responsibility",
      "The opportunity to serve",
      "The next aligned action"
    ],
    "accent": "moss"
  },
  {
    "id": "unified-healing",
    "name": "Unified Oracle · Healing",
    "description": "Explore the conditions for restoration without promising outcomes or replacing care.",
    "positions": [
      "What asks for healing",
      "The root influence",
      "The support available",
      "The obstruction",
      "What can be released",
      "The restorative action"
    ],
    "accent": "gold"
  },
  {
    "id": "unified-work",
    "name": "Unified Oracle · Work & Vocation",
    "description": "Integrate work conditions, resources, opportunity, and practical next steps.",
    "positions": [
      "The present work condition",
      "Your strongest resource",
      "The constraint",
      "The opening",
      "What needs development",
      "The next practical move"
    ],
    "accent": "ink"
  },
  {
    "id": "unified-seven",
    "name": "Unified Oracle · Seven-Day Outlook",
    "description": "A seven-position short-range reading with the unified correspondence layer.",
    "positions": [
      "Day 1 · Opening tone",
      "Day 2 · What gathers",
      "Day 3 · What needs attention",
      "Day 4 · What becomes clear",
      "Day 5 · Opportunity",
      "Day 6 · What to release",
      "Day 7 · Integration"
    ],
    "accent": "moss"
  },
  {
    "id": "unified-family",
    "name": "Unified Oracle · Family & Belonging",
    "description": "Examine inherited patterns, current responsibilities, and healthier belonging.",
    "positions": [
      "The family pattern",
      "Your place in it",
      "An inherited influence",
      "A present need",
      "A boundary or repair",
      "The healthier direction"
    ],
    "accent": "clay"
  },
  {
    "id": "unified-creative",
    "name": "Unified Oracle · Creative Work",
    "description": "Explore inspiration, structure, resistance, and the next act of creation.",
    "positions": [
      "The creative seed",
      "The inspiration",
      "The structure required",
      "The hidden resistance",
      "The experiment to try",
      "How to sustain it"
    ],
    "accent": "gold"
  },
  {
    "id": "unified-conflict",
    "name": "Unified Oracle · Conflict",
    "description": "Separate evidence, perception, responsibility, and the possibility of repair.",
    "positions": [
      "The visible conflict",
      "Your position",
      "The other position as observable",
      "The underlying tension",
      "The truth or boundary required",
      "The constructive response"
    ],
    "accent": "ink"
  },
  {
    "id": "unified-transition",
    "name": "Unified Oracle · Transition",
    "description": "Read endings, continuity, and emergence without treating the future as fixed.",
    "positions": [
      "What is ending",
      "What remains",
      "The hidden transition",
      "What is emerging",
      "The threshold action"
    ],
    "accent": "moss"
  },
  {
    "id": "unified-integration",
    "name": "Unified Oracle · Full Integration",
    "description": "A six-position synthesis designed to surface convergence, contradiction, and a coherent response.",
    "positions": [
      "The central matter",
      "The strongest supporting influence",
      "The contradiction or tension",
      "The deeper pattern",
      "What is changing",
      "The integrated response"
    ],
    "accent": "gold"
  }
];

const majors = [
  "The Fool", "The Magician", "The High Priestess", "The Empress", "The Emperor", "The Hierophant", "The Lovers", "The Chariot", "Strength", "The Hermit", "Wheel of Fortune", "Justice", "The Hanged Man", "Death", "Temperance", "The Devil", "The Tower", "The Star", "The Moon", "The Sun", "Judgement", "The World",
];

const ranks = ["Ace", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten", "Page", "Knight", "Queen", "King"];
const suits = ["Wands", "Cups", "Swords", "Pentacles"];

export const TAROT_DECK = [
  ...majors,
  ...suits.flatMap((suit) => ranks.map((rank) => `${rank} of ${suit}`)),
];

export function drawCards(count: number): string[] {
  const deck = [...TAROT_DECK];
  const cards: string[] = [];

  while (cards.length < count && deck.length > 0) {
    const index = Math.floor(Math.random() * deck.length);
    cards.push(deck.splice(index, 1)[0]);
  }

  return cards;
}
