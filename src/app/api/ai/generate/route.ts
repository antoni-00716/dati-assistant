import { NextRequest, NextResponse } from 'next/server';
import {
  buildInsightPrompt,
  buildImpactPrompt,
  buildActionsPrompt,
  buildCasePrompt,
  buildFirstStepPrompt,
  buildEndingPrompt,
  FALLBACK_CONTENT,
  PromptData,
} from '@/lib/prompts/templates';

const TIMEOUT_MS = 5000;

async function callAI(prompt: string): Promise<string> {
  const apiKey = process.env.AI_API_KEY;
  const apiUrl = process.env.AI_API_URL || 'https://api.openai.com/v1/chat/completions';

  if (!apiKey) {
    throw new Error('AI_API_KEY not configured');
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), TIMEOUT_MS);

  try {
    const response = await fetch(apiUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: 'gpt-4o-mini',
        messages: [{ role: 'user', content: prompt }],
        max_tokens: 300,
        temperature: 0.7,
      }),
      signal: controller.signal,
    });

    clearTimeout(timeout);

    if (!response.ok) {
      throw new Error(`AI API error: ${response.status}`);
    }

    const data = await response.json();
    return data.choices?.[0]?.message?.content || '';
  } catch (err) {
    clearTimeout(timeout);
    throw err;
  }
}

export async function POST(req: NextRequest) {
  try {
    const { moduleType, stage, userData } = await req.json();

    const promptData: PromptData = {
      industry: userData.industry || '零售',
      scale: userData.scale || '50人以上',
      role: userData.role || '企业决策者',
      scores: userData.scores || { D1: 0, D2: 0, D3: 0, D4: 0 },
      blocker: userData.blocker || 'D1',
      goals: userData.goals || [],
      painPoints: userData.painPoints || [],
      stage: stage || 'free',
    };

    let prompt = '';
    switch (moduleType) {
      case 'insight':
        prompt = buildInsightPrompt(promptData);
        break;
      case 'impact':
        prompt = buildImpactPrompt(promptData);
        break;
      case 'actions':
        prompt = buildActionsPrompt(promptData);
        break;
      case 'case':
        prompt = buildCasePrompt(promptData);
        break;
      case 'firstStep':
        prompt = buildFirstStepPrompt(promptData);
        break;
      case 'ending':
        prompt = buildEndingPrompt(promptData);
        break;
      default:
        return NextResponse.json({ error: 'Unknown module type' }, { status: 400 });
    }

    try {
      const content = await callAI(prompt);
      return NextResponse.json({ success: true, content });
    } catch {
      // 超时或API错误，返回降级文案
      return NextResponse.json({
        success: false,
        content: FALLBACK_CONTENT[moduleType] || '',
        fallback: true,
      });
    }
  } catch {
    return NextResponse.json({ error: '生成失败，请稍后重试' }, { status: 500 });
  }
}
