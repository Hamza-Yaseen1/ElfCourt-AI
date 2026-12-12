import type { Metadata } from "next";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { GiftFinderForm } from "@/components/gift-finder/gift-finder-form";

export const metadata: Metadata = {
  title: "Gift Finder",
  description: "Tell the Elf Court about your recipient and get ready for a thoughtful gift verdict.",
};

export default function GiftFinderPage() {
  return (
    <>
      <Navbar />
      <GiftFinderForm />
      <Footer />
    </>
  );
}
