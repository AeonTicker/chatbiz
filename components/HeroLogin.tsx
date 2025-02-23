import TestimonialsAvatars from "./TestimonialsAvatars";
import DoubleSignin from "./DoubleSignin";


const HeroLogin = () => {
  return (
      <section className="w-full lg:min-h-[20vh] lg:max-h-[75vh] min-h-screen bg-white text-base-content flex flex-col lg:flex-row items-center justify-center gap-16 lg:gap-20 px-8 py-8 lg:py-20">
      <div className="flex flex-col gap-10 lg:gap-14 items-center justify-center text-center lg:text-left lg:items-start lg:ml-14">

        <h1 className="font-extrabold text-4xl lg:text-6xl tracking-tight md:-mb-4">
        Bring tech to market, faster
        </h1>
        <p className="text-2xl opacity-80 leading-relaxed">
          AI powered by DeepSeek, analyzing scientific papers for technology readiness and market potential 🧬🤖🔬
        </p>

        <TestimonialsAvatars priority={true} />
      </div>
      
      {/* Wrapped in a div to maintain proper width and prevent layout shifts */}
      <div className="lg:w-full">
        <DoubleSignin />
      </div>
    </section>
  );
};

export default HeroLogin;
