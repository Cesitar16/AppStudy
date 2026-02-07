import { generateObject } from 'ai'
import { google } from '@ai-sdk/google'
import { NextResponse } from 'next/server'
import { z } from 'zod'

const modelId = process.env.GEMINI_MODEL ?? 'gemini-flash-latest'

const studyPlanSchema = z.object({
  title: z.string(),
  objectives: z.array(z.string()),
  weeks: z.array(
    z.object({
      week: z.number(),
      focus: z.string(),
      topics: z.array(z.string()),
      activities: z.array(z.string()),
    })
  ),
  resources: z.array(
    z.object({
      type: z.string(),
      title: z.string(),
      description: z.string(),
    })
  ),
  tips: z.array(z.string()),
})

export async function POST(req: Request) {
  try {
    if (!process.env.GOOGLE_GENERATIVE_AI_API_KEY) {
      return NextResponse.json(
        { error: 'Missing GOOGLE_GENERATIVE_AI_API_KEY' },
        { status: 500 }
      )
    }

    const { topic, duration, difficulty } = await req.json()

    const { object } = await generateObject({
      model: google(modelId),
      schema: studyPlanSchema,
      prompt: `You are an expert tutor. Create a detailed study plan for "${topic}".

Duration: ${duration}
Difficulty: ${difficulty}

Requirements:
- 3-6 learning objectives.
- A breakdown with specific focus, topics, and activities.
- If the duration is under one week (e.g., 1 hour, 1 day, 2-5 days), use a day-by-day breakdown but still return items in "weeks" with week = day number.
- If the duration is 1 hour, return a single item in "weeks" with a focused cram session.
- Provide 3-6 recommended resources (books, videos, courses, sites).
- Provide 4-8 practical tips.
- Keep the response in the same language as the user input.`,
    })

    return NextResponse.json(object)
  } catch (error) {
    console.error('[v0] Error generating study plan:', error)
    return NextResponse.json(
      { error: 'Failed to generate study plan' },
      { status: 500 }
    )
  }
}
