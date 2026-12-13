import Image from "next/image";
import { notFound } from "next/navigation";
import { BACKGROUND_ASSETS } from "@/lib/constants/assets";
import { VerdictPreviewClient } from "./verdict-preview-client";

export default function VerdictPreviewPage() {
  if (process.env.NODE_ENV === "production") notFound();

  return (
    <main className="relative min-h-screen overflow-x-clip bg-[#06281c] px-4 py-10 sm:px-6">
      <div className="absolute inset-0 z-0">
        <Image
          src={BACKGROUND_ASSETS.courtroomBackground.src}
          alt=""
          fill
          priority
          sizes="100vw"
          className="object-cover object-center"
        />
        <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(4,22,15,0.82)_0%,rgba(6,40,28,0.86)_45%,rgba(4,22,15,0.92)_100%)]" />
      </div>
      <div className="relative z-10">
        <VerdictPreviewClient />
      </div>
    </main>
  );
}
