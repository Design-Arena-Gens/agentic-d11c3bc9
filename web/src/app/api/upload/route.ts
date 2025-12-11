import { NextResponse } from "next/server";
import { generateSEO, GenerationInput, VideoCategory } from "@/lib/generator";

const isVideoCategory = (value: string): value is VideoCategory => {
  return ["tech", "vlog", "shorts", "gaming", "tutorial"].includes(value);
};

const isMonetization = (
  value: string | null,
): value is GenerationInput["monetization"] => {
  return value === "enabled" || value === "disabled" || value === "limited";
};

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const videoLink = toOptionalString(formData.get("videoLink"));
    const schedule = toOptionalString(formData.get("schedule"));
    const language = toRequiredString(formData.get("language"), "language");
    const monetizationRaw = toOptionalString(formData.get("monetization"));
    const categoryRaw = toRequiredString(formData.get("category"), "category");
    const videoFile = formData.get("videoFile");

    if (!isVideoCategory(categoryRaw)) {
      return NextResponse.json(
        { error: "Unsupported category" },
        { status: 422 },
      );
    }

    if (!isMonetization(monetizationRaw)) {
      return NextResponse.json(
        { error: "Invalid monetization preference" },
        { status: 422 },
      );
    }

    if (!videoLink && !(videoFile instanceof File && videoFile.name)) {
      return NextResponse.json(
        { error: "Provide a video link or upload a file" },
        { status: 400 },
      );
    }

    const input: GenerationInput = {
      videoLink: videoLink ?? undefined,
      videoFileName:
        videoFile instanceof File && videoFile.name ? videoFile.name : undefined,
      category: categoryRaw,
      language,
      monetization: monetizationRaw,
      scheduleISO: schedule ?? undefined,
    };

    const seo = generateSEO(input);
    const uploadTicket = {
      id: crypto.randomUUID(),
      status: "processed" as const,
      createdAt: new Date().toISOString(),
    };

    return NextResponse.json({
      success: true,
      ...seo,
      uploadTicket,
    });
  } catch (error) {
    return NextResponse.json(
      { error: (error as Error).message ?? "Upload failed" },
      { status: 400 },
    );
  }
}

function toRequiredString(value: FormDataEntryValue | null, field: string) {
  if (!value || typeof value !== "string" || value.trim().length === 0) {
    throw new Error(`Missing field: ${field}`);
  }
  return value.trim();
}

function toOptionalString(value: FormDataEntryValue | null) {
  if (!value || typeof value !== "string") return null;
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : null;
}

export const dynamic = "force-dynamic";
