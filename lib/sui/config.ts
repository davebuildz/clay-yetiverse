import { getFullnodeUrl } from "@mysten/sui.js/client";

export const SUI_NETWORK = "testnet" as const;

export const networkConfig = {
  testnet: { url: getFullnodeUrl("testnet") },
  mainnet: { url: getFullnodeUrl("mainnet") },
};

// Placeholder package id for the deployed VibeAvatar / VibeStake Move package.
// Replace after publishing the contracts in /contracts to testnet.
export const VIBE_PACKAGE_ID =
  process.env.NEXT_PUBLIC_VIBE_PACKAGE_ID ?? "0xVIBE_PACKAGE_PLACEHOLDER";

export const FAUCET_URL = "https://faucet.testnet.sui.io/gas";
