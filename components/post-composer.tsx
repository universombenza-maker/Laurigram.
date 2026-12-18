"use client";
import { useRef, useState } from "react";
import { createClient } from "@/lib/supabase/client";

async function compressImage(file: File): Promise<Blob> {
  const image = await createImageBitmap(file);
  const scale = Math.min(1, 1600 / Math.max(image.width, image.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(image.width * scale);
  canvas.height = Math.round(image.height * scale);
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Não foi possível preparar a fotografia.");
  context.drawImage(image, 0, 0, canvas.width, canvas.height);
  return await new Promise((resolve, reject) => canvas.toBlob(blob => blob ? resolve(blob) : reject(new Error("Falha ao comprimir a fotografia.")), "image/webp", 0.78));
}

export default function PostComposer({ userId }: { userId: string }) {
  const [content, setContent] = useState("");
  const [files, setFiles] = useState<File[]>([]);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  async function publish(event: React.FormEvent) {
    event.preventDefault();
    if (!content.trim() && !files.length) return;
    setBusy(true); setMessage("");
    try {
      const supabase = createClient();
      const urls: string[] = [];
      for (const file of files) {
        if (!file.type.startsWith("image/")) throw new Error("Só aceitamos fotografias.");
        const blob = await compressImage(file);
        const path = userId + "/" + crypto.randomUUID() + ".webp";
        const { error: uploadError } = await supabase.storage.from("laurigram-media").upload(path, blob, { contentType: "image/webp", upsert: false });
        if (uploadError) throw uploadError;
        const { data } = supabase.storage.from("laurigram-media").getPublicUrl(path);
        urls.push(data.publicUrl);
      }
      const { error } = await supabase.from("laurigram_posts").insert({ user_id: userId, content: content.trim(), image_urls: urls });
      if (error) throw error;
      window.location.reload();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Não foi possível publicar.");
    } finally { setBusy(false); }
  }

  return <form className="composer" onSubmit={publish}>
    <textarea value={content} onChange={e => setContent(e.target.value)} maxLength={2000} placeholder="O que queres partilhar hoje?" aria-label="Texto da publicação" />
    {files.length > 0 && <div className="selected-files">{files.map(f => f.name).join(" · ")}</div>}
    {message && <p className="form-message">{message}</p>}
    <div className="composer-actions"><button type="button" className="photo-button" onClick={() => inputRef.current?.click()}>＋ Fotografias ({files.length}/4)</button><input ref={inputRef} hidden type="file" accept="image/jpeg,image/png,image/webp" multiple onChange={e => setFiles(Array.from(e.target.files || []).slice(0,4))}/><span>{content.length}/2000</span><button className="publish-button" disabled={busy || (!content.trim() && !files.length)}>{busy ? "A publicar..." : "Publicar"}</button></div>
  </form>;
}
