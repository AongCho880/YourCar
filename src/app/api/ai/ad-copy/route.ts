import { NextResponse } from 'next/server';
import { generateAdCopy, type GenerateAdCopyInput } from '@/ai/flows/generate-ad-copy';
import { requireAdmin } from '@/lib/supabaseAdmin';

// POST /api/ai/ad-copy - Generate listing description with Gemini (admin only)
export async function POST(request: Request) {
  const auth = await requireAdmin(request);
  if (auth.response) return auth.response;

  try {
    const input = (await request.json()) as GenerateAdCopyInput;
    if (!input?.make || !input?.model) {
      return NextResponse.json({ error: 'Make and model are required.' }, { status: 400 });
    }
    const result = await generateAdCopy(input);
    return NextResponse.json(result);
  } catch (error) {
    console.error('Error generating ad copy:', error);
    return NextResponse.json({ error: 'Failed to generate ad copy.' }, { status: 500 });
  }
}
