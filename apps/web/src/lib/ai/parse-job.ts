import { anthropic, MODEL } from './client';
import type { Tool, ToolUseBlock } from '@anthropic-ai/sdk/resources/messages';
import type { Job, RemoteType } from '@/types/database';

const SYSTEM_PROMPT = `You are a job description parser. Extract structured information from job postings.

Rules:
- Extract only what is explicitly stated
- For salary, convert any ranges to integer USD values (e.g. "$120k-$150k" → min: 120000, max: 150000)
- For remote_type: "remote" = fully remote, "hybrid" = hybrid/mixed, "onsite" = on-site only, "unknown" if unclear
- For requirements, extract both hard requirements and preferred qualifications
- Preserve the company name and job title exactly as written`;

const EXTRACT_JOB_TOOL: Tool = {
  name: 'extract_job',
  description: 'Extract structured job data from a job posting',
  input_schema: {
    type: 'object' as const,
    properties: {
      title: { type: 'string' },
      company_name: { type: 'string' },
      location: { type: 'string' },
      remote_type: { type: 'string', enum: ['remote', 'hybrid', 'onsite', 'unknown'] },
      salary_min: { type: 'number' },
      salary_max: { type: 'number' },
      description: { type: 'string', description: 'Main job description / responsibilities' },
      requirements: { type: 'string', description: 'Requirements and qualifications section' },
      ats_type: {
        type: 'string',
        description: 'Detected ATS: greenhouse, lever, ashby, workday, smartrecruiters, icims, bamboohr, jobvite, or null',
      },
    },
    required: ['title'],
  },
};

type ExtractedJob = Pick<
  Job,
  'title' | 'company_name' | 'location' | 'remote_type' | 'salary_min' | 'salary_max' | 'description' | 'requirements' | 'ats_type'
>;

export async function parseJobText(text: string): Promise<Partial<ExtractedJob>> {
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
    tools: [EXTRACT_JOB_TOOL],
    tool_choice: { type: 'tool', name: 'extract_job' },
    messages: [
      {
        role: 'user',
        content: `Parse this job posting:\n\n${text}`,
      },
    ],
  });

  const toolUse = response.content.find((c): c is ToolUseBlock => c.type === 'tool_use');
  if (!toolUse) throw new Error('No tool use in response');

  return toolUse.input as Partial<ExtractedJob>;
}
