// INTEGRATION POINT — AI image analysis and AI-written explanations.
//
// No AI service is connected. FutureLoop therefore never claims that a photo was analysed:
// every assessment is built from the details the member typed in and is labelled
// "Manual assessment" in the interface.
//
// To connect a real model later: implement analyseProductImage in a server function
// (the API key must stay on the server), return a suggestion, and flip
// AI_IMAGE_ANALYSIS_CONNECTED to true. The scanner only pre-fills fields from a suggestion;
// the member still confirms them.

import type { Category, Condition } from "@/lib/models";

export const AI_IMAGE_ANALYSIS_CONNECTED = false;

export const ASSESSMENT_LABEL = AI_IMAGE_ANALYSIS_CONNECTED ? "AI-assisted assessment" : "Manual assessment";

export interface ImageAnalysisSuggestion {
  category: Category | null;
  condition: Condition | null;
  visibleDamage: string | null;
}

export async function analyseProductImage(_image: File): Promise<ImageAnalysisSuggestion | null> {
  return null;
}
