import { NextResponse } from 'next/server';
import { supabaseAdmin, requireAdmin } from '@/lib/supabaseAdmin';
import type { Review } from '@/types';

// Columns safe to show on the public site (no email addresses)
const PUBLIC_COLUMNS = 'id, name, rating, comment, occupation, is_testimonial, submitted_at';

const toReview = (r: any) => ({
  ...r,
  isTestimonial: r.is_testimonial,
  submittedAt: r.submitted_at,
});

// POST /api/reviews - Anyone can submit a review
export async function POST(request: Request) {
  try {
    const body: Partial<Review> = await request.json();
    const rating = Number(body.rating);
    if (!body.name?.trim() || !body.comment?.trim() || !(rating >= 1 && rating <= 5)) {
      return NextResponse.json({ error: 'Name, comment and a rating from 1 to 5 are required.' }, { status: 400 });
    }

    // Only accept known fields; new reviews are never testimonials until an admin approves them
    const { error } = await supabaseAdmin.from('reviews').insert([{
      name: body.name.trim(),
      rating,
      comment: body.comment.trim(),
      email: body.email || null,
      occupation: body.occupation || null,
      is_testimonial: false,
      submitted_at: new Date().toISOString(),
    }]);
    if (error) throw error;

    return NextResponse.json({ message: 'Review submitted.' }, { status: 201 });
  } catch (error: any) {
    console.error('Error creating review:', error);
    return NextResponse.json({ error: 'Failed to create review' }, { status: 500 });
  }
}

// GET /api/reviews          - Public: approved testimonials only, without emails
// GET /api/reviews?all=true - Admin only: every review, including emails
export async function GET(request: Request) {
  try {
    const fetchAll = new URL(request.url).searchParams.get('all') === 'true';

    if (fetchAll) {
      const auth = await requireAdmin(request);
      if (auth.response) return auth.response;

      const { data, error } = await supabaseAdmin
        .from('reviews')
        .select('*')
        .order('submitted_at', { ascending: false });
      if (error) throw error;
      return NextResponse.json(data.map(toReview));
    }

    const { data, error } = await supabaseAdmin
      .from('reviews')
      .select(PUBLIC_COLUMNS)
      .eq('is_testimonial', true)
      .order('submitted_at', { ascending: false });
    if (error) throw error;
    return NextResponse.json(data.map(toReview));
  } catch (error: any) {
    console.error('Error fetching reviews:', error);
    return NextResponse.json({ error: 'Failed to fetch reviews' }, { status: 500 });
  }
}

// DELETE /api/reviews - Admin only
export async function DELETE(request: Request) {
  const auth = await requireAdmin(request);
  if (auth.response) return auth.response;

  try {
    const { id } = await request.json();
    if (!id) {
      return NextResponse.json({ error: 'Review ID is required' }, { status: 400 });
    }
    const { error } = await supabaseAdmin.from('reviews').delete().eq('id', id);
    if (error) throw error;
    return NextResponse.json({ message: 'Review deleted successfully' });
  } catch (error: any) {
    console.error('Error deleting review:', error);
    return NextResponse.json({ error: 'Failed to delete review' }, { status: 500 });
  }
}

// PUT /api/reviews - Admin only: show/hide a review as a testimonial
export async function PUT(request: Request) {
  const auth = await requireAdmin(request);
  if (auth.response) return auth.response;

  try {
    const { id, is_testimonial } = await request.json();
    if (!id || typeof is_testimonial !== 'boolean') {
      return NextResponse.json({ error: 'Review ID and is_testimonial (boolean) are required' }, { status: 400 });
    }
    const { error } = await supabaseAdmin.from('reviews').update({ is_testimonial }).eq('id', id);
    if (error) throw error;
    return NextResponse.json({ message: 'Review updated successfully' });
  } catch (error: any) {
    console.error('Error updating review:', error);
    return NextResponse.json({ error: 'Failed to update review' }, { status: 500 });
  }
}
