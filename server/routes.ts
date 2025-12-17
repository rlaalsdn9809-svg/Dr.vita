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
        return res.status(400).json({ error: "No image provided" });
      }

      const response = await openai.chat.completions.create({
        model: "gpt-4o",
        max_completion_tokens: 2000,
        messages: [
          {
            role: "system",
            content: `You are an expert at reading and extracting nutritional information from supplement labels (Supplement Facts or Nutrition Facts panels). 

Extract the following information from the label image:
1. Product name (if visible)
2. Serving size
3. Servings per container (if visible)
4. All vitamins and minerals with their amounts and units

For vitamins, standardize names as follows:
- Vitamin A, Vitamin C, Vitamin D, Vitamin E, Vitamin K
- Vitamin B1 (Thiamin), Vitamin B2 (Riboflavin), Vitamin B3 (Niacin), Vitamin B5 (Pantothenic Acid), Vitamin B6, Vitamin B7 (Biotin), Vitamin B9 (Folate/Folic Acid), Vitamin B12

For minerals: Calcium, Iron, Magnesium, Zinc, Selenium, Copper, Manganese, Chromium, Molybdenum, Iodine, Potassium, Phosphorus

Convert all units to standard forms:
- mcg, μg → mcg
- mg → mg  
- IU → convert to mcg or mg based on the vitamin (Vitamin D: 1 IU = 0.025 mcg, Vitamin E: 1 IU = 0.67 mg, Vitamin A: 1 IU = 0.3 mcg)

Return your response as a JSON object with this structure:
{
  "productName": "string or empty if not visible",
  "servingSize": "string",
  "servingsPerContainer": "string or empty",
  "nutrients": [
    { "name": "Vitamin D", "amount": 25, "unit": "mcg" },
    { "name": "Calcium", "amount": 200, "unit": "mg" }
  ]
}

Only include vitamins and minerals. Do not include other ingredients like herbs, amino acids, or proprietary blends.`,
          },
          {
            role: "user",
            content: [
              {
                type: "text",
                text: "Please analyze this supplement label and extract all nutritional information.",
              },
              {
                type: "image_url",
                image_url: {
                  url: `data:image/jpeg;base64,${image}`,
                },
              },
            ],
          },
        ],
        response_format: { type: "json_object" },
      });

      const content = response.choices[0]?.message?.content;
      if (!content) {
        return res.status(500).json({ error: "Failed to analyze label" });
      }

      const result: AnalysisResult = JSON.parse(content);

      if (!result.nutrients || result.nutrients.length === 0) {
        return res.status(400).json({ 
          error: "Could not extract nutrients from the image. Please ensure the Supplement Facts label is clearly visible." 
        });
      }

      res.json(result);
    } catch (error: any) {
      console.error("Analysis error:", error);
      res.status(500).json({ 
        error: error.message || "Failed to analyze the label. Please try again." 
      });
    }
  });

  const httpServer = createServer(app);

  return httpServer;
}
