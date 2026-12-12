"use client";

const makeFlakes = (count: number, seed: number) =>
  Array.from({ length: count }, (_, i) => {
    const n = (i * 9301 + seed * 49297) % 233280;
    const r = (a: number, b: number) => a + ((n % 1000) / 1000) * (b - a);
    const n2 = (i * 7919 + seed * 3413) % 233280;
    const r2 = (a: number, b: number) => a + ((n2 % 1000) / 1000) * (b - a);
    const size = 2.2 + (n % 8) * 0.85;
    return {
      left: `${(i * 37 + (n % 97)) % 100}%`,
      top: `${(i * 53 + (n2 % 89)) % 100}%`,
      size,
      opacity: r2(0.35, 0.82),
      duration: r(11, 24),
      delay: -r2(0, 24),
      drift: r(-16, 16),
    };
  });

const desktopFlakes = makeFlakes(56, 7);
const mobileFlakes = desktopFlakes.slice(0, 28);

function FlakeLayer({ flakes, className }: { flakes: ReturnType<typeof makeFlakes>; className?: string }) {
  return (
    <div aria-hidden="true" className={`pointer-events-none absolute inset-0 z-[3] overflow-hidden ${className ?? ""}`}>
      {flakes.map((flake, i) => (
        <span
          key={i}
          className="snowflake absolute rounded-full bg-white motion-reduce:animate-none"
          style={{
            left: flake.left,
            top: flake.top,
            width: flake.size,
            height: flake.size,
            opacity: flake.opacity,
            animationDuration: `${flake.duration}s`,
            animationDelay: `${flake.delay}s`,
            ["--drift" as string]: `${flake.drift}px`,
          }}
        />
      ))}
    </div>
  );
}

export function Snowfall() {
  return (
    <>
      <FlakeLayer flakes={mobileFlakes} className="md:hidden" />
      <FlakeLayer flakes={desktopFlakes} className="hidden md:block motion-reduce:hidden" />
      <FlakeLayer flakes={mobileFlakes} className="hidden motion-reduce:md:block" />
    </>
  );
}
