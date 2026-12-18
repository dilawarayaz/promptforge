import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = {
  title: "PromptForge — AI Prompt Builder, Scorer & Optimizer",
  description: "Turn weak prompts into strong ones. Guided builder, live 6-dimension score, one-click optimizer, A/B comparison and templates — free, in your browser, no sign-up.",
  keywords: ["prompt engineering","AI prompt builder","prompt optimizer","ChatGPT prompts","prompt score"],
  openGraph: { title: "PromptForge — Build prompts that actually work", description: "Score, fix and compare your AI prompts in seconds.", type: "website" },
};
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (<html lang="en"><body className="bg-[#080812] text-slate-100 antialiased">{children}</body></html>);
}
