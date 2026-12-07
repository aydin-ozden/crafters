import "server-only";
import Anthropic from "@anthropic-ai/sdk";
import { z } from "zod";

const identifySchema = z.object({
  deviceType: z.string(),
  confidence: z.number().min(0).max(1),
  visibleCues: z.array(z.string()),
});

export interface IdentifyDeviceResult {
  deviceType: string;
  confidence: number;
  visibleCues: string[];
  source: "ai" | "mock";
  warning?: string;
}

const JSON_SCHEMA = {
  type: "object",
  properties: {
    deviceType: {
      type: "string",
      description: "En olası cihaz kategorisi (örn. 'mekanik klavye', 'optik mouse').",
    },
    confidence: { type: "number", description: "0 ile 1 arasında güven skoru." },
    visibleCues: {
      type: "array",
      items: { type: "string" },
      description: "Görüntüde fark edilen ipuçları (renk, gövde şekli, port, vb).",
    },
  },
  required: ["deviceType", "confidence", "visibleCues"],
  additionalProperties: false,
} as const;

const SUPPORTED_MEDIA_TYPES = new Set(["image/jpeg", "image/png", "image/gif", "image/webp"]);

function mockClassify(knownCategories: string[]): IdentifyDeviceResult {
  const category =
    knownCategories.length > 0
      ? knownCategories[Math.floor(Math.random() * knownCategories.length)]
      : "bilinmeyen cihaz";
  return {
    deviceType: category,
    confidence: Number((0.6 + Math.random() * 0.3).toFixed(2)),
    visibleCues: ["mock sınıflandırıcı: gövde şekli", "mock sınıflandırıcı: port düzeni"],
    source: "mock",
  };
}

export async function identifyDevice(
  frame: Blob,
  knownCategories: string[]
): Promise<IdentifyDeviceResult> {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey || !SUPPORTED_MEDIA_TYPES.has(frame.type)) {
    return mockClassify(knownCategories);
  }

  try {
    const client = new Anthropic({ apiKey });
    const arrayBuffer = await frame.arrayBuffer();
    const base64Data = Buffer.from(arrayBuffer).toString("base64");
    const mediaType = frame.type as "image/jpeg" | "image/png" | "image/gif" | "image/webp";

    const response = await client.messages.create({
      model: "claude-opus-5",
      max_tokens: 1024,
      output_config: {
        effort: "low",
        format: { type: "json_schema", schema: JSON_SCHEMA },
      },
      messages: [
        {
          role: "user",
          content: [
            { type: "image", source: { type: "base64", media_type: mediaType, data: base64Data } },
            {
              type: "text",
              text: "Bu görüntüdeki elektronik cihazı tanımla. Sadece verilen JSON şemasına uygun cevap ver.",
            },
          ],
        },
      ],
    });

    if (response.stop_reason === "refusal") {
      return {
        ...mockClassify(knownCategories),
        warning: "Claude görüntüyü işlemeyi reddetti, mock sınıflandırıcıya düşüldü.",
      };
    }

    const textBlock = response.content.find((block) => block.type === "text");
    if (!textBlock || textBlock.type !== "text") {
      return {
        ...mockClassify(knownCategories),
        warning: "Claude'dan metin yanıtı alınamadı, mock sınıflandırıcıya düşüldü.",
      };
    }

    const parsed = identifySchema.safeParse(JSON.parse(textBlock.text));
    if (!parsed.success) {
      return {
        ...mockClassify(knownCategories),
        warning: "Claude yanıtı beklenen şemaya uymadı, mock sınıflandırıcıya düşüldü.",
      };
    }

    return { ...parsed.data, source: "ai" };
  } catch (error) {
    console.error("identifyDevice: Claude vision çağrısı başarısız", error);
    return {
      ...mockClassify(knownCategories),
      warning: "Claude API'ye ulaşılamadı, mock sınıflandırıcıya düşüldü.",
    };
  }
}
