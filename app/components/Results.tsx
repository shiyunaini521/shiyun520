"use client";
import { LIP_DATA, type LipColor } from "../lib/lip-data";
import { generateShareCard } from "../lib/share-card";

type Props = {
  toneName: string;
  toneHex: string;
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

export default function Results({ toneName, toneHex, onBack }: Props) {
  const data = LIP_DATA[toneName] || LIP_DATA["Fair Cool"];

  const handleSave = () => {
    const dataUrl = generateShareCard(toneName, toneHex);
    const link = document.createElement("a");
    link.download = "my-lip-colors.png";
    link.href = dataUrl;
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
