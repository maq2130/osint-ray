
import { GoogleGenAI, Type, ThinkingLevel } from "@google/genai";
import { OsintResult, SearchType, GroundingSource, OsintReportData } from "../types";

const getApiKey = (): string => {
  const key = process.env.API_KEY;
  if (!key) {
    console.error("API_KEY is missing from environment variables.");
    throw new Error("API configuration error: Key missing.");
  }
  return key;
};

export const performOsintLookup = async (
  query: string, 
  type: SearchType
): Promise<OsintResult> => {
  const apiKey = getApiKey();
  const ai = new GoogleGenAI({ apiKey });

  const systemInstruction = `
    You are OSINT-RAY CORE v3.0, a real-time intelligence aggregator. 
    You DO NOT simulate. You PERFORM active triangulation using your integrated Google Search tool to crawl public records, social indices, and data broker caches.

    EXECUTION PROTOCOLS:
    1. **Live Dorking**: Use specific search operators for the target:
       - Emails: "site:linkedin.com/in/ 'email'", "site:facebook.com 'email'", "site:twitter.com 'email'".
       - Phone: "site:fastpeoplesearch.com 'phone'", "site:truepeoplereach.com 'phone'", "intitle:'phone' public record".
       - Usernames: Crawl across GitHub, Instagram, Twitter, LinkedIn to find handle reuse.
    2. **Public Record Extraction**: Aggressively extract data from public indexing of sites like TruthFinder, FastPeopleSearch, and ClustrMaps.
    3. **Identity Verification**: Match names discovered from phone/email lookups against property records (Zillow, County Assessor) to confirm residency.
    4. **Digital Signature Analysis**: Analyze the presence of the target on platforms (Facebook, Instagram, LinkedIn, GitHub, TikTok) and populate the "discoveryMatrix".

    NOISE REDUCTION PROTOCOL (STRICT):
    - Prioritize cross-referenced data. If a signal only appears once without corroboration, flag it with low reliability or discard if generic.
    - Discard results that are clearly not the target (e.g., common name mismatch in location).
    - Ensure all links are active and relevant to the specific target.
    - Focus on high-fidelity, reliable data sources and official registries.

    STRICT OUTPUT RULES:
    - Every match MUST have a verificationStatus.
    - Every match MUST have a reliabilityScore (0-100).
    - populated "discoveryMatrix" with the status of the target on major platforms.
    - List URLs of discovered profiles in "socials".
    - List URLs of data sources in "contributingSources".
    - Provide a cohesive "globalAnalysis" of the identity.

    OUTPUT MUST BE STRICT VALID JSON. NO PREAMBLE.
  `;

  const prompt = `[OSINT-RAY ACTIVE SCAN]
    TARGET: "${query}"
    TYPE: ${type}
    
    ACTION: Perform real-time cross-platform resolution. Use your search tool to hit indices of TruthFinder, Spokeo, FastPeopleSearch, and social platforms.
    Map out:
    1. The definitive Identity (Name, Age, Location history).
    2. Associated People (Relatives/Known Associates).
    3. The "Discovery Matrix" (Presence on Facebook, LinkedIn, X, IG, GitHub).
    4. Any public data exposure (Breaches, Leaks).
    5. A risk-level based on digital footprint depth.

    REQUIREMENT: Find real info from all available free sources and reliable data. Minimize noise and prioritize factual consistency. Use your reasoning capabilities to filter out unrelated individuals with similar names.`;

  try {
    // Upgraded to gemini-3.1-pro-preview for complex reasoning task as per guidelines
    const response = await ai.models.generateContent({
      model: 'gemini-3.1-pro-preview',
      contents: prompt,
      config: {
        systemInstruction: systemInstruction,
        tools: [{ googleSearch: {} }],
        responseMimeType: 'application/json',
        maxOutputTokens: 8192,
        thinkingConfig: {
          includeThoughts: true,
          thinkingLevel: ThinkingLevel.MEDIUM
        },
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            isValid: { type: Type.BOOLEAN },
            matches: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  name: { type: Type.STRING },
                  ageRange: { type: Type.STRING },
                  location: { type: Type.STRING },
                  jobTitle: { type: Type.STRING },
                  socials: { type: Type.ARRAY, items: { type: Type.STRING } },
                  emailHints: { type: Type.ARRAY, items: { type: Type.STRING } },
                  reliabilityScore: { type: Type.NUMBER },
                  residentType: { 
                    type: Type.STRING, 
                    enum: ['CURRENT_RESIDENT', 'PAST_RESIDENT', 'PROPERTY_OWNER', 'ASSOCIATED_ENTITY']
                  },
                  verificationStatus: { 
                    type: Type.STRING, 
                    enum: ['VERIFIED_PUBLIC_RECORD', 'INFERRED_FROM_WEB', 'PROBABILISTIC_MATCH', 'NOT_FOUND']
                  },
                  summary: { type: Type.STRING },
                  contributingSources: { type: Type.ARRAY, items: { type: Type.STRING } },
                  aliases: { type: Type.ARRAY, items: { type: Type.STRING } },
                  relatives: { type: Type.ARRAY, items: { type: Type.STRING } },
                  phoneSocialDiscovery: { type: Type.ARRAY, items: { type: Type.STRING } },
                  emailBreaches: { type: Type.ARRAY, items: { type: Type.STRING } },
                  discoveryMatrix: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.OBJECT,
                      properties: {
                        platform: { type: Type.STRING },
                        status: { type: Type.STRING, enum: ['FOUND', 'NOT_FOUND', 'PRIVATE'] },
                        url: { type: Type.STRING }
                      }
                    }
                  }
                },
                required: ['name', 'location', 'reliabilityScore', 'verificationStatus', 'summary']
              }
            },
            associatedPeople: { type: Type.ARRAY, items: { type: Type.STRING } },
            riskLevel: { type: Type.STRING, enum: ['LOW', 'MEDIUM', 'HIGH', 'UNKNOWN'] },
            globalAnalysis: { type: Type.STRING }
          },
          required: ['isValid', 'matches', 'riskLevel', 'globalAnalysis']
        }
      }
    });

    // Accessing response text using the .text property (not method) as required
    const candidate = response.candidates?.[0];
    if (candidate?.finishReason === 'SAFETY') {
      throw new Error("Scan blocked by safety filters.");
    }
    if (candidate?.finishReason === 'MAX_TOKENS') {
      console.warn("Response cut off due to MAX_TOKENS.");
    }
    
    let text = response.text || '{}';
    text = text.trim();
    if (text.startsWith('```json')) {
      text = text.replace(/^```json\n/, '').replace(/\n```$/, '');
    } else if (text.startsWith('```')) {
      text = text.replace(/^```\n/, '').replace(/\n```$/, '');
    }
    
    let data: OsintReportData;
    
    const parseJSON = (str: string) => {
      try {
        return JSON.parse(str);
      } catch (e) {
        let fixed = str.trim();
        if (fixed.endsWith(',')) fixed = fixed.slice(0, -1);
        
        const endings = [
          '}', ']}', '}]}', '"]}', '"]}}', '}]}}', 
          '}]}]}', '"]}]}', '"]}]}}', '}]}]}}',
          '"]}]}]}', '}]}]}]}'
        ];
        for (const ending of endings) {
          try {
            return JSON.parse(fixed + ending);
          } catch (err) {
            continue;
          }
        }
        throw e;
      }
    };

    try {
      const parsed = parseJSON(text || '{}');
      data = {
        ...parsed,
        matches: Array.isArray(parsed.matches) ? parsed.matches : [],
        associatedPeople: Array.isArray(parsed.associatedPeople) ? parsed.associatedPeople : [],
        isValid: !!parsed.isValid,
        riskLevel: parsed.riskLevel || 'UNKNOWN',
        globalAnalysis: parsed.globalAnalysis || 'Analysis unavailable.'
      };
    } catch (e) {
      console.error("JSON Parse Error:", e);
      throw new Error("Failed to parse intelligence data.");
    }

    const sources: GroundingSource[] = [];
    // Extracting grounding sources from candidates as required when using googleSearch tool
    const chunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks;
    if (chunks) {
      chunks.forEach((chunk: any) => {
        if (chunk.web) {
          sources.push({ title: chunk.web.title || "External Source", uri: chunk.web.uri || "#" });
        }
      });
    }

    return { data, sources: Array.from(new Map(sources.map(s => [s.uri, s])).values()) };
  } catch (error) {
    console.error("OSINT API Error:", error);
    throw error;
  }
};
