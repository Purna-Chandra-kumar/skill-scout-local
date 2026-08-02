import { createOpenAICompatible } from "@ai-sdk/openai-compatible";

/** app AI Gateway provider — server only. */
export function createappAiGatewayProvider(
  appApiKey: string,
  options?: { structuredOutputs?: boolean },
) {
  return createOpenAICompatible({
    name: "app",
    baseURL: "https://ai.gateway.app.dev/v1",
    supportsStructuredOutputs: options?.structuredOutputs ?? false,
    headers: {
      "app-API-Key": appApiKey,
      "X-app-AIG-SDK": "vercel-ai-sdk",
    },
  });
}

export const CHAT_MODEL = "openai/gpt-5.6-sol";

export function requireappApiKey() {
  const key = process.env["app_API_KEY"];
  if (!key) throw new Error("AI is not configured yet (missing app_API_KEY).");
  return key;
}
