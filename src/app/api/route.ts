// src/app/api/route.ts
import { NextResponse, NextRequest } from "next/server";
//import { getAPIKeys } from '../lib/firestore';
import { getAPIKeys, recordUsage } from '../lib/firestore'; // Add recordUsage import


function estimateTokenCount(text: string): number {
  // Simple estimation: ~4 characters per token for English text
  return Math.ceil(text.length / 4);
}


export async function POST(request: NextRequest) {
  try {
    const { prompt, userId } = await request.json();

    if (!prompt || !userId) {
      return NextResponse.json(
        { error: 'Prompt and userId are required' },
        { status: 400 }
      );
    }

    // Get user's API keys
    const userKeys = await getAPIKeys(userId);

    // Call all AI models in parallel with user's keys
    const results = await Promise.allSettled([
      callOpenAI(prompt, userKeys?.openai || ''),
      callAnthropic(prompt, userKeys?.anthropic || ''),
      callGoogleGemini(prompt, userKeys?.google || ''),
      callDeepSeek(prompt, userKeys?.deepseek || '')
    ]);

    // Format results and track usage
    const formattedResults = results.map((result, index) => {
      const models = [
        'OpenAI GPT-4o-mini',
        'Claude 3.5 Sonnet', 
        'Google Gemini Pro',
        'DeepSeek Chat'
      ];

      if (result.status === 'fulfilled') {
        const responseText = result.value;
        const tokenCount = estimateTokenCount(responseText);
        
        // Record usage for successful responses (non-error messages)
        if (!responseText.startsWith('⚠️')) {
          recordUsage(userId, models[index], tokenCount).catch(error => {
            console.error('Failed to record usage:', error);
          });
        }
        
        return {
          model: models[index],
          text: responseText
        };
      } else {
        return {
          model: models[index],
          text: `⚠️ Error: ${result.reason?.message || 'Failed to get response'}`
        };
      }
    });

    return NextResponse.json({ results: formattedResults });
  } catch (error: any) {
    console.error('API error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}


async function callOpenAI(prompt: string, apiKey: string): Promise<string> {
  if (!apiKey) {
    return "⚠️ No OpenAI API key configured";
  }

  try {
    const response = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "gpt-4o-mini",
        messages: [{ role: "user", content: prompt }],
        max_tokens: 500,
      }),
    });

    if (!response.ok) {
      throw new Error(`OpenAI API error: ${response.status}`);
    }

    const data = await response.json();
    return data.choices?.[0]?.message?.content || "No response from OpenAI";
  } catch (error: any) {
    throw new Error(`OpenAI: ${error.message}`);
  }
}

async function callAnthropic(prompt: string, apiKey: string): Promise<string> {
  if (!apiKey) {
    return "⚠️ No Anthropic API key configured";
  }

  try {
    const response = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "x-api-key": apiKey,
        "anthropic-version": "2023-06-01", // Required header
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "claude-3-5-sonnet-20240620",
        messages: [{ role: "user", content: prompt }],
        max_tokens: 500,
      }),
    });

    if (!response.ok) {
      throw new Error(`Anthropic API error: ${response.status}`);
    }

    const data = await response.json();
    return data.content?.[0]?.text || "No response from Anthropic";
  } catch (error: any) {
    throw new Error(`Anthropic: ${error.message}`);
  }
}

async function callGoogleGemini(prompt: string, apiKey: string): Promise<string> {
  if (!apiKey) {
    return "⚠️ No Google API key configured";
  }

  try {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent?key=${apiKey}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{
            parts: [{ text: prompt }]
          }]
        }),
      }
    );

    if (!response.ok) {
      throw new Error(`Google Gemini API error: ${response.status}`);
    }

    const data = await response.json();
    return data.candidates?.[0]?.content?.parts?.[0]?.text || "No response from Google Gemini";
  } catch (error: any) {
    throw new Error(`Google Gemini: ${error.message}`);
  }
}

async function callDeepSeek(prompt: string, apiKey: string): Promise<string> {
  if (!apiKey) {
    return "⚠️ No DeepSeek API key configured";
  }

  try {
    const response = await fetch("https://api.deepseek.com/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "deepseek-chat",
        messages: [{ role: "user", content: prompt }],
        max_tokens: 500,
      }),
    });

    if (!response.ok) {
      throw new Error(`DeepSeek API error: ${response.status}`);
    }

    const data = await response.json();
    return data.choices?.[0]?.message?.content || "No response from DeepSeek";
  } catch (error: any) {
    throw new Error(`DeepSeek: ${error.message}`);
  }
}