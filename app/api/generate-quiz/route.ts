import { google } from '@ai-sdk/google'
import { generateObject } from 'ai'
import { NextResponse } from 'next/server'
import { z } from 'zod'

const modelId = process.env.GEMINI_MODEL ?? 'gemini-flash-latest'

const quizSchema = z.object({
  questions: z.array(
    z.object({
      question: z.string(),
      options: z.array(z.string()).length(4),
      correctAnswer: z.number().int().min(0).max(3),
      explanation: z.string(),
    })
  ),
})

export async function POST(req: Request) {
  try {
    if (!process.env.GOOGLE_GENERATIVE_AI_API_KEY) {
      return NextResponse.json(
        { error: 'Missing GOOGLE_GENERATIVE_AI_API_KEY' },
        { status: 500 }
      )
    }

    const { topic, numQuestions, difficulty, studyPlanTitle, moduleFocus, extraContext } = await req.json()

    const { object } = await generateObject({
      model: google(modelId),
      schema: quizSchema,
      prompt: `Create ${numQuestions} multiple-choice quiz questions about "${topic}".

Difficulty: ${difficulty}
${studyPlanTitle ? `Study plan: ${studyPlanTitle}` : ''}
${moduleFocus ? `Module focus: ${moduleFocus}` : ''}
${extraContext ? `Additional context: ${extraContext}` : ''}

Requirements:
- Each question has exactly 4 options with 1 correct answer.
- Provide short, helpful explanations.
- Keep the response in the same language as the user input.`,
    })

    return NextResponse.json(object)
  } catch (error) {
    console.error('[v0] Error generating quiz:', error)
    return NextResponse.json(
      { error: 'Failed to generate quiz' },
      { status: 500 }
    )
  }
}
