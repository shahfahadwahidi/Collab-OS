import { afterEach, describe, expect, it, vi } from "vitest";
import { z } from "zod";

const mockCreate = vi.hoisted(() => vi.fn());
vi.mock("openai", () => ({
  default: class OpenAI {
    responses = { create: mockCreate };
  },
}));

import { AIServiceError, generateStructured } from "@/lib/ai/openai";

const schema = {
  type: "object",
  properties: { answer: { type: "string" } },
  required: ["answer"],
  additionalProperties: false,
};
const output = z.object({ answer: z.string() });

afterEach(() => {
  mockCreate.mockReset();
  delete process.env.OPENAI_API_KEY;
});

describe("OpenAI Responses service", () => {
  it("retries a rate limit and validates structured output", async () => {
    process.env.OPENAI_API_KEY = "test-key";
    mockCreate
      .mockRejectedValueOnce({ status: 429 })
      .mockResolvedValueOnce({ output_text: '{"answer":"ok"}' });
    await expect(
      generateStructured({
        prompt: "bounded test",
        schemaName: "test",
        schema,
        output,
        cache: false,
      }),
    ).resolves.toEqual({ answer: "ok" });
    expect(mockCreate).toHaveBeenCalledTimes(2);
    expect(mockCreate).toHaveBeenLastCalledWith(expect.objectContaining({ store: false }));
  });

  it("rejects malformed structured output", async () => {
    process.env.OPENAI_API_KEY = "test-key";
    mockCreate.mockResolvedValue({ output_text: "not-json" });
    await expect(
      generateStructured({
        prompt: "invalid output",
        schemaName: "test",
        schema,
        output,
        cache: false,
      }),
    ).rejects.toMatchObject({ code: "invalid_output" });
  });

  it("fails clearly when OpenAI is not configured", async () => {
    await expect(
      generateStructured({
        prompt: "configuration",
        schemaName: "test",
        schema,
        output,
        cache: false,
      }),
    ).rejects.toBeInstanceOf(AIServiceError);
  });
});
