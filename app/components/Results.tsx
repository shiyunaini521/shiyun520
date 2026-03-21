"use client";
import { LIP_DATA, type LipColor } from "../lib/lip-data";

type Props = {
  toneName: string;
  toneHex: string;
  noBgSrc: string | null;
  onBack: () => void;
};

function LipCard({ lip }: { lip: LipColor }) {
  return (
    <div className="flex-1 min-w-[100px] bg-white rounded-2xl p-3.5 text-center shadow-sm hover:-translate-y-1 transition">
      <div
        className="w-12 h-12 rounded-full mx-auto mb-2 border-2 border-black/5"
        style={{ background: lip.color }}
      />
      <div className="text-xs font-bold mb-1">{lip.name}</div>
      <span className="text-[0.65rem] text-gray-400 bg-pink-50 px-2 py-0.5 rounded-full">
        {lip.tag}
      </span>
    </div>
  );
}

export default function Results({ toneName, toneHex, noBgSrc, onBack }: Props) {
  const data = LIP_DATA[toneName] || LIP_DATA["Fair Cool"];

  const handleSave = async () => {
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d")!;
    canvas.width = 600;
    canvas.height = 900;

    // Background gradient
    const grad = ctx.createLinearGradient(0, 0, 600, 900);
    grad.addColorStop(0, "#fce4ec");
    grad.addColorStop(0.5, "#f3e5f5");
    grad.addColorStop(1, "#e8d5f5");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 600, 900);

    // Title
    ctx.fillStyle = "#2d2d2d";
    ctx.font = "bold 26px Poppins, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("My Perfect Lip Colors 💋", 300, 50);

    let yOffset = 80;

    // If we have a no-bg portrait, draw it on the card
    if (noBgSrc) {
      try {
        const portrait = await loadImage(noBgSrc);
        const maxH = 200;
        const ratio = portrait.naturalWidth / portrait.naturalHeight;
        const drawH = maxH;
        const drawW = drawH * ratio;
        // Draw portrait centered with a circle clip
        ctx.save();
        ctx.beginPath();
        ctx.arc(300, yOffset + maxH / 2, maxH / 2, 0, Math.PI * 2);
        ctx.clip();
        ctx.drawImage(portrait, 300 - drawW / 2, yOffset, drawW, drawH);
        ctx.restore();

        // Circle border
        ctx.beginPath();
        ctx.arc(300, yOffset + maxH / 2, maxH / 2, 0, Math.PI * 2);
        ctx.strokeStyle = "#fff";
        ctx.lineWidth = 4;
        ctx.stroke();

        yOffset += maxH + 20;
      } catch {
        yOffset += 10;
      }
    }

    // Skin tone swatch + name
    ctx.beginPath();
    ctx.arc(300, yOffset + 25, 25, 0, Math.PI * 2);
    ctx.fillStyle = toneHex;
    ctx.fill();
    ctx.strokeStyle = "#fff";
    ctx.lineWidth = 3;
    ctx.stroke();
    yOffset += 65;

    ctx.fillStyle = "#2d2d2d";
    ctx.font = "bold 20px Poppins, sans-serif";
    ctx.fillText(toneName, 300, yOffset);
    yOffset += 22;

    ctx.font = "14px Poppins, sans-serif";
    ctx.fillStyle = "#888";
    ctx.fillText(data.desc, 300, yOffset);
    yOffset += 40;

    // Lip colors
    const allColors = [...data.recommended, ...data.bold];
    allColors.forEach((lip, i) => {
      const x = 80 + (i % 3) * 180;
      const y = yOffset + Math.floor(i / 3) * 120;
      ctx.beginPath();
      ctx.arc(x + 40, y + 25, 28, 0, Math.PI * 2);
      ctx.fillStyle = lip.color;
      ctx.fill();
      ctx.fillStyle = "#2d2d2d";
      ctx.font = "bold 12px Poppins, sans-serif";
      ctx.fillText(lip.name, x + 40, y + 68);
      ctx.font = "10px Poppins, sans-serif";
      ctx.fillStyle = "#999";
      ctx.fillText(lip.tag, x + 40, y + 84);
    });

    // Watermark
    ctx.fillStyle = "#ccc";
    ctx.font = "11px Poppins, sans-serif";
    ctx.fillText("Find Your Perfect Lip Color ✨", 300, 870);

    // Download
    const link = document.createElement("a");
    link.download = "my-lip-colors.png";
    link.href = canvas.toDataURL("image/png");
    link.click();
  };

  const handleShare = async () => {
    if (navigator.share) {
      await navigator.share({
        title: "My Perfect Lip Color",
        text: "I found my perfect lip colors! Try it:",
        url: window.location.href,
      });
    } else {
      await navigator.clipboard.writeText(window.location.href);
      alert("Link copied!");
    }
  };

  return (
    <section className="min-h-screen flex items-center justify-center px-5 py-10">
      <div className="max-w-md w-full">
        <button
          onClick={onBack}
          className="text-gray-400 text-sm mb-5 hover:text-[#d81b60] transition cursor-pointer"
        >
          ← Try Again
        </button>
        <h2 className="text-2xl font-bold mb-6 text-center">
          Your Results ✨
        </h2>

        {/* Portrait preview if available */}
        {noBgSrc && (
          <div className="flex justify-center mb-6">
            <div className="w-32 h-32 rounded-full overflow-hidden border-4 border-white shadow-lg">
              <img
                src={noBgSrc}
                alt="Your portrait"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        )}

        {/* Tone Card */}
        <div className="flex items-center gap-4 bg-white rounded-2xl p-5 shadow-md mb-7">
          <div
            className="w-16 h-16 rounded-full shrink-0 border-3 border-white shadow-md"
            style={{ background: toneHex }}
          />
          <div>
            <h3 className="text-lg font-bold">{toneName}</h3>
            <p className="text-xs text-gray-400 mt-1">{data.desc}</p>
          </div>
        </div>

        {/* Recommended */}
        <h3 className="text-sm font-bold mb-4">Your Perfect Lip Colors</h3>
        <div className="flex flex-wrap gap-3 mb-2">
          {data.recommended.map((lip) => (
            <LipCard key={lip.name} lip={lip} />
          ))}
        </div>

        {/* Bold */}
        <h3 className="text-sm font-bold mt-7 mb-4">
          Feeling Bold? Try These 🔥
        </h3>
        <div className="flex flex-wrap gap-3">
          {data.bold.map((lip) => (
            <LipCard key={lip.name} lip={lip} />
          ))}
        </div>

        {/* Share */}
        <div className="flex gap-3 justify-center mt-8">
          <button
            onClick={handleSave}
            className="border-2 border-[#d81b60] text-[#d81b60] px-7 py-3 rounded-full font-semibold hover:bg-pink-50 transition cursor-pointer"
          >
            💾 Save Card
          </button>
          <button
            onClick={handleShare}
            className="border-2 border-[#d81b60] text-[#d81b60] px-7 py-3 rounded-full font-semibold hover:bg-pink-50 transition cursor-pointer"
          >
            🔗 Share
          </button>
        </div>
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
