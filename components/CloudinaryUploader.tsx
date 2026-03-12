"use client";

import { type ChangeEvent, useRef, useState } from "react";

type CloudinaryUploaderProps = {
  buttonLabel: string;
  helperText?: string;
  multiple?: boolean;
  onUploaded: (urls: string[]) => void;
};

type UploadState = "idle" | "uploading" | "success" | "error";

function getCloudinaryConfig() {
  return {
    cloudName: process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME ?? "",
    uploadPreset: process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET ?? "",
    folder: process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_FOLDER ?? "",
  };
}

export default function CloudinaryUploader({
  buttonLabel,
  helperText,
  multiple = false,
  onUploaded,
}: CloudinaryUploaderProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [state, setState] = useState<UploadState>("idle");
  const [message, setMessage] = useState("");

  async function handleChange(event: ChangeEvent<HTMLInputElement>) {
    const files = Array.from(event.target.files ?? []);
    const { cloudName, uploadPreset, folder } = getCloudinaryConfig();

    if (!cloudName || !uploadPreset) {
      setState("error");
      setMessage("Set NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME and NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET.");
      return;
    }

    if (files.length === 0) {
      return;
    }

    setState("uploading");
    setMessage("");

    try {
      const uploadedUrls = await Promise.all(
        files.map(async (file) => {
          const formData = new FormData();
          formData.append("file", file);
          formData.append("upload_preset", uploadPreset);

          if (folder) {
            formData.append("folder", folder);
          }

          const response = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/image/upload`, {
            method: "POST",
            body: formData,
          });

          const data = (await response.json()) as { secure_url?: string; error?: { message?: string } };

          if (!response.ok || !data.secure_url) {
            throw new Error(data.error?.message ?? "Upload failed");
          }

          return data.secure_url;
        }),
      );

      onUploaded(uploadedUrls);
      setState("success");
      setMessage(
        uploadedUrls.length === 1
          ? "Image uploaded to Cloudinary."
          : `${uploadedUrls.length} images uploaded to Cloudinary.`,
      );
      event.target.value = "";
    } catch (error) {
      setState("error");
      setMessage(error instanceof Error ? error.message : "Upload failed");
    }
  }

  return (
    <div className="rounded-[20px] border border-dashed border-slate-300 bg-slate-50 p-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-sm font-semibold text-slate-900">{buttonLabel}</p>
          {helperText ? <p className="mt-1 text-xs text-slate-500">{helperText}</p> : null}
        </div>
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          disabled={state === "uploading"}
          className="rounded-full border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 transition hover:border-surf hover:text-surf disabled:cursor-not-allowed disabled:opacity-70"
        >
          {state === "uploading" ? "Uploading..." : "Upload"}
        </button>
      </div>

      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        multiple={multiple}
        onChange={handleChange}
        className="hidden"
      />

      {message ? (
        <p
          className={`mt-3 text-xs ${
            state === "error"
              ? "text-red-600"
              : state === "success"
                ? "text-palm"
                : "text-slate-500"
          }`}
        >
          {message}
        </p>
      ) : null}
    </div>
  );
}
