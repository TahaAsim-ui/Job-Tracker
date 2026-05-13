import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { parseJobText } from '@/lib/ai/parse-job';

export async function POST(request: NextRequest) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { text } = await request.json();
  if (!text) return NextResponse.json({ error: 'No text provided' }, { status: 400 });

  const result = await parseJobText(text);
  return NextResponse.json(result);
}
