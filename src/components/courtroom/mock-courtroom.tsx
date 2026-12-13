"use client";

import { useEffect } from "react";
import { useCourtStore } from "@/store/court-store";
import { mockCourtResponse } from "@/store/mock-court-fixture";
import { giftRequestSchema } from "@/lib/validations/gift-request";
import { Courtroom } from "./courtroom";

const mockCourtRequest = giftRequestSchema.parse({
  recipientName: "Hamza",
  interests: ["Tech", "Electronics", "DIY"],
  budget: { min: 30, max: 100 },
});

export function MockCourtroom() {
  const setSubmittedRequest = useCourtStore((s) => s.setSubmittedRequest);
  const startGeneration = useCourtStore((s) => s.startGeneration);
  const setGiftResponse = useCourtStore((s) => s.setGiftResponse);

  useEffect(() => {
    setSubmittedRequest(mockCourtRequest);
    startGeneration();
    setGiftResponse(mockCourtResponse);
  }, [setSubmittedRequest, startGeneration, setGiftResponse]);

  return <Courtroom />;
}
