import type { RawContent } from "../types.js";

export async function fetchDiscord(
  _messageUrls: string[]
): Promise<RawContent[]> {
  console.log("  Discord source: not yet implemented (MVP placeholder)");
  // Discord fetching requires a bot token and specific channel/message IDs.
  // This is a placeholder for future implementation.
  // To implement:
  // 1. Set DISCORD_BOT_TOKEN in environment
  // 2. Parse messageUrls to extract channel/message IDs
  // 3. Use Discord API to fetch message content
  // 4. Extract relevant tips and practices from message threads
  return [];
}
