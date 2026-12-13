import type { Metadata } from "next";
import { Courtroom } from "@/components/courtroom/courtroom";

export const metadata: Metadata = {
  title: "Gift Court",
  description: "Watch the Elf Court debate and Santa deliver the verdict.",
};

export default function CourtroomPage() {
  return <Courtroom />;
}
