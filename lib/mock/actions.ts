// Simulated blockchain side-effects. Each returns a fake digest after a delay,
// mimicking a Sui testnet transaction round-trip.

export function fakeDigest(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz123456789";
  let out = "";
  for (let i = 0; i < 44; i++) out += chars[Math.floor(Math.random() * chars.length)];
  return out;
}

export function fakeCID(): string {
  const hex = "0123456789abcdef";
  let out = "bafkre";
  for (let i = 0; i < 46; i++) out += hex[Math.floor(Math.random() * hex.length)];
  return out;
}

export function delay(ms: number): Promise<void> {
  return new Promise((r) => setTimeout(r, ms));
}

export async function simulateTx(label: string, ms = 1400): Promise<string> {
  await delay(ms);
  const digest = fakeDigest();
  // eslint-disable-next-line no-console
  console.info(`[sim:${label}] tx`, digest);
  return digest;
}

export async function simulateUpload(
  onProgress: (pct: number) => void
): Promise<{ cid: string }> {
  for (let p = 0; p <= 100; p += Math.random() * 18 + 6) {
    onProgress(Math.min(100, Math.round(p)));
    await delay(120);
  }
  onProgress(100);
  await delay(200);
  return { cid: fakeCID() };
}
