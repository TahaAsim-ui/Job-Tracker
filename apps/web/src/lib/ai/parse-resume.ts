import { anthropic, MODEL } from './client';
import type { Tool, ToolUseBlock } from '@anthropic-ai/sdk/resources/messages';
import type { ParsedProfile } from '@/types/database';

const SYSTEM_PROMPT = `You are a resume parser. Extract structured information from resume text.

Rules:
- Extract only what is explicitly stated — never infer or fabricate
- Preserve exact dates, titles, company names, and credentials as written
- If a field is unclear or absent, omit it
- For bullets, split on newlines or bullet characters and clean whitespace
- Normalize dates to YYYY-MM format when possible (e.g. "Jan 2022" → "2022-01")
- For is_current, set true if the role says "present", "current", or has no end date
- Skills: extract all mentioned technologies, tools, languages, frameworks`;

const EXTRACT_PROFILE_TOOL: Tool = {
  name: 'extract_profile',
  description: 'Extract structured profile data from a resume',
  input_schema: {
    type: 'object' as const,
    properties: {
      full_name: { type: 'string' },
      email: { type: 'string' },
      phone: { type: 'string' },
      location: { type: 'string' },
      linkedin_url: { type: 'string' },
      github_url: { type: 'string' },
      portfolio_url: { type: 'string' },
      bio: { type: 'string', description: 'Professional summary or objective' },
      work_experience: {
        type: 'array',
        items: {
          type: 'object',
          properties: {
            company: { type: 'string' },
            title: { type: 'string' },
            location: { type: 'string' },
            start_date: { type: 'string' },
            end_date: { type: 'string' },
            is_current: { type: 'boolean' },
            bullets: { type: 'array', items: { type: 'string' } },
          },
          required: ['company', 'title'],
        },
      },
      education: {
        type: 'array',
        items: {
          type: 'object',
          properties: {
            institution: { type: 'string' },
            degree: { type: 'string' },
            field_of_study: { type: 'string' },
            start_date: { type: 'string' },
            end_date: { type: 'string' },
            gpa: { type: 'string' },
          },
          required: ['institution'],
        },
      },
      skills: {
        type: 'array',
        items: {
          type: 'object',
          properties: {
            name: { type: 'string' },
            category: {
              type: 'string',
              enum: ['language', 'framework', 'tool', 'platform', 'methodology', 'soft_skill', 'other'],
            },
          },
          required: ['name'],
        },
      },
      projects: {
        type: 'array',
        items: {
          type: 'object',
          properties: {
            name: { type: 'string' },
            description: { type: 'string' },
            url: { type: 'string' },
            technologies: { type: 'array', items: { type: 'string' } },
            bullets: { type: 'array', items: { type: 'string' } },
          },
          required: ['name'],
        },
      },
    },
  },
};

export async function parseResumeText(text: string): Promise<ParsedProfile> {
  const response = await anthropic.messages.create({
    model: MODEL,
    max_tokens: 4096,
    system: [
      {
        type: 'text',
        text: SYSTEM_PROMPT,
        cache_control: { type: 'ephemeral' },
      },
    ],
    tools: [EXTRACT_PROFILE_TOOL],
    tool_choice: { type: 'tool', name: 'extract_profile' },
    messages: [
      {
        role: 'user',
        content: `Parse this resume:\n\n${text}`,
      },
    ],
  });

  const toolUse = response.content.find((c): c is ToolUseBlock => c.type === 'tool_use');
  if (!toolUse) throw new Error('No tool use in response');

  return toolUse.input as ParsedProfile;
}
