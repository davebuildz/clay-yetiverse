export interface Track {
  id: string;
  title: string;
  artist: string;
  duration: string;
  packageId: string;
}

export const TRACKS: Track[] = [
  { id: "t1", title: "Glacier Dreams", artist: "Lofi the Yeti", duration: "3:24", packageId: "0x1a2b" },
  { id: "t2", title: "Snowmelt", artist: "Frostbyte", duration: "2:58", packageId: "0x3c4d" },
  { id: "t3", title: "Warm Cabin", artist: "Aurora Keys", duration: "4:12", packageId: "0x5e6f" },
  { id: "t4", title: "Static Bloom", artist: "Lofi the Yeti", duration: "3:01", packageId: "0x7a8b" },
  { id: "t5", title: "Pale Horizon", artist: "Driftwood", duration: "3:47", packageId: "0x9c0d" },
  { id: "t6", title: "Quiet Static", artist: "Frostbyte", duration: "2:33", packageId: "0xbe1f" },
];

export interface Market {
  id: string;
  question: string;
  yes: number; // implied probability 0-1 (also the YES share price in SUI)
  depthYes: number;
  depthNo: number;
  volume: string;
}

// yes = price per share in SUI (0–1 SUI). NO price = 1 - yes.
export const MARKETS: Market[] = [
  { id: "m1", question: "Will YetiVerse win the hackathon?", yes: 0.62, depthYes: 70, depthNo: 30, volume: "12.4k SUI" },
  { id: "m2", question: "SUI > $2 by end of quarter?", yes: 0.41, depthYes: 45, depthNo: 55, volume: "31.9k SUI" },
  { id: "m3", question: "Walrus mainnet ships this month?", yes: 0.78, depthYes: 82, depthNo: 18, volume: "8.1k SUI" },
];
