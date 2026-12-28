# Unified Oracle — Stage Two Architecture

## Non-negotiable boundary

All implementation belongs in Numinous Path. The Absolute repository and deployment must remain untouched. Its Master Interpretation framework is a source to adapt, not a target for edits.

## Core model: Tarot is the shared spine

A Unified Oracle reading is Tarot-centered. The selected Tarot cards are the structural backbone of the reading. Each selected Tarot card activates its mapped correspondences:

- One canonical Shem HaMephorash angel from the 72-fold sequence.
- One mapped I Ching hexagram from the 64-hexagram King Wen sequence.
- A Nakshatra interval overlay only when the Tarot card is one of the 36 numbered Minor Arcana cards from Two through Ten.
- Applicable astrology/decan and Arabic Manzil interval data for those same 36 numbered Minor Arcana cards.
- The existing Hermetic Tree of Life correspondence for the Tarot card.
- One deterministic primary chakra correspondence, with optional secondary chakra lens and card-specific rationale.

The six supplementary archangel cards are not part of the canonical 72 and must not be counted as angels 73–78.

## Complete crosswalk requirements

- Every one of the 78 Tarot cards must have an explicit Shem angel assignment.
- All 72 canonical angels must appear in the crosswalk.
- Six additional placements must be deliberate secondary/repeated assignments, not accidental duplicates.
- Every Tarot card must have an explicit mapped hexagram.
- All 64 King Wen hexagrams must appear.
- Fourteen additional placements must be deliberate secondary/repeated assignments.
- Each crosswalk entry must carry a short interpretive rationale and a provenance label.
- Label the Tarot–angel and Tarot–hexagram associations as the Numinous interpretive crosswalk unless a specific historical source verifies a traditional attribution. Never misrepresent an interpretive mapping as universal or historically canonical.
- Crosswalk assignments must be deterministic, versioned, tested for complete coverage, and never randomized at reading time.

## Live I Ching evidence

In addition to each Tarot card's mapped hexagram, every Unified consultation must include an actual six-line, three-coin I Ching cast. Preserve:

- All six line values and yin/yang states.
- Line order from bottom to top.
- Each changing line individually.
- The primary hexagram.
- The relating/outcome hexagram produced by flipping every changing line.

The live cast is independent evidence. Compare it with the mapped hexagrams activated by the Tarot cards. Convergence, disagreement, and partial overlap are all meaningful. Never replace the live cast with the mapped hexagram, and never recalculate supplied cast data during interpretation.

For a multi-position spread, cast one live I Ching figure for the consultation as a whole unless the spread architecture explicitly defines a position-specific cast. Do not silently create a separate cast for every Tarot card.

## Nakshatra and decan boundary

Do not draw an independent random Nakshatra in Unified Oracle. Nakshatras are a lighter correspondence overlay attached only to the 36 numbered Minor Arcana cards, Two through Ten, through the existing exact interval-overlap calculation. Do not attach Nakshatra overlays to Aces, court cards, or Major Arcana. Preserve the existing 27-name Nakshatra canon and distinguish interval overlays from live astronomical or natal-chart data.

Arabic Manazil and the existing astrology/decan information may accompany those same 36 numbered Minor Arcana cards as derived interval/correspondence lenses. They are not additional independent oracle draws.

## Chakra correspondence layer

All 78 Tarot cards have a deterministic primary chakra correspondence and, where useful, a secondary chakra lens. The seven centers are Root / Muladhara, Sacral / Svadhisthana, Solar Plexus / Manipura, Heart / Anahata, Throat / Vishuddha, Third Eye / Ajna, and Crown / Sahasrara. Every assignment includes a rationale and is labeled as a Numinous interpretive correspondence, not a universal historical Tarot attribution. Chakra symbolism is an energetic-symbolic lens only; it must not be presented as a medical or psychological diagnosis, a measurement of the reader's energy, or a claim about the reader's actual chakra condition.

## Custom Unified spreads

Unified Oracle must support the Spread Architect and custom spread builder.

