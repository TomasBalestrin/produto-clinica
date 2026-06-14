import { NextRequest, NextResponse } from "next/server";
import { GoogleGenAI } from "@google/genai";
import { DEFAULT_HARMONIZATION_PROMPT, INTENSITY_HINTS } from "@/lib/prompts";

export const runtime = "nodejs";
export const maxDuration = 60;

const MODEL = process.env.GEMINI_IMAGE_MODEL || "gemini-2.5-flash-image";

export async function POST(req: NextRequest) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return NextResponse.json(
      { error: "GEMINI_API_KEY não configurada. Cole sua chave no arquivo .env.local e reinicie o servidor." },
      { status: 500 }
    );
  }

  let body: {
    imageBase64?: string;
    mimeType?: string;
    prompt?: string;
    intensity?: string;
  };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Corpo da requisição inválido." }, { status: 400 });
  }

  const { imageBase64, mimeType, prompt, intensity } = body;
  if (!imageBase64) {
    return NextResponse.json({ error: "Nenhuma imagem enviada." }, { status: 400 });
  }

  // Aceita tanto dataURL ("data:image/jpeg;base64,...") quanto base64 puro.
  const data = imageBase64.includes(",") ? imageBase64.split(",")[1] : imageBase64;
  const mime = mimeType || "image/jpeg";

  const basePrompt = (prompt && prompt.trim()) || DEFAULT_HARMONIZATION_PROMPT;
  const hint = intensity && INTENSITY_HINTS[intensity] ? `\n\n${INTENSITY_HINTS[intensity]}` : "";
  const fullPrompt = basePrompt + hint;

  const ai = new GoogleGenAI({ apiKey });

  try {
    const response = await ai.models.generateContent({
      model: MODEL,
      contents: [
        {
          role: "user",
          parts: [{ text: fullPrompt }, { inlineData: { mimeType: mime, data } }],
        },
      ],
    });

    const parts = response.candidates?.[0]?.content?.parts ?? [];
    let outImage: string | null = null;
    let outMime = "image/png";
    let outText = "";

    for (const part of parts) {
      if (part.inlineData?.data) {
        outImage = part.inlineData.data;
        outMime = part.inlineData.mimeType || outMime;
      } else if (part.text) {
        outText += part.text;
      }
    }

    if (!outImage) {
      // O modelo respondeu mas não devolveu imagem (pode ter recusado ou só comentado).
      return NextResponse.json(
        {
          error: "O modelo não retornou uma imagem.",
          detail: outText || "Sem detalhes. Tente ajustar o prompt ou usar outra foto.",
        },
        { status: 502 }
      );
    }

    return NextResponse.json({
      imageBase64: `data:${outMime};base64,${outImage}`,
      text: outText,
      model: MODEL,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Erro desconhecido ao chamar o Gemini.";
    return NextResponse.json({ error: "Falha na geração.", detail: message }, { status: 500 });
  }
}
