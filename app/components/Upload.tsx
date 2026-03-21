"use client";
import { useRef, useState } from "react";

type Props = {
  onBack: () => void;
  onAnalyze: (img: HTMLImageElement, noBgImg: HTMLImageElement | null) => void;
};

export default function Upload({ onBack, onAnalyze }: Props) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [imgEl, setImgEl] = useState<HTMLImageElement | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [processing, setProcessing] = useState(false);

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    setFile(f);
    const reader = new FileReader();
    reader.onload = (ev) => {
      const src = ev.target?.result as string;
      setPreview(src);
      const img = new Image();
      img.onload = () => setImgEl(img);
      img.src = src;
    };
    reader.readAsDataURL(f);
  };

  const handleAnalyze = async () => {
    if (!imgEl || !file) return;
    setProcessing(true);

    try {
      // Call Remove.bg API
      const formData = new FormData();
      formData.append("image_file", file);

      const res = await fetch("/api/remove-bg", {
        method: "POST",
        body: formData,
      });

      let noBgImg: HTMLImageElement | null = null;

      if (res.ok) {
        const blob = await res.blob();
        const url = URL.createObjectURL(blob);
        noBgImg = await loadImage(url);
      } else {
        console.warn("Remove.bg failed, continuing with original image");
      }

      onAnalyze(imgEl, noBgImg);
    } catch (err) {
      console.warn("Remove.bg error, using original:", err);
      onAnalyze(imgEl, null);
    } finally {
      setProcessing(false);
    }
  };

  return (
    <section className="min-h-screen flex items-center justify-center px-5 py-10">
      <div className="max-w-md w-full text-center">
        <button
          onClick={onBack}
          className="text-gray-400 text-sm mb-5 hover:text-[#d81b60] transition cursor-pointer"
        >
          ← Back
        </button>
        <h2 className="text-2xl font-bold mb-2">
          Show Us Your Beautiful Face
        </h2>
        <p className="text-sm text-gray-400 mb-6">
          For best results: good lighting, face the camera, minimal makeup
        </p>

        <div
          onClick={() => fileRef.current?.click()}
          onKeyDown={(e) => e.key === "Enter" && fileRef.current?.click()}
          role="button"
          tabIndex={0}
          className="w-full aspect-square border-3 border-dashed border-pink-200 rounded-3xl flex items-center justify-center cursor-pointer overflow-hidden mb-6 bg-white/50 hover:border-[#d81b60] transition relative"
        >
          {preview ? (
            <img
              src={preview}
              alt="Your selfie"
              className="w-full h-full object-cover absolute inset-0"
            />
          ) : (
            <div className="text-center text-gray-400">
              <div className="text-5xl mb-2">📷</div>
              <p>Tap to upload or take a photo</p>
            </div>
          )}
        </div>

        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          onChange={handleFile}
          className="hidden"
        />

        <button
          disabled={!imgEl || processing}
          onClick={handleAnalyze}
          className="bg-gradient-to-r from-[#d81b60] to-[#ad1457] text-white px-10 py-4 rounded-full text-lg font-bold shadow-lg shadow-pink-300/30 hover:-translate-y-0.5 hover:shadow-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed disabled:translate-y-0 cursor-pointer"
        >
          {processing ? "Removing Background..." : "Analyze My Skin Tone ✨"}
        </button>
      </div>
    </section>
  );
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}
