"use client";

type Props = { onStart: () => void };

export default function Landing({ onStart }: Props) {
  return (
    <section className="min-h-screen flex items-center justify-center px-5 py-10">
      <div className="max-w-md w-full text-center">
        <h1 className="text-4xl font-extrabold leading-tight mb-4">
          Find Your Perfect
          <br />
          <span className="text-[#d81b60]">Lip Color</span> 💋
        </h1>
        <p className="text-gray-500 mb-8 leading-relaxed">
          Upload a selfie. We&apos;ll analyze your skin tone and recommend the
          lip shades that were made for you.
        </p>

        <div className="flex items-center justify-center gap-3 mb-8 flex-wrap">
          {[
            { icon: "📸", text: "Take a Selfie" },
            { icon: "🎨", text: "AI Analyzes" },
            { icon: "💄", text: "Get Your Colors" },
          ].map((step, i) => (
            <div key={i} className="flex items-center gap-3">
              {i > 0 && <span className="text-gray-300 text-lg">→</span>}
              <div className="text-center">
                <div className="text-3xl mb-1">{step.icon}</div>
                <div className="text-xs font-semibold text-gray-500">
                  {step.text}
                </div>
              </div>
            </div>
          ))}
        </div>

        <button
          onClick={onStart}
          className="bg-gradient-to-r from-[#d81b60] to-[#ad1457] text-white px-12 py-4 rounded-full text-lg font-bold shadow-lg shadow-pink-300/30 hover:-translate-y-0.5 hover:shadow-xl transition-all cursor-pointer"
        >
          Find My Color
        </button>
        <p className="text-xs text-gray-400 mt-4">
          🔒 Your photo never leaves your device
        </p>
      </div>
    </section>
  );
}
