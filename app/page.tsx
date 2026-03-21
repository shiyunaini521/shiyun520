"use client";
import { useState } from "react";
import Landing from "./components/Landing";
import Upload from "./components/Upload";
import LoadingScreen from "./components/Loading";
import Results from "./components/Results";
import { analyzeSkinTone, type SkinTone } from "./lib/analyze";

type Screen = "landing" | "upload" | "loading" | "results";

export default function Home() {
  const [screen, setScreen] = useState<Screen>("landing");
  const [tone, setTone] = useState<SkinTone | null>(null);
  const [noBgSrc, setNoBgSrc] = useState<string | null>(null);

  const handleAnalyze = (
    img: HTMLImageElement,
    noBgImg: HTMLImageElement | null
  ) => {
    setScreen("loading");
    // Save noBg image src for the share card
    if (noBgImg) setNoBgSrc(noBgImg.src);

    setTimeout(() => {
      const result = analyzeSkinTone(img, noBgImg);
      setTone(result);
      setScreen("results");
    }, 1500);
  };

  return (
    <main className="flex-1">
      {screen === "landing" && (
        <Landing onStart={() => setScreen("upload")} />
      )}
      {screen === "upload" && (
        <Upload
          onBack={() => setScreen("landing")}
          onAnalyze={handleAnalyze}
        />
      )}
      {screen === "loading" && <LoadingScreen />}
      {screen === "results" && tone && (
        <Results
          toneName={tone.name}
          toneHex={tone.hex}
          noBgSrc={noBgSrc}
          onBack={() => {
            setNoBgSrc(null);
            setScreen("upload");
          }}
        />
      )}

      <footer className="text-center py-6 text-[0.7rem] text-gray-300">
        <p>
          Your photo is processed entirely in your browser. We never collect,
          store, or transmit your images.
        </p>
        <p className="mt-1">© 2026 Find Your Perfect Lip Color</p>
      </footer>
    </main>
  );
}
