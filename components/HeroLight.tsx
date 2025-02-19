// components/HeroLight.tsx
"use client";

import DoubleSignin from "@/components/DoubleSignin"; // Adjust the path as needed

const HeroLight = () => {
  return (
  <section className="w-full h-[75vh] bg-gradient-to-b from-gray-100 to-white text-gray-900 flex flex-col items-center justify-center gap-16 px-8 py-8 lg:py-20">
    <div className="flex flex-col gap-10 items-center justify-center text-center">
      <h1 className="font-extrabold text-5xl lg:text-6xl tracking-tight">
      Bring tech to market, faster
      </h1>
      <p className="text-2xl opacity-80 leading-relaxed">
        AI powered by DeepSeek&apos;s R1 model, <br /> analyzing scientific papers for technology readiness and market potential 🧬🤖🔬
      </p>

      {/* Wrapped in a div to maintain proper width and prevent layout shifts */}
      <div className="flex">
        <DoubleSignin />
      </div>
    </div>
  </section>

  );
};

export default HeroLight;
