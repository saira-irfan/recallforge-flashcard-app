"use client";

import Image from "next/image";
import { useState } from "react";

// Uploads a deck cover to /api/upload (Cloudinary) and reports the URL.
// With `name`, it also writes the URL into a hidden input for <form action>.
export function CoverUpload({
  value,
  onChange,
  name,
}: {
  value: string;
  onChange?: (url: string) => void;
  name?: string;
}) {
  const [url, setUrl] = useState(value);
  const [status, setStatus] = useState<"idle" | "uploading">("idle");
  const [error, setError] = useState("");

  async function handleFile(file: File | undefined) {
    if (!file) return;
    setError("");
    if (file.size > 2 * 1024 * 1024) {
      setError("Image must be 2 MB or smaller.");
      return;
    }
    setStatus("uploading");
    try {
      const body = new FormData();
      body.append("file", file);
      const res = await fetch("/api/upload", { method: "POST", body });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Upload failed.");
      setUrl(data.url);
      onChange?.(data.url);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Upload failed.");
    } finally {
      setStatus("idle");
    }
  }

  return (
    <div className="sm:col-span-2">
      <span className="mb-1.5 block text-sm font-semibold text-slate-800">Cover Image</span>
      {name && <input type="hidden" name={name} value={url} />}
      <div className="flex items-center gap-4 rounded-2xl border border-dashed border-indigo-200 bg-indigo-50/40 p-3">
        <div className="relative h-20 w-32 shrink-0 overflow-hidden rounded-xl bg-white shadow-sm">
          <Image src={url} alt="Deck cover preview" fill sizes="128px" className="object-cover" />
        </div>
        <div className="min-w-0 flex-1 space-y-1">
          <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-indigo-600 px-3 py-2 text-xs font-semibold text-white shadow-sm hover:bg-indigo-700">
            {status === "uploading" ? "Uploading..." : "Upload image"}
            <input
              type="file"
              accept="image/png,image/jpeg,image/webp,image/gif"
              className="sr-only"
              disabled={status === "uploading"}
              onChange={(e) => handleFile(e.target.files?.[0])}
            />
          </label>
          <p className="text-xs text-slate-500">PNG, JPG, WEBP or GIF, up to 2 MB.</p>
          {error && <p className="text-xs font-medium text-rose-600">{error}</p>}
        </div>
      </div>
    </div>
  );
}
