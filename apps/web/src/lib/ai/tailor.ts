import { anthropic, MODEL } from './client';
import type { Tool, ToolUseBlock } from '@anthropic-ai/sdk/resources/messages';
import type { ParsedProfile } from '@/types/database';

const SYSTEM_PROMPT = `You are a resume tailoring assistant. Help candidates present their real experience in the most relevant way for a specific job.

Absolute rules:
- NEVER fabricate experience, skills, degrees, employers, dates, or certifications
- NEVER invent metrics or numbers the user did not provide
- ONLY highlight and reframe truthful experience
- All suggestions must be clearly labeled as "suggested wording" vs "verified user fact"
- If the user lacks a required skill, say so — do not work around it
- Preserve the user's voice — do not make the writing sound generic or robotic`;

const TAILOR_TOOL: Tool = {
  name: 'tailor_application',
  description: 'Generate tailored resume and cover letter suggestions',
  input_schema: {
    type: 'object' as const,
    properties: {
      summary_rewrite: {
        type: 'string',
        description: 'Tailored professional summary (based only on real experience)',
      },
      bullet_rewrites: {
        type: 'array',
        items: {
          type: 'object',
          properties: {
            original: { type: 'string' },
            suggested: { type: 'string' },
            reason: { type: 'string' },
          },
          required: ['original', 'suggested', 'reason'],
        },
        description: 'Specific bullet rewrites with reasons',
      },
      skills_to_emphasize: {
        type: 'array',
        items: { type: 'string' },
        description: 'Skills to move to the top or call out specifically',
      },
      cover_letter: {
        type: 'string',
        description: 'Cover letter draft — truthful, specific to this job and company',
      },
      why_company: {
        type: 'string',
        description: 'Short answer to "Why this company?" based on publicly stated company info',
      },
      why_role: {
        type: 'string',
        description: 'Short answer to "Why this role?" based on candidate background',
      },
      honest_gaps: {
        type: 'array',
        items: { type: 'string' },
        description: 'Gaps or weaknesses the candidate should be prepared to address',
      },
    },
    required: ['summary_rewrite', 'cover_letter', 'why_company', 'why_role'],
  },
};

export interface TailoringResult {
  summary_rewrite: string;
  bullet_rewrites?: Array<{ original: string; suggested: string; reason: string }>;
  skills_to_emphasize?: string[];
  cover_letter: string;
  why_company: string;
  why_role: string;
  honest_gaps?: string[];
}

export async function tailorApplication(
  profile: ParsedProfile,
  jobTitle: string,
  companyName: string,
  jobDescription: string,
  jobRequirements: string
): Promise<TailoringResult> {
  const profileSummary = JSON.stringify(profile, null, 2);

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
    tools: [TAILOR_TOOL],
    tool_choice: { type: 'tool', name: 'tailor_application' },
    messages: [
      {
        role: 'user',
        content: `Candidate profile:\n${profileSummary}\n\nJob: ${jobTitle} at ${companyName}\n\nDescription:\n${jobDescription}\n\nRequirements:\n${jobRequirements}`,
      },
    ],
  });

  const toolUse = response.content.find((c): c is ToolUseBlock => c.type === 'tool_use');
  if (!toolUse) throw new Error('No tool use in response');

  return toolUse.input as TailoringResult;
}
