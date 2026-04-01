import { NextRequest, NextResponse } from 'next/server';
import Anthropic from '@anthropic-ai/sdk';
import { randomUUID } from 'crypto';
import type { OrderLine } from '@/types/order';

const client = new Anthropic(); // Reads ANTHROPIC_API_KEY from process.env automatically

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const file = formData.get('file') as File | null;

    if (!file || file.type !== 'application/pdf') {
      return NextResponse.json(
        { error: 'En PDF-fil krävs.' },
        { status: 400 }
      );
    }

    const arrayBuffer = await file.arrayBuffer();
    const base64Data = Buffer.from(arrayBuffer).toString('base64');

    const response = await client.messages.create({
      model: 'claude-sonnet-4-6',
      max_tokens: 2048,
      messages: [
        {
          role: 'user',
          content: [
            {
              type: 'document',
              source: {
                type: 'base64',
                media_type: 'application/pdf',
                data: base64Data,
              },
            },
            {
              type: 'text',
              text: `Extrahera alla orderrader från detta inköpsorderdokument och returnera ENBART ett JSON-objekt med exakt denna struktur — ingen markdown, inga backticks, ingen förklaring utanför JSON:

{
  "customer": "kundnamn som sträng",
  "order_id": "ordernummer eller null",
  "order_date": "datum som sträng eller null",
  "lines": [
    {
      "quantity": nummer,
      "product_name": "produktnamn",
      "dimensions": "mått i format BREDDxHÖJD t.ex. 840x1900, eller tom sträng",
      "fabric": "tyg/material-namn inklusive färg",
      "article_number": "artikelnummer eller strängen ARTICLE_MISSING om det saknas"
    }
  ]
}

Regler:
- Använd exakt strängen "ARTICLE_MISSING" om artikelnummer saknas för en rad.
- Extrahera mått i millimeter om möjligt. Format: BREDDxHÖJD utan mellanslag.
- Inkludera ALLA rader i dokumentet, även om vissa fält saknas.
- Svara ENBART med JSON-objektet, inget annat.`,
            },
          ],
        },
      ],
    });

    const rawText = response.content
      .filter((b) => b.type === 'text')
      .map((b) => (b as { type: 'text'; text: string }).text)
      .join('');

    // Strip any markdown backticks if the model sends them
    const cleaned = rawText.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();

    const parsed = JSON.parse(cleaned);

    // Add unique ids and default values to each line
    const lines = (parsed.lines ?? []).map(
      (line: Omit<OrderLine, 'id' | 'status' | 'notes'>) => ({
        ...line,
        id: randomUUID(),
        status: 'OK' as const,
        notes: '',
      })
    );

    return NextResponse.json({ ...parsed, lines });
  } catch (err) {
    console.error('Extraktionsfel:', err);
    return NextResponse.json(
      { error: 'Kunde inte extrahera order. Kontrollera att filen är en läsbar PDF.' },
      { status: 422 }
    );
  }
}
