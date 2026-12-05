import { NextResponse } from 'next/server';
import { generateAdCopy } from '@/ai/flows/generate-ad-copy';
import { requireAdmin } from '@/lib/supabaseAdmin';

// POST /api/facebook-generate-post - AI post text for a car (admin only)
export async function POST(request: Request) {
  const auth = await requireAdmin(request);
  if (auth.response) return auth.response;

  try {
    const { car } = await request.json();
    if (!car) {
      return NextResponse.json({ error: 'Missing car data.' }, { status: 400 });
    }
    // Use the AI flow to generate ad copy
    const adCopy = await generateAdCopy(car);
    return NextResponse.json({ postText: adCopy.adCopy });
  } catch (error) {
    console.error('Error generating Facebook post text:', error);
    return NextResponse.json({ error: 'Failed to generate post text.' }, { status: 500 });
  }
} 