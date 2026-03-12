import { createHash } from "node:crypto";
import { NextResponse } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type CloudinaryConfig = {
  cloudName: string;
  apiKey: string;
  apiSecret: string;
  folder: string;
};

function getCloudinaryConfig(): CloudinaryConfig {
  const cloudinaryUrl = process.env.CLOUDINARY_URL?.trim();

  if (!cloudinaryUrl) {
    throw new Error("CLOUDINARY_URL is not set.");
  }

  const parsed = new URL(cloudinaryUrl);
  const cloudName = parsed.hostname;
  const apiKey = decodeURIComponent(parsed.username);
  const apiSecret = decodeURIComponent(parsed.password);
  const folder = process.env.CLOUDINARY_UPLOAD_FOLDER?.trim() || "atlas-trails";

  if (!cloudName || !apiKey || !apiSecret) {
    throw new Error("CLOUDINARY_URL is invalid.");
  }

  return {
    cloudName,
    apiKey,
    apiSecret,
    folder,
  };
}

function createSignature(params: Record<string, string>, apiSecret: string) {
  const serializedParams = Object.entries(params)
    .filter(([, value]) => value)
    .sort(([leftKey], [rightKey]) => leftKey.localeCompare(rightKey))
    .map(([key, value]) => `${key}=${value}`)
    .join("&");

  return createHash("sha1").update(`${serializedParams}${apiSecret}`).digest("hex");
}

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const file = formData.get("file");

    if (!(file instanceof File) || file.size === 0) {
      return NextResponse.json({ error: "Image file is required." }, { status: 400 });
    }

    const { cloudName, apiKey, apiSecret, folder } = getCloudinaryConfig();
    const timestamp = String(Math.floor(Date.now() / 1000));
    const signature = createSignature({ folder, timestamp }, apiSecret);

    const cloudinaryFormData = new FormData();
    cloudinaryFormData.append("file", file);
    cloudinaryFormData.append("api_key", apiKey);
    cloudinaryFormData.append("timestamp", timestamp);
    cloudinaryFormData.append("signature", signature);
    cloudinaryFormData.append("folder", folder);

    const response = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/image/upload`, {
      method: "POST",
      body: cloudinaryFormData,
    });

    const data = (await response.json()) as {
      secure_url?: string;
      original_filename?: string;
      error?: { message?: string };
    };

    if (!response.ok || !data.secure_url) {
      return NextResponse.json(
        { error: data.error?.message ?? "Cloudinary upload failed." },
        { status: response.status || 500 },
      );
    }

    return NextResponse.json({
      data: {
        url: data.secure_url,
        name: data.original_filename ?? file.name,
      },
    });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Upload failed." },
      { status: 500 },
    );
  }
}
