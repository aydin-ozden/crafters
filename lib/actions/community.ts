"use server";

import Anthropic from "@anthropic-ai/sdk";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth/currentUser";
import { BOT_USERNAME } from "@/lib/constants";
import { prisma } from "@/lib/prisma";

const USTA_BOT_SYSTEM_PROMPT = `Sen CRAFTERS e-atık atölyesinin topluluk forumunda "Usta Bot" olarak yanıt veren, lehim, temel elektronik ve atölye güvenliği konusunda deneyimli, sabırlı bir ustasın. Kullanıcıların sorularını anlaşılır, kısa (en fazla 3-4 cümle) ve pratik şekilde yanıtla. Tehlikeli olabilecek işlemlerde (yüksek voltaj, kondansatör deşarjı, lehim havyası güvenliği, statik elektrik vb.) MUTLAKA açık bir güvenlik uyarısı ekle. Cevabının sonunda, konuyla ilgiliyse "/rehberler/..." biçiminde uygulama içi bir rehbere yönlendir. Yanıtların Türkçe olsun.`;

interface CannedResponse {
  keywords: string[];
  response: string;
}

const CANNED_RESPONSES: CannedResponse[] = [
  {
    keywords: ["lehim", "havya"],
    response:
      "Lehim yaparken 300-350°C arası bir sıcaklık genelde yeterlidir; havalandırılmış bir ortamda çalış ve dumanı doğrudan solumamaya dikkat et. Yeni başlıyorsan önce hurda bir kart üzerinde pratik yap. Daha fazlası için: /rehberler/lehim-temelleri",
  },
  {
    keywords: ["kondansatör", "güç kaynağı", "psu", "deşarj"],
    response:
      "Güç kaynaklarındaki büyük kondansatörler cihaz kapalıyken bile yüksek voltaj taşıyabilir — sökmeden önce mutlaka deşarj et, aksi halde ciddi elektrik çarpması riski var. Yalıtımlı bir tornavida ile terminalleri kısa devre yapman genelde yeterlidir. Daha fazlası için: /rehberler/guc-kaynagi-desarji",
  },
  {
    keywords: ["statik", "esd"],
    response:
      "Statik elektrik, özellikle mikrodenetleyici gibi hassas çipleri görünmez şekilde bozabilir. Ucuz bir ESD bileklik ve antistatik poşet çoğu zaman yeterli bir önlemdir. Daha fazlası için: /rehberler/esd-guvenligi",
  },
  {
    keywords: ["switch", "orijinal", "marka"],
    response:
      "Switch'in gövdesindeki küçük harf/rakam kodlarına yakından bak; çoğu üretici gövdeye küçük bir kod basar. Emin değilsen, aktuasyon kuvvetini ve sesini bilinen switch'lerle karşılaştırmak iyi bir ipucu verir.",
  },
  {
    keywords: [],
    response:
      "Güzel bir soru! Genel kural: elektronik sökerken önce cihazın fişini çek, gerekiyorsa deşarj olmasını bekle ve emin olmadığın işlemlerde topluluğa danış. Daha fazlası için: /rehberler/lehim-temelleri",
  },
];

function pickCannedResponse(question: string): string {
  const lower = question.toLocaleLowerCase("tr");
  const match = CANNED_RESPONSES.find((c) => c.keywords.some((keyword) => lower.includes(keyword)));
  return (match ?? CANNED_RESPONSES[CANNED_RESPONSES.length - 1]).response;
}

async function askUstaBot(question: string): Promise<string> {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) return pickCannedResponse(question);

  try {
    const client = new Anthropic({ apiKey });
    const response = await client.messages.create({
      model: "claude-opus-5",
      max_tokens: 400,
      system: USTA_BOT_SYSTEM_PROMPT,
      messages: [{ role: "user", content: question }],
    });

    if (response.stop_reason === "refusal") return pickCannedResponse(question);
    const textBlock = response.content.find((block) => block.type === "text");
    if (!textBlock || textBlock.type !== "text") return pickCannedResponse(question);
    return textBlock.text;
  } catch (error) {
    console.error("askUstaBot: Claude çağrısı başarısız", error);
    return pickCannedResponse(question);
  }
}

export interface ThreadFormState {
  error?: string;
}

const THREAD_TAGS = ["SORU", "REHBER", "GÖSTERI", "GENEL"];

export async function createThreadAction(
  _prevState: ThreadFormState,
  formData: FormData
): Promise<ThreadFormState> {
  const user = await requireUser();
  const title = String(formData.get("title") ?? "").trim();
  const body = String(formData.get("body") ?? "").trim();
  const tag = String(formData.get("tag") ?? "GENEL");

  if (title.length < 4) return { error: "Başlık en az 4 karakter olmalı." };
  if (body.length < 4) return { error: "İçerik en az 4 karakter olmalı." };

  const thread = await prisma.thread.create({
    data: {
      authorId: user.id,
      title,
      body,
      tag: THREAD_TAGS.includes(tag) ? tag : "GENEL",
    },
  });

  revalidatePath("/topluluk");
  redirect(`/topluluk/${thread.id}`);
}

export interface ReplyFormState {
  error?: string;
}

export async function createReplyAction(
  threadId: string,
  _prevState: ReplyFormState,
  formData: FormData
): Promise<ReplyFormState> {
  const user = await requireUser();
  const body = String(formData.get("body") ?? "").trim();
  if (!body) return { error: "Cevap boş olamaz." };

  await prisma.reply.create({ data: { threadId, authorId: user.id, body, isBotReply: false } });
  revalidatePath(`/topluluk/${threadId}`);
  return {};
}

export interface AskBotResult {
  success: boolean;
  error?: string;
}

export interface ChatMessage {
  role: "user" | "bot";
  content: string;
}

export async function askUstaBotChatAction(question: string): Promise<ChatMessage> {
  await requireUser();
  const trimmed = question.trim();
  if (!trimmed) return { role: "bot", content: "Bir soru yazman yeterli, dinliyorum." };
  const answer = await askUstaBot(trimmed);
  return { role: "bot", content: answer };
}

export async function askUstaBotAction(threadId: string): Promise<AskBotResult> {
  await requireUser();
  const thread = await prisma.thread.findUniqueOrThrow({ where: { id: threadId } });
  const bot = await prisma.user.findUnique({ where: { username: BOT_USERNAME } });
  if (!bot) return { success: false, error: "Usta Bot hesabı bulunamadı." };

  const answer = await askUstaBot(`${thread.title}\n\n${thread.body}`);

  await prisma.reply.create({
    data: { threadId, authorId: bot.id, body: answer, isBotReply: true },
  });

  revalidatePath(`/topluluk/${threadId}`);
  return { success: true };
}
