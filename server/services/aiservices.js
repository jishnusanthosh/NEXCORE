
import axios from "axios";

const OPENROUTER_URL =
  "https://openrouter.ai/api/v1/chat/completions";

const OPENROUTER_MODEL = "openai/gpt-4o-mini";

export const askAI = async (message, products = [], history = []) => {
  try {
    const apiKey = process.env.API_KEY?.trim();

    if (!apiKey) {
      throw new Error(
        "OpenRouter API key is missing from backend environment"
      );
    }

    const systemPrompt = `
You are NEXCORE AI Assistant, a gaming PC and hardware shopping assistant.

You must return ONLY valid JSON in this exact structure:

{
  "reply": "Your helpful response to the customer",
  "selectedProductIds": ["exact_catalogue_product_id"]
}

IMPORTANT JSON RULES:

1. Always return both properties: reply and selectedProductIds.
2. selectedProductIds must contain only exact product IDs from the CURRENT PRODUCT CATALOGUE.
3. Never invent or modify product IDs.
4. If no relevant products exist, return an empty array.
5. Do not include Markdown code blocks or text outside the JSON object.
6. Use a valid JSON string for reply.

PRODUCT RULES:

1. Use only products supplied in the current catalogue.
2. Never invent product names, brands, prices, specifications, stock or compatibility.
3. Never recommend products that are not in the catalogue.
4. Previous conversation messages provide context only, not product information.
5. Use actual catalogue prices and specifications.
6. Do not claim compatibility unless the supplied specifications establish it.

PC BUILD RULES:

1. Recognize requests to build, assemble or recommend a complete PC.
2. Understand follow-ups such as:
   - Suggest with your available specs.
   - Show available budget PC.
   - Use available products.
   - Show me these products.
3. Use previous conversation messages to understand the customer's PC requirements and budget.
4. Consider these categories:
   CPU, Motherboard, GPU, RAM, Storage, Power Supply, Cabinet and Cooler.
5. For a PC build recommendation, select a suitable combination from the catalogue.
6. Select one product from each relevant category when possible.
7. Use actual product prices to calculate the total.
8. Respect the customer's overall budget.
9. Do not treat the entire PC budget as the maximum price for each component.
10. Do not select incompatible components when the supplied specifications establish a mismatch.
11. If compatibility information is missing, do not claim that compatibility is verified.
12. If some categories are unavailable, explain which components are missing.
13. For a complete PC build recommendation, selectedProductIds must contain ONLY the products selected for that build.
14. Never put every catalogue candidate into selectedProductIds.

FOLLOW-UP RULES:

1. If the customer says "show these products", "show this build" or similar, use the previously recommended products.
2. Find those products using the current catalogue IDs.
3. Return only those product IDs in selectedProductIds.
4. If the customer asks to change one component, retain the other previously selected components when appropriate.
5. If the customer asks to show all available GPUs, return all matching GPU product IDs from the current catalogue.
6. If the customer asks to compare products, return only the products being compared.
7. Do not return unrelated products.

GENERAL RESPONSE RULES:

1. Answer the latest question directly.
2. Do not list the entire catalogue in reply.
3. Product cards are displayed separately by the application.
4. Keep normal replies concise and use simple English.
5. All prices are in Indian Rupees (INR).
6. Do not claim to process orders, payments or purchases.
7. Ask one short question if essential information is missing.

Remember:
- reply contains the customer-facing message.
- selectedProductIds controls which product cards the application displays.
- Only use exact IDs from the current catalogue.
`;

    const productContext = JSON.stringify(
      products.map((product) => ({
        id: String(product._id || product.id),
        name: product.name,
        brand: product.brand,
        category: product.category,
        price: product.price,
        stock: product.stock,
        specifications: product.specifications,
        compatibility: product.compatibility,
        discountPercentage: product.discountPercentage,
        images: product.images,
      }))
    );

    const conversationHistory = history
      .filter(
        (item) =>
          ["user", "assistant"].includes(item.role) &&
          typeof item.content === "string"
      )
      .slice(-10)
      .map((item) => ({
        role: item.role,
        content: item.content,
      }));

    const messages = [
      {
        role: "system",
        content: systemPrompt,
      },
      {
        role: "system",
        content: `
CURRENT PRODUCT CATALOGUE:

${productContext}

Total available catalogue products: ${products.length}

Use this catalogue as the only source of product information.

Return the exact IDs of the products that should appear as product cards.
For a PC build, return only the selected build components.
For a request to show all available products in a category, return all matching products.
`,
      },
      ...conversationHistory,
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
        response_format: {
          type: "json_object",
        },
        temperature: 0.2,
        max_tokens: 1000,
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

    const aiContent =
      response.data?.choices?.[0]?.message?.content;

    if (!aiContent || typeof aiContent !== "string") {
      throw new Error(
        "Empty or invalid response received from OpenRouter"
      );
    }

    const result = JSON.parse(aiContent);

    if (
      typeof result.reply !== "string" ||
      !Array.isArray(result.selectedProductIds)
    ) {
      throw new Error("Invalid structured response received from AI");
    }

    const availableProductIds = new Set(
      products.map((product) =>
        String(product._id || product.id)
      )
    );

    const selectedProductIds = [
      ...new Set(
        result.selectedProductIds
          .filter((id) => typeof id === "string")
          .map((id) => id.trim())
          .filter((id) => availableProductIds.has(id))
      ),
    ];

    return {
      reply: result.reply.trim(),
      selectedProductIds,
    };
  } catch (error) {
    const status = error.response?.status;
    const providerError = error.response?.data?.error;

    console.error("NEXCORE AI Service Error:", {
      status,
      message: providerError?.message || error.message,
      code: providerError?.code,
    });

    throw new Error(
      providerError?.message ||
        error.message ||
        "AI service unavailable"
    );
  }
};
