import { notFound } from "next/navigation";
import { MockCourtroom } from "@/components/courtroom/mock-courtroom";

export default function CourtroomPreviewPage() {
  if (process.env.NODE_ENV === "production") notFound();

  return <MockCourtroom />;
}
