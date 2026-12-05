import { createHash } from "crypto";
import { jsonError, requireSession } from "@/lib/api-helpers";

const MAX_BYTES = 2 * 1024 * 1024; // 2 MB
const ALLOWED_TYPES = ["image/png", "image/jpeg", "image/webp", "image/gif"];

// POST /api/upload  (multipart form, field "file")
// Logged-in users upload a deck cover image; we sign the request to Cloudinary
// on the server so the API secret never reaches the browser.
export async function POST(request: Request) {
  try {
    const { session, response } = await requireSession();
    if (!session) return response;

    const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
    const apiKey = process.env.CLOUDINARY_API_KEY;
    const apiSecret = process.env.CLOUDINARY_API_SECRET;
    if (!cloudName || !apiKey || !apiSecret) {
      return jsonError("Image upload is not configured on this server.", 503);
    }

    const form = await request.formData().catch(() => null);
    const file = form?.get("file");
    if (!(file instanceof File)) {
      return jsonError("Please choose an image file.", 400);
    }
    if (!ALLOWED_TYPES.includes(file.type)) {
      return jsonError("Only PNG, JPG, WEBP or GIF images are allowed.", 400);
    }
    if (file.size > MAX_BYTES) {
      return jsonError("Image must be 2 MB or smaller.", 400);
    }

    const timestamp = Math.floor(Date.now() / 1000).toString();
    const folder = "recallforge/decks";
    // Cloudinary signature: sha1 of the sorted params + API secret.
    const signature = createHash("sha1")
      .update(`folder=${folder}&timestamp=${timestamp}${apiSecret}`)
      .digest("hex");

    const upload = new FormData();
    upload.append("file", file);
    upload.append("api_key", apiKey);
    upload.append("timestamp", timestamp);
    upload.append("folder", folder);
    upload.append("signature", signature);

    const res = await fetch(
      `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`,
      { method: "POST", body: upload }
    );
    if (!res.ok) {
      return jsonError("Image upload failed. Please try again.", 502);
    }

    const data = (await res.json()) as { secure_url?: string };
    if (!data.secure_url) {
      return jsonError("Image upload failed. Please try again.", 502);
    }
    return Response.json({ url: data.secure_url }, { status: 201 });
  } catch {
    return jsonError("Something went wrong while uploading.", 500);
  }
}
