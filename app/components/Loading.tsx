"use client";

export default function Loading() {
  return (
    <section className="min-h-screen flex items-center justify-center px-5">
      <div className="text-center">
        <div className="w-14 h-14 border-4 border-pink-100 border-t-[#d81b60] rounded-full animate-spin mx-auto mb-6" />
        <p className="text-xl font-semibold">Analyzing your skin tone...</p>
        <p className="text-sm text-gray-400 mt-2">This only takes a moment</p>
      </div>
    </section>
  );
}
