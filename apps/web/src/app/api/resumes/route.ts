import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { parseResumeText } from '@/lib/ai/parse-resume';

export async function GET() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { data } = await supabase
    .from('resumes')
    .select('*')
    .eq('user_id', user.id)
    .order('created_at', { ascending: false });

  return NextResponse.json(data);
}

export async function POST(request: NextRequest) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const formData = await request.formData();
  const file = formData.get('file') as File | null;
  const name = formData.get('name') as string | null;

  if (!file) return NextResponse.json({ error: 'No file provided' }, { status: 400 });

  const filePath = `${user.id}/${Date.now()}_${file.name.replace(/\s+/g, '_')}`;
  const { error: uploadError } = await supabase.storage
    .from('resumes')
    .upload(filePath, file, { contentType: file.type, upsert: false });

  if (uploadError) return NextResponse.json({ error: uploadError.message }, { status: 500 });

  let parsedText: string | null = null;
  let parsedProfile = null;
  if (file.type === 'application/pdf') {
    try {
      const arrayBuffer = await file.arrayBuffer();
      const { default: pdfParse } = await import('pdf-parse/lib/pdf-parse.js');
      const result = await pdfParse(Buffer.from(arrayBuffer));
      parsedText = result.text;
    } catch {
      // Resume parsing is best effort; keep the upload if extraction fails.
    }
  }

  if (parsedText) {
    try {
      parsedProfile = await parseResumeText(parsedText);
    } catch {
      // Parsing failed — continue without it
    }
  }

  const { data: resume, error: dbError } = await supabase
    .from('resumes')
    .insert({
      user_id: user.id,
      name: name ?? file.name,
      file_path: filePath,
      original_filename: file.name,
      file_size: file.size,
      mime_type: file.type,
      parsed_text: parsedText,
      parsed_profile: parsedProfile,
    })
    .select()
    .single();

  if (dbError) return NextResponse.json({ error: dbError.message }, { status: 500 });
  return NextResponse.json(resume, { status: 201 });
}
