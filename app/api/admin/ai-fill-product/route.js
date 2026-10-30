import { NextResponse } from 'next/server';
export const dynamic = 'force-dynamic';
import { db } from '../../../../lib/db/index';
import { products } from '../../../../lib/db/schema';

export async function POST() {
  try {
    const apiKey = process.env.AI_API_KEY;
    if (!apiKey) {
      return NextResponse.json({ error: 'AI_API_KEY not configured' }, { status: 400 });
    }

    // 1. Fetch all existing product names to avoid duplicates
    const allProducts = await db.select({ name: products.name }).from(products);
    const existingNames = allProducts.map((p) => p.name.toLowerCase().trim());

    // 2. Build prompt — ask Gemini for a completely unique antique product
    const existingList = existingNames.length > 0
      ? `EXISTING PRODUCTS (do NOT generate any of these or similar ones):\n${existingNames.map((n, i) => `${i + 1}. ${n}`).join('\n')}`
      : 'No existing products yet.';

    const promptText = `
You are an expert antique appraiser and curator for "Golden ERA", a luxury Indian antique treasure marketplace.
Generate ONE completely unique and realistic antique product that is NOT in the existing catalog.
The product must be historically plausible, specific, and have rich authentic details.

${existingList}

Return ONLY a valid JSON object. No markdown, no backticks, no explanation. Exactly this structure:
{
  "name": "A specific, unique antique item name (e.g. 'Mughal Emperor Jade Hookah Base, 17th Century')",
  "description": "2-3 sentence compelling description of the item for a luxury marketplace buyer",
  "price": 85000,
  "discount": 0,
  "history": "2-3 sentences of authentic historical provenance and background of this specific item",
  "ownedBy": "Name of a plausible historical figure, noble family, or institution that once owned this (e.g. 'Rajput Maharaja of Udaipur')",
  "whenCreated": "Specific year or decade (e.g. '1742' or 'circa 1680')",
  "era": "Historical period name (e.g. 'Mughal Empire', 'British Colonial Period', 'Maratha Confederacy')",
  "category": "One of: Jewelry, Furniture, Paintings, Sculptures, Coins, Textiles, Weapons, Ceramics, Clocks, Manuscripts, Artifacts, Metalwork",
  "material": "Primary materials (e.g. 'Jade, Gold leaf, Silver filigree')",
  "dimensions": "Realistic dimensions (e.g. '28 cm height × 15 cm diameter')",
  "condition": "One of: Excellent, Very Good, Good, Fair",
  "authenticity": "Certificate type or verification (e.g. 'Certified by Archaeological Survey of India' or 'Expert verified with provenance documentation')"
}

Rules:
- Price must be between 8000 and 500000 (realistic INR value for antiques)
- discount must be 0 to 30 (or 0 for most items)
- The item must be COMPLETELY different from existing products listed above
- Make it specific (not generic) — include dynasty, region, or patron name in the product name
- All fields must be filled, no empty strings
`;

    // 3. Call Gemini API
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: promptText }] }],
          generationConfig: {
            temperature: 0.9,
            topK: 40,
            topP: 0.95,
          },
        }),
      }
    );

    const data = await response.json();

    if (!response.ok || !data.candidates?.[0]?.content?.parts?.[0]?.text) {
      console.error('Gemini AI Fill error:', data);
      return NextResponse.json(
        { error: data.error?.message || 'Failed to get AI response' },
        { status: 500 }
      );
    }

    // 4. Parse the JSON response
    let rawText = data.candidates[0].content.parts[0].text.trim();

    // Strip markdown fences if present
    rawText = rawText
      .replace(/^```json\s*/i, '')
      .replace(/^```\s*/, '')
      .replace(/\s*```$/, '')
      .trim();

    let productData;
    try {
      productData = JSON.parse(rawText);
    } catch (parseErr) {
      console.error('JSON parse error:', parseErr, '\nRaw text:', rawText);
      return NextResponse.json(
        { error: 'AI returned invalid JSON. Please try again.' },
        { status: 500 }
      );
    }

    // 5. Validate & sanitize output
    const sanitized = {
      name: String(productData.name || '').trim(),
      description: String(productData.description || '').trim(),
      price: Math.max(1000, Math.min(1000000, Number(productData.price) || 50000)),
      discount: Math.max(0, Math.min(100, Number(productData.discount) || 0)),
      history: String(productData.history || '').trim(),
      ownedBy: String(productData.ownedBy || '').trim(),
      whenCreated: String(productData.whenCreated || '').trim(),
      era: String(productData.era || '').trim(),
      category: String(productData.category || 'Artifacts').trim(),
      material: String(productData.material || '').trim(),
      dimensions: String(productData.dimensions || '').trim(),
      condition: ['Excellent', 'Very Good', 'Good', 'Fair'].includes(productData.condition)
        ? productData.condition
        : 'Good',
      authenticity: String(productData.authenticity || '').trim(),
      image: '/images/placeholder.jpg',
    };

    if (!sanitized.name || !sanitized.description) {
      return NextResponse.json(
        { error: 'AI generated incomplete product data. Please try again.' },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      product: sanitized,
      message: 'AI generated a unique antique product successfully',
    });
  } catch (error) {
    console.error('AI Fill Product error:', error);
    return NextResponse.json(
      { error: 'Failed to generate AI product', details: error.message },
      { status: 500 }
    );
  }
}
