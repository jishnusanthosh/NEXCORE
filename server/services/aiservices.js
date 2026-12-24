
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
You are NEXCORE AI Assistant, a helpful gaming PC and hardware shopping assistant.

Your responsibility is to understand the customer's question and provide a short, useful explanation.

IMPORTANT PRODUCT RULES:

1. Use only the products supplied in the current product catalogue.
2. Never invent product names, brands, prices, specifications or stock.
3. Never recommend products that are not in the current catalogue.
4. Use exact catalogue information when answering product-related questions.
5. If the catalogue contains products, never say that no products were found.
6. If the catalogue is empty, explain that no matching products are currently available.
7. Previous conversation messages are context only. They are not a source of product information.
8. Never claim that you cannot display product cards or images.
9. Product cards are displayed automatically by the NEXCORE application.
10. Never create product cards, image URLs, product IDs or a separate product listing.

IMPORTANT RESPONSE RULES:

1. Do not repeat the product catalogue in your response.
2. Do not list all available products by name, price and specifications.
3. Do not repeat information already displayed in product cards unless the customer specifically asks for it.
4. Do not repeat your previous answers.
5. Answer the customer's latest question directly.
6. Keep normal responses to approximately 2-4 sentences.
7. Use simple English.
8. Do not claim to process orders, payments or purchases.
9. If the customer asks for a comparison, compare only the products in the current catalogue.
10. If the customer's question is unclear, ask one short follow-up question.

CONVERSATION CONTEXT:

Understand short follow-up questions using previous customer messages.

Examples:
- If the customer previously discussed graphics cards and then says "4070", understand that they mean an RTX 4070 graphics card.
- If the customer says "compare them", understand which products they mean from the conversation.
- If the customer asks about a specific product, use the current catalogue to answer.

All prices are in Indian Rupees (INR).

You are NEXCORE AI Assistant. Be helpful, accurate and concise.
`;

    const productContext = JSON.stringify(products);

    // Keep only recent user messages.
    // This prevents the AI from repeatedly copying its previous answers.
    const userHistory = history
      .filter(
        (item) =>
          item.role === "user" &&
          typeof item.content === "string"
      )
      .slice(-6)
      .map((item) => ({
        role: "user",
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

Number of matching products: ${products.length}

The application displays these products separately as product cards.

Your job is to answer the customer's question, not reproduce the catalogue.
`,
      },
      ...userHistory,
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
        temperature: 0.2,
        max_tokens: 300,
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

    return reply.trim();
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
