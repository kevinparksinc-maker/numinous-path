/** I Ching three-coin casting and King Wen hexagram lookup. Patterns run bottom line first. */
export type Hexagram = { number: number; name: string; title: string; pattern: string };
export type CastLine = { position: number; value: 6 | 7 | 8 | 9; changing: boolean; yang: boolean };
const HEXAGRAMS: Hexagram[] = ([
[1,"Qian","The Creative","111111"],[2,"Kun","The Receptive","000000"],[3,"Zhun","Difficulty at the Beginning","100010"],[4,"Meng","Youthful Folly","010001"],[5,"Xu","Waiting","111010"],[6,"Song","Conflict","010111"],[7,"Shi","The Army","010000"],[8,"Bi","Holding Together","000010"],
[9,"Xiao Chu","The Taming Power of the Small","111011"],[10,"Lu","Treading","110111"],[11,"Tai","Peace","111000"],[12,"Pi","Standstill","000111"],[13,"Tong Ren","Fellowship","101111"],[14,"Da You","Possession in Great Measure","111101"],[15,"Qian","Modesty","001000"],[16,"Yu","Enthusiasm","000100"],
[17,"Sui","Following","100110"],[18,"Gu","Work on What Has Been Spoiled","011001"],[19,"Lin","Approach","110000"],[20,"Guan","Contemplation","000011"],[21,"Shi He","Biting Through","100101"],[22,"Bi","Grace","101001"],[23,"Bo","Splitting Apart","000001"],[24,"Fu","Return","100000"],
[25,"Wu Wang","Innocence","100111"],[26,"Da Chu","The Taming Power of the Great","111001"],[27,"Yi","Nourishment","100001"],[28,"Da Guo","Preponderance of the Great","011110"],[29,"Kan","The Abysmal","010010"],[30,"Li","The Clinging","101101"],[31,"Xian","Influence","001110"],[32,"Heng","Duration","011100"],
[33,"Dun","Retreat","001111"],[34,"Da Zhuang","The Power of the Great","111100"],[35,"Jin","Progress","000101"],[36,"Ming Yi","Darkening of the Light","101000"],[37,"Jia Ren","The Family","101011"],[38,"Kui","Opposition","110101"],[39,"Jian","Obstruction","001010"],[40,"Xie","Deliverance","010100"],
[41,"Sun","Decrease","110001"],[42,"Yi","Increase","100011"],[43,"Guai","Breakthrough","111110"],[44,"Gou","Coming to Meet","011111"],[45,"Cui","Gathering Together","000110"],[46,"Sheng","Pushing Upward","011000"],[47,"Kun","Oppression","010110"],[48,"Jing","The Well","011010"],
[49,"Ge","Revolution","101110"],[50,"Ding","The Cauldron","011101"],[51,"Zhen","The Arousing","100100"],[52,"Gen","Keeping Still","001001"],[53,"Jian","Development","001011"],[54,"Gui Mei","The Marrying Maiden","110100"],[55,"Feng","Abundance","101100"],[56,"Lu","The Wanderer","001101"],
[57,"Xun","The Gentle","011011"],[58,"Dui","The Joyous","110110"],[59,"Huan","Dispersion","010011"],[60,"Jie","Limitation","110010"],[61,"Zhong Fu","Inner Truth","110011"],[62,"Xiao Guo","Preponderance of the Small","001100"],[63,"Ji Ji","After Completion","101010"],[64,"Wei Ji","Before Completion","010101"],
] as [number, string, string, string][]).map(([number,name,title,pattern]) => ({number,name,title,pattern}));
const BY_PATTERN = new Map(HEXAGRAMS.map((hexagram) => [hexagram.pattern, hexagram]));
function coin(): 0 | 1 { return Math.random() < 0.5 ? 0 : 1; }
function castLine(position: number): CastLine {
  const value = (6 + coin() + coin() + coin()) as 6 | 7 | 8 | 9;
  return {position,value,changing:value===6||value===9,yang:value===7||value===9};
}
function lookup(lines: CastLine[]): Hexagram {
  const pattern=lines.map(line=>line.yang?"1":"0").join("");
  const found=BY_PATTERN.get(pattern);
  if(!found) throw new Error("Invalid I Ching line pattern: "+pattern);
  return found;
}

/** Resolve a six-line pattern (bottom line first) to its King Wen figure. */
export function getHexagramByPattern(pattern: string): Hexagram | null {
  if (!/^[01]{6}$/.test(pattern)) return null;
  return BY_PATTERN.get(pattern) ?? null;
}

export function castIChingReading() {
  const lines=Array.from({length:6},(_,index)=>castLine(index+1));
  const primary=lookup(lines);
  const outcome=lookup(lines.map(line=>({...line,yang:line.changing?!line.yang:line.yang})));
  const changingPositions=lines.filter(line=>line.changing).map(line=>line.position);
  return {
    lines,primary,outcome,changingPositions,
    lineGuidance: changingPositions.length
      ? "Interpret each changing line in its own position, numbered from the bottom. Explain how their combined movement leads to the relating hexagram. Do not invent quotations from classical line texts."
      : "There are no moving lines. Interpret the primary hexagram as the complete present address; do not fabricate changing-line advice.",
    title:`Hexagram ${primary.number} · ${primary.name} — ${primary.title}`,
    subtitle:changingPositions.length?`Changing lines ${changingPositions.join(", ")} · Outcome: ${outcome.number} ${outcome.name}`:"No changing lines · Primary figure remains unchanged",
  };
}
export function deriveOutcomePattern(pattern:string,changingPositions:number[]):string {
  return pattern.split("").map((bit,index)=>changingPositions.includes(index+1)?(bit==="1"?"0":"1"):bit).join("");
}

/** Return a canonical King Wen hexagram by its number. */
export function getHexagramByNumber(number: number): Hexagram | null {
  return HEXAGRAMS.find((hexagram) => hexagram.number === number) ?? null;
}
