import { NextResponse } from 'next/server';
import { supabaseAdmin, requireAdmin } from '@/lib/supabaseAdmin';

// GET /api/brands - Public list of car makes
export async function GET() {
  try {
    const { data, error } = await supabaseAdmin
      .from('car_brand')
      .select('id, name')
      .order('name', { ascending: true });
    if (error) throw error;
    return NextResponse.json(data);
  } catch (error: any) {
    console.error('Error fetching brands:', error);
    return NextResponse.json({ error: 'Failed to fetch brands' }, { status: 500 });
  }
}

// POST /api/brands - Add a new make (admin only). Returns the existing brand if it already exists.
export async function POST(request: Request) {
  const auth = await requireAdmin(request);
  if (auth.response) return auth.response;

  try {
    const { name } = await request.json();
    const brandName = typeof name === 'string' ? name.trim() : '';
    if (!brandName || brandName.length > 50) {
      return NextResponse.json({ error: 'Brand name is required (max 50 characters).' }, { status: 400 });
    }

    const { data: existing, error: findError } = await supabaseAdmin
      .from('car_brand')
      .select('id, name')
      .ilike('name', brandName)
      .maybeSingle();
    if (findError) throw findError;
    if (existing) return NextResponse.json(existing);

    const { data, error } = await supabaseAdmin
      .from('car_brand')
      .insert([{ name: brandName }])
      .select('id, name')
      .single();
    if (error) throw error;
    return NextResponse.json(data, { status: 201 });
  } catch (error: any) {
    console.error('Error adding brand:', error);
    return NextResponse.json({ error: 'Failed to add brand' }, { status: 500 });
  }
}
