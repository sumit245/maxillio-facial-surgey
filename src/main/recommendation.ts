import Anthropic, { APIConnectionError, APIError, AuthenticationError, RateLimitError } from "@anthropic-ai/sdk";
import type { RecommendationRequest, RecommendationResult } from "../shared/recommendation";

const MODEL_ID = "claude-sonnet-5";

// Constructed lazily inside getRecommendation (not at module load) so a
// missing key is observed as a plain "no-api-key" result rather than an
// exception at import time.
function getClient(): Anthropic | null {
  if (!process.env.ANTHROPIC_API_KEY) return null;
  return new Anthropic();
}

function buildPrompt(request: RecommendationRequest): string {
  const catalog = request.candidateProcedures
    .map((p) => `- id: "${p.id}", name: "${p.name}" — ${p.description}`)
    .join("\n");
  const context = [
    request.severity ? `Severity: ${request.severity}` : null,
    request.toothId ? `Affected tooth: ${request.toothId}` : null,
    request.regionId ? `Affected region: ${request.regionId}` : null,
    request.notes ? `Clinical notes: ${request.notes}` : null,
  ]
    .filter(Boolean)
    .join("\n");

  return [
    `Patient condition: ${request.condition}`,
    context,
    "",
    "Available procedures in this simulator (choose exactly one by id):",
    catalog,
    "",
    "Recommend the single best-matching procedure from the list above for this condition, and give a concise clinical rationale (2-3 sentences).",
  ]
    .filter(Boolean)
    .join("\n");
}

export async function getRecommendation(request: RecommendationRequest): Promise<RecommendationResult> {
  const client = getClient();
  if (!client) return { status: "no-api-key" };

  const knownIds = request.candidateProcedures.map((p) => p.id);
  if (knownIds.length === 0) return { status: "error", message: "No candidate procedures available" };

  try {
    const response = await client.messages.create({
      model: MODEL_ID,
      max_tokens: 1024,
      output_config: {
        effort: "low",
        format: {
          type: "json_schema",
          schema: {
            type: "object",
            properties: {
              procedureId: { type: "string", enum: knownIds },
              rationale: { type: "string" },
            },
            required: ["procedureId", "rationale"],
            additionalProperties: false,
          },
        },
      },
      messages: [{ role: "user", content: buildPrompt(request) }],
    });

    if (response.stop_reason === "refusal") {
      return { status: "error", message: "Recommendation request was declined" };
    }

    const textBlock = response.content.find((block) => block.type === "text");
    if (!textBlock || textBlock.type !== "text") {
      return { status: "error", message: "No response content" };
    }

    const parsed = JSON.parse(textBlock.text) as { procedureId: string; rationale: string };

    // Defense in depth: the JSON Schema enum constraint should already
    // guarantee this, but never trust model output silently.
    if (!knownIds.includes(parsed.procedureId)) {
      return { status: "error", message: "Model returned an unknown procedure id" };
    }

    return { status: "ai", procedureId: parsed.procedureId, rationale: parsed.rationale };
  } catch (error) {
    if (error instanceof AuthenticationError) {
      return { status: "error", message: "Invalid API key" };
    }
    if (error instanceof RateLimitError) {
      return { status: "error", message: "Rate limited — try again shortly" };
    }
    if (error instanceof APIConnectionError) {
      return { status: "error", message: "Network error — check your connection" };
    }
    if (error instanceof APIError) {
      return { status: "error", message: `API error: ${error.message}` };
    }
    return { status: "error", message: "Unexpected error generating recommendation" };
  }
}
