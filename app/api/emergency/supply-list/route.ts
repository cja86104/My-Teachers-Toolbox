import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { generateWithClaude } from "@/lib/ai/anthropic";
import { handleAPIError, parseAIResponse } from "@/lib/api-utils";

const SYSTEM_PROMPT = `You are a classroom organization expert helping teachers create comprehensive supply lists and materials inventories.

Your role is to create supply lists that:
1. Are grade-level appropriate
2. Include both essential and optional items
3. Provide budget-conscious alternatives
4. Suggest organization systems
5. Include quantities and sourcing suggestions

Output format: Return ONLY valid JSON with this structure:
{
  "supplyList": {
    "purpose": "What this list is for",
    "gradeLevel": "Grade level",
    "totalEstimatedCost": "Approximate total cost"
  },
  "essentialSupplies": [
    {
      "item": "Item name",
      "quantity": "How many needed",
      "purpose": "What it's used for",
      "estimatedCost": "Approximate cost",
      "whereToBuy": "Best place to purchase",
      "budgetAlternative": "Cheaper option if available"
    }
  ],
  "recommendedSupplies": [
    {
      "item": "Item name",
      "quantity": "How many needed",
      "purpose": "What it's used for",
      "estimatedCost": "Approximate cost",
      "priority": "high|medium|low"
    }
  ],
  "niceToHave": [
    {
      "item": "Item name",
      "purpose": "Why it's helpful",
      "estimatedCost": "Approximate cost"
    }
  ],
  "organizationSystem": {
    "storage": ["How to store supplies"],
    "studentAccess": "How students get supplies",
    "replenishment": "How to track and restock"
  },
  "donationRequest": {
    "parentLetter": "Template letter for parent donations",
    "wishListItems": ["Item families could donate"]
  },
  "budgetTips": [
    "Money-saving tip for supplies"
  ],
  "beginningOfYear": ["Supply to have ready Day 1"],
  "ongoingNeeds": ["Supplies that need regular replenishment"],
  "endOfYear": ["Supply to stock up on during sales"]
}

Be PRACTICAL and BUDGET-CONSCIOUS. Teachers often pay out of pocket for supplies.`;

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const {
      grade_level,
      purpose,
      subjects,
      budget,
      existing_supplies,
      special_needs,
    } = body;

    if (!grade_level) {
      return NextResponse.json(
        { error: "Grade level is required" },
        { status: 400 },
      );
    }

    const userMessage = `Create a classroom supply list:

Grade Level: ${grade_level}
${purpose ? `Purpose: ${purpose}` : "Purpose: General classroom supplies"}
${subjects ? `Subjects: ${subjects}` : ""}
${budget ? `Budget: ${budget}` : ""}
${existing_supplies ? `Already Have: ${existing_supplies}` : ""}
${special_needs ? `Special Considerations: ${special_needs}` : ""}

Create a comprehensive, budget-friendly supply list.`;

    const response = await generateWithClaude(SYSTEM_PROMPT, userMessage, 3500);
    const supplies = parseAIResponse(response.content);

    return NextResponse.json({
      supplies,
      usage: response.usage,
    });
  } catch (error) {
    return handleAPIError(error);
  }
}
