import type { Express } from "express";
import { createServer, type Server } from "node:http";
import OpenAI from "openai";

const openai = new OpenAI({
  apiKey: process.env.AI_INTEGRATIONS_OPENAI_API_KEY,
  baseURL: process.env.AI_INTEGRATIONS_OPENAI_BASE_URL,
});

interface ExtractedNutrient {
  name: string;
  amount: number;
  unit: string;
}

interface AnalysisResult {
  productName: string;
  servingSize: string;
  servingsPerContainer: string;
  nutrients: ExtractedNutrient[];
}

export async function registerRoutes(app: Express): Promise<Server> {
  app.post("/api/analyze", async (req, res) => {
    try {
      const { image } = req.body;

      if (!image) {
        console.log("No image provided in request");
        return res.status(400).json({ error: "이미지가 제공되지 않았습니다" });
      }

      console.log("Starting OCR analysis, image size:", image.length, "bytes");

      const response = await openai.chat.completions.create({
        model: "gpt-4o",
        max_completion_tokens: 4000,
        messages: [
          {
            role: "system",
            content: `You are an expert OCR system specialized in reading Supplement Facts and Nutrition Facts labels from vitamin and supplement products.

Your task is to carefully extract ALL nutritional information from the label image.

EXTRACTION RULES:
1. Read the image very carefully - look at every row in the table
2. Extract the serving size (e.g., "Two Capsules", "1 Tablet", "2정")
3. Extract servings per container if visible
4. Extract EVERY vitamin and mineral listed with their exact amounts

NUTRIENT NAME STANDARDIZATION:
Map these common label names to standard names:
- "Vitamin A (as Beta Carotene)" or any Vitamin A variant → "Vitamin A"
- "Vitamin C (as Ascorbic Acid)" → "Vitamin C"
- "Vitamin D" or "Vitamin D3" or "Vitamin D (as Vitamin D3)" → "Vitamin D"
- "Vitamin E (as d-Alpha Tocopherol)" → "Vitamin E"
- "Vitamin K" or "Vitamin K1" or "Vitamin K2" → "Vitamin K"
- "Thiamin" or "Thiamine" or "Vitamin B1" → "Vitamin B1"
- "Riboflavin" or "Vitamin B2" → "Vitamin B2"
- "Niacin" or "Niacinamide" or "Vitamin B3" → "Vitamin B3"
- "Vitamin B6" or "Pyridoxine" → "Vitamin B6"
- "Folate" or "Folic Acid" or "5-MTHF" → "Vitamin B9"
- "Vitamin B12" or "Methylcobalamin" or "Cyanocobalamin" → "Vitamin B12"
- "Biotin" → "Biotin"
- "Pantothenic Acid" or "Calcium Pantothenate" → "Vitamin B5"
- "Calcium" (any form) → "Calcium"
- "Iron" (any form) → "Iron"
- "Iodine" (any form) → "Iodine"
- "Magnesium" (any form) → "Magnesium"
- "Zinc" (any form) → "Zinc"
- "Selenium" (any form) → "Selenium"
- "Copper" (any form) → "Copper"
- "Manganese" (any form) → "Manganese"
- "Chromium" (any form) → "Chromium"
- "Molybdenum" (any form) → "Molybdenum"
- "Boron" (any form) → "Boron"
- "Lutein" (any form) → "Lutein"

UNIT HANDLING:
- Keep units as shown: mg, mcg, μg (convert μg to mcg)
- For IU: Keep as IU, do not convert
- For "mcg DFE" → use "mcg" 
- Extract the numeric amount only (e.g., "667 mcg DFE" → amount: 667, unit: "mcg")

OUTPUT FORMAT (JSON):
{
  "productName": "Product name if visible, or empty string",
  "servingSize": "e.g., Two Capsules",
  "servingsPerContainer": "e.g., 30",
  "nutrients": [
    {"name": "Vitamin A", "amount": 1.05, "unit": "mg"},
    {"name": "Vitamin C", "amount": 250, "unit": "mg"},
    {"name": "Vitamin D", "amount": 50, "unit": "mcg"},
    ...
  ]
}

IMPORTANT:
- Include ALL vitamins and minerals found on the label
- Do NOT skip any nutrients
- Read numbers carefully (1.05 mg vs 105 mg)
- If you see "%DV" column, ignore it - we only need the amount and unit
- Extract the amount from the "Amount Per Serving" column`,
          },
          {
            role: "user",
            content: [
              {
                type: "text",
                text: "Please carefully analyze this supplement label image and extract all nutritional information. Read every line of the Supplement Facts table.",
              },
              {
                type: "image_url",
                image_url: {
                  url: `data:image/jpeg;base64,${image}`,
                  detail: "high",
                },
              },
            ],
          },
        ],
        response_format: { type: "json_object" },
      });

      const content = response.choices[0]?.message?.content;
      console.log("OpenAI response received:", content ? "success" : "empty");
      
      if (!content) {
        console.log("Empty response from OpenAI");
        return res.status(500).json({ error: "라벨 분석에 실패했습니다" });
      }

      let result: AnalysisResult;
      try {
        result = JSON.parse(content);
        console.log("Parsed result:", JSON.stringify(result, null, 2));
      } catch (parseError) {
        console.error("JSON parse error:", parseError);
        console.log("Raw content:", content);
        return res.status(500).json({ error: "응답 파싱에 실패했습니다" });
      }

      if (!result.nutrients || result.nutrients.length === 0) {
        console.log("No nutrients extracted from label");
        return res.status(400).json({ 
          error: "영양소를 추출할 수 없습니다. 영양성분표가 잘 보이는지 확인해주세요." 
        });
      }

      console.log(`Successfully extracted ${result.nutrients.length} nutrients`);
      res.json(result);
    } catch (error: any) {
      console.error("Analysis error:", error);
      console.error("Error details:", error.message, error.stack);
      res.status(500).json({ 
        error: error.message || "라벨 분석에 실패했습니다. 다시 시도해주세요." 
      });
    }
  });

  const httpServer = createServer(app);

  return httpServer;
}
