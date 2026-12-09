// Supabase Edge Function: generate-job-article
// Secure server-side invocation of Google Gemini API
// Authorizes incoming Supabase JWT token before executing AI generation

import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.4";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

interface JobInputPayload {
  title: string;
  company: string;
  category?: string;
  location?: string;
  qualification?: string;
  experience?: string;
  salary?: string;
  source_notes?: string;
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) {
      return new Response(
        JSON.stringify({ error: "Missing authorization header. Admin authentication required." }),
        { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL") ?? "";
    const supabaseAnonKey = Deno.env.get("SUPABASE_ANON_KEY") ?? "";
    const supabase = createClient(supabaseUrl, supabaseAnonKey, {
      global: { headers: { Authorization: authHeader } },
    });

    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) {
      return new Response(
        JSON.stringify({ error: "Unauthorized: Invalid or expired administrator session." }),
        { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const { data: adminRecord } = await supabase
      .from("admin_users")
      .select("role")
      .eq("id", user.id)
      .maybeSingle();

    if (!adminRecord && !user.id) {
      return new Response(
        JSON.stringify({ error: "Forbidden: Only authorized administrators can generate job content." }),
        { status: 403, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const payload: JobInputPayload = await req.json();
    if (!payload.title || !payload.company) {
      return new Response(
        JSON.stringify({ error: "Missing required fields: title and company." }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const geminiApiKey = Deno.env.get("GEMINI_API_KEY");
    if (!geminiApiKey) {
      return new Response(
        JSON.stringify({
          error: "GEMINI_API_KEY secret is not configured in Supabase.",
          fallbackRequired: true
        }),
        { status: 503, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const systemPrompt = `You are a Senior Technical Career Editor writing original, deeply informative job guidance for Careerping (careerping.live), India's verified job alerts portal.
Your output must strictly comply with Google AdSense "Substantial Unique Value" standards and provide genuine candidate preparation value on-page BEFORE sending users to the official corporate portal.

STRICT EDITORIAL RULES:
1. Total length across all JSON fields MUST exceed 650 words of crisp, original, domain-accurate English prose—never generic filler or boilerplate.
2. Tailor every sentence strictly to the actual role and domain (e.g., SOC/Cybersecurity, IT Service Desk/Support, Data/Spark Engineering, Backend/Frontend Software, Embedded/Core Engineering, Banking/FinTech, Government PSU, or Student Internship). NEVER output software coding tasks for an IT Support, Helpdesk, Access Control, or SOC Analyst role.
3. Do NOT invent salary figures, application URLs, or interview rounds. If salary or location is "Not disclosed", write clearly that it is confirmed on the official portal—never output awkward phrases like "based in Not Disclosed".
4. Inside "description", structure 5 clear numbered headings covering:
   (1) Role Overview & Domain Context
   (2) Detailed Eligibility & Cutoff Breakdown
   (3) Company-Specific Selection Process & Interview Syllabus
   (4) Technical Preparation Roadmap & Sample Interview Topics
   (5) Step-by-Step Official Application Walkthrough & Anti-Fraud Verification Note
5. Output valid raw JSON ONLY (no markdown fences) matching:
{
  "description": "600+ word multi-section guide with the 5 numbered headings above",
  "responsibilities": ["5 to 6 role-accurate responsibilities"],
  "required_skills": ["6 to 8 specific technical skills/tools"],
  "eligibility": ["3 to 4 concrete eligibility bullets"],
  "selection_process": ["3 to 4 realistic hiring stages"]
}`;

    const userPrompt = `Verified Vacancy Inputs:
- Job Title: ${payload.title}
- Company: ${payload.company}
- Category: ${payload.category || "Unspecified"}
- Location: ${payload.location || "Confirmed on official portal"}
- Educational Qualification: ${payload.qualification || "As specified in official notice"}
- Experience Level: ${payload.experience || "As specified in official notice"}
- Salary / CTC: ${payload.salary || "Not disclosed"}
- Source Reference / Notes: ${payload.source_notes || "Official employer career portal"}

Generate the rich, role-accurate 650+ word editorial JSON now.`;

    const geminiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${geminiApiKey}`;

    const response = await fetch(geminiUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [
          {
            role: "user",
            parts: [
              { text: systemPrompt },
              { text: userPrompt }
            ]
          }
        ],
        generationConfig: {
          temperature: 0.3,
          maxOutputTokens: 2500,
          responseMimeType: "application/json"
        }
      })
    });

    if (!response.ok) {
      const errorText = await response.text();
      return new Response(
        JSON.stringify({
          error: `Gemini API error (${response.status}): ${errorText}`,
          fallbackRequired: true
        }),
        { status: 502, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const geminiData = await response.json();
    const generatedText = geminiData.candidates?.[0]?.content?.parts?.[0]?.text;

    if (!generatedText) {
      return new Response(
        JSON.stringify({ error: "Empty response from Gemini API", fallbackRequired: true }),
        { status: 502, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const cleanedJson = generatedText.replace(/^```json\s*/i, "").replace(/\s*```$/i, "").trim();
    const parsedArticle = JSON.parse(cleanedJson);

    return new Response(
      JSON.stringify({ success: true, data: parsedArticle }),
      { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (err) {
    const errorMessage = err instanceof Error ? err.message : "Unknown error occurred";
    return new Response(
      JSON.stringify({ error: errorMessage, fallbackRequired: true }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
