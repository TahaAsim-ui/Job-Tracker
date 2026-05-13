import { anthropic, MODEL } from './client';
import type { Tool, ToolUseBlock } from '@anthropic-ai/sdk/resources/messages';
import type { ParsedProfile, FitAnalysis } from '@/types/database';

const SYSTEM_PROMPT = `You are a job fit analyst. Evaluate how well a candidate's profile matches a job.

Rules:
- Be honest — do not inflate scores to make the user feel good
- Score 0-100 where: 0-40 = poor fit, 41-65 = partial fit, 66-80 = good fit, 81-100 = strong fit
- Consider: required skills match, experience level, location/remote preference, work authorization
- List concrete missing requirements, not vague feedback
- Suggest specific resume emphasis (e.g. "highlight your Redis experience in role X")
- Flag questions the user should verify before applying (e.g. "Do you have production Go experience?")
- Do NOT encourage applying when the user clearly fails hard requirements`;

const SCORE_TOOL: Tool = {
  name: 'score_fit',
  description: 'Score how well a candidate fits a job',
  input_schema: {
    type: 'object' as const,
    properties: {
      score: { type: 'number', description: '0-100 fit score' },
      summary: { type: 'string', description: '1-2 sentence summary of the match' },
      strong_matches: {
        type: 'array',
        items: { type: 'string' },
        description: 'Specific strengths that match this job',
      },
      missing_requirements: {
        type: 'array',
        items: { type: 'string' },
        description: 'Hard or soft requirements the candidate appears to lack',
      },
      suggested_emphasis: {
        type: 'array',
        items: { type: 'string' },
        description: 'Specific resume changes to emphasize relevant experience',
      },
      questions_before_applying: {
        type: 'array',
        items: { type: 'string' },
        description: 'Questions the user should be able to answer before applying',
      },
    },
    required: ['score', 'summary', 'strong_matches', 'missing_requirements', 'suggested_emphasis', 'questions_before_applying'],
  },
};

export async function scoreFit(profile: ParsedProfile, jobDescription: string, jobRequirements: string): Promise<FitAnalysis> {
  const profileSummary = JSON.stringify(profile, null, 2);

  const response = await anthropic.messages.create({
    model: MODEL,
    max_tokens: 2048,
    system: [
      {
        type: 'text',
        text: SYSTEM_PROMPT,
        cache_control: { type: 'ephemeral' },
      },
    ],
    tools: [SCORE_TOOL],
    tool_choice: { type: 'tool', name: 'score_fit' },
    messages: [
      {
        role: 'user',
        content: `Candidate profile:\n${profileSummary}\n\nJob description:\n${jobDescription}\n\nRequirements:\n${jobRequirements}`,
      },
    ],
  });

  const toolUse = response.content.find((c): c is ToolUseBlock => c.type === 'tool_use');
  if (!toolUse) throw new Error('No tool use in response');

  return toolUse.input as FitAnalysis;
}