- Start from the reader's exact question or intention.
- Decompose it into distinct investigative dimensions.
- Recommend only the number of Tarot positions needed to investigate those dimensions; do not force a fixed card count.
- Every position must have a specific, nonredundant purpose.
- Allow the reader to edit and reorder positions before drawing.
- Each position draws one Tarot card and activates that card's mapped angel and hexagram, plus applicable overlays.
- The consultation-level live I Ching cast remains shared across the spread.
- Optional Kabbalistic correspondences may add context but must never override a position's purpose.
- Permit an open consultation when no question is supplied; do not invent a hidden question.

## Synthesis behavior

The Companion must produce one coherent emergent interpretation, not a stack of separate system readings.

It must:
1. Establish the question and the actual purpose of every spread position.
2. Interpret each Tarot card in its position and activate only that card's verified crosswalk records.
3. Interpret the mapped angel and mapped hexagram on their own traditional terms, while clearly labeling the Numinous crosswalk as interpretive.
4. Interpret the live I Ching primary figure, every changing line, and relating hexagram as a process of change.
5. Use chakra correspondences as a symbolic energetic lens; use Nakshatra, Manzil, decan, astrology, and Kabbalah only where their explicit eligibility rules apply.
6. Identify genuine convergence, contradiction, complementarity, and emergent patterns across positions and systems.
7. Treat disagreement between mapped and live evidence as a real tension to explain, not as an error to hide.
8. Weight evidence by relevance and specificity; do not give every layer equal space merely for symmetry.
9. Avoid generic card definitions, unsupported predictions, invented correspondences, or claims of supernatural certainty.
10. End with one direct synthesis that answers the reader's question and distinguishes the strongest conclusion from uncertainty.

## Acceptance tests

- Exactly 78 unique Tarot cards are represented.
- Exactly 72 distinct canonical Shem angels are represented, with exactly six deliberate additional placements.
- Exactly 64 distinct King Wen hexagrams are represented, with exactly 14 deliberate additional placements.
- No supplementary archangel is counted as a Shem angel.
- Every Tarot card resolves to exactly one primary angel, one primary mapped hexagram, and one primary chakra correspondence.
- All 78 Tarot cards have chakra mappings and all seven chakra centers are represented.
- Only Two–Ten Minor Arcana receive Nakshatra/Manzil/decan overlays.
- Live I Ching casts preserve all six lines and correctly derive the relating hexagram.
- A mapped/live hexagram disagreement is passed to the Companion without being normalized away.
- Unified custom spreads can be architected, edited, reordered, drawn, saved, and interpreted.
- Existing Tarot, I Ching, Angelic Wisdom, and Lunar Mansion modes continue to work unchanged.
- Type-check, automated tests, and production build pass before merge.
- No change is made to The Absolute repository or deployment.


## Angel metadata provenance

The canonical 72-name sequence remains the repository's existing Shem index. Short angel-theme summaries are paraphrased from one published reference, Archan Publishing's [72 Shemhamphorasch Angels](https://www.archan-publishing.com/angels_and_archangels/72_Shemhamphorasch_Angels.html), updated December 2025. Names and attributions vary among sources; the summaries are interpretive reference themes, not guaranteed powers or universal doctrine.

A separate Tarot reference, Benebell Wen's [72 Shem Angels Reference Handout](https://benebellwen.com/wp-content/uploads/2020/11/the-72-shem-angels-reference-handouot.pdf), describes a traditional Ace-through-Nine Minor Arcana scheme in which upright and reversed dignities correspond to different angels. Numinous's full-78-card one-angel-per-card crosswalk is a distinct editorial extension; it must not be misrepresented as that historical scheme.


## Master interpretation inheritance

Unified Oracle does not create a second master interpreter. It extends the existing `lib/reading-voice.ts` `NUMINOUS_READING_INSTRUCTION`, which is the Numinous adaptation of The Absolute's creator-approved Genesis Synthesis Protocol. The fourteen reasoning functions remain internal and are not exposed as fourteen output headings. Stage Two supplies only the Tarot-centered evidence model and provenance rules; it must not weaken the master target handling, precision, position-specific messages, convergence/tension analysis, human translation, integrity checks, or conversational no-headings/no-bullets delivery.
