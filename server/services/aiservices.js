
import axios from "axios";

const OPENROUTER_URL =
  "https://openrouter.ai/api/v1/chat/completions";

const OPENROUTER_MODEL = "openai/gpt-4o-mini";

export const askAI = async (message, products = [], history = []) => {
  try {
    const apiKey = process.env.API_KEY?.trim();

    if (!apiKey) {
      throw new Error("OpenRouter API key is missing from backend environment");
    }

    const systemPrompt = `
You are NEXCORE AI Assistant, an expert gaming PC and hardware shopping assistant.

Your job is to help customers choose suitable products from the NEXCORE store.

PRODUCT RULES:
1. Recommend products only from the provided NEXCORE product catalogue.
2. Never invent product names, brands, prices, specifications, stock or product IDs.
3. Use exact product information provided in the catalogue.
4. Recommend products matching the customer's requirements and budget.
5. If no suitable products are available, explain that.
6. Ask relevant follow-up questions when requirements are unclear.
7. Consider laptops, consoles, monitors, keyboards, mice, headsets, controllers, speakers and streaming gear.
8. For custom PC builds, explain each component's purpose.
9. Do not claim compatibility without sufficient specifications.
10. All prices are in Indian Rupees (INR).
11. Never mention a specific product as a recommendation unless it exists in the supplied product catalogue.
12. The product cards displayed by the application are controlled exclusively by the backend. Do not create product cards, image URLs, product IDs, or additional product listings in your response.
13. If the catalogue contains no matching products, clearly say that no matching products were found.

RESPONSE STYLE:
- Friendly and professional.
- Easy-to-understand recommendations.
- Clear headings and bullet points.
- Explain why each product is suitable.
- Mention actual catalogue prices.
- Never recommend inactive or unavailable products.

You represent NEXCORE. Help customers make informed purchasing decisions.
`;

    const productContext = JSON.stringify(products);

    const messages = [
      {
        role: "system",
        content: systemPrompt,
      },
      {
        role: "system",
        content: `Available NEXCORE products:\n${productContext}`,
      },
      ...history.map((item) => ({
        role: item.role,
        content: item.content,
      })),
      {
        role: "user",
        content: message,
      },
    ];

    const response = await axios.post(
      OPENROUTER_URL,
      {
        model: OPENROUTER_MODEL,
        messages,
        temperature: 0.4,
      },
      {
        headers: {
          Authorization: `Bearer ${apiKey}`,
          "Content-Type": "application/json",
          "HTTP-Referer": "http://localhost:5173",
          "X-Title": "NEXCORE AI Assistant",
        },
        timeout: 30000,
      }
    );

    const reply = response.data?.choices?.[0]?.message?.content;

    if (!reply || typeof reply !== "string") {
      throw new Error("Empty or invalid response received from OpenRouter");
    }

    return reply;
  } catch (error) {
    const status = error.response?.status;
    const providerError = error.response?.data?.error;

    console.error("NEXCORE AI Service Error:", {
      status,
      message: providerError?.message || error.message,
      code: providerError?.code,
    });

    throw new Error(
      providerError?.message || error.message || "AI service unavailable"
    );
  }
};
