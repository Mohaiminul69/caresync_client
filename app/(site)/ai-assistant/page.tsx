import type { Metadata } from "next";

import { Assistant } from "@/components/ai/assistant";

export const metadata: Metadata = {
  title: "AI Health Assistant · CareSync",
  description: "Describe your symptoms to see how urgent they are and which CareSync specialist to see.",
};

export default function AiAssistantPage() {
  return (
    <div className="bg-canvas">
      <Assistant />
    </div>
  );
}
