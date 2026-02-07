'use client'

import { useCallback, useEffect, useState } from 'react'
import Link from 'next/link'
import { useParams } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Sparkles, ArrowLeft, Loader2 } from 'lucide-react'
import { useAuth } from '@/hooks/use-auth'
import { xanoRequest } from '@/lib/xano/request'

export default function QuizDetailPage() {
  const params = useParams<{ id: string }>()
  const { token } = useAuth()
  const [quiz, setQuiz] = useState<Record<string, unknown> | null>(null)
  const [questions, setQuestions] = useState<Record<string, unknown>[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const loadQuiz = useCallback(async () => {
    if (!token) return
    setLoading(true)
    setError(null)
    try {
      const data = await xanoRequest<Record<string, unknown>>('study', `quiz/${params.id}`, {
        method: 'GET',
        token,
      })
      setQuiz(data)

      const quizQuestions = await xanoRequest<Record<string, unknown>[]>(
        'study',
        'quiz_question',
        {
          method: 'GET',
          token,
        }
      )

      const filtered = (quizQuestions ?? []).filter(
        (item) => Number(item.quiz_id) === Number(params.id)
      )
      setQuestions(filtered)
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to load quiz'
      setError(message)
    } finally {
      setLoading(false)
    }
  }, [params.id, token])

  useEffect(() => {
    if (!token) return
    loadQuiz().catch(() => undefined)
  }, [token, loadQuiz])

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-primary">
              <Sparkles className="w-6 h-6 text-primary-foreground" />
            </div>
            <span className="text-2xl font-bold text-foreground">StudySpark</span>
          </Link>
          <Link href="/dashboard">
            <Button variant="ghost" className="bg-transparent">
              <ArrowLeft className="w-4 h-4 mr-2" />
              {'Back to Dashboard'}
            </Button>
          </Link>
        </div>
      </header>

      <div className="container mx-auto px-4 py-12">
        <div className="max-w-4xl mx-auto space-y-6">
          <Card className="bg-card border-border">
            <CardHeader>
              <CardTitle className="text-3xl">{'Quiz details'}</CardTitle>
              <CardDescription>
                {`Quiz ID: ${params.id}`}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {loading ? (
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Loader2 className="w-4 h-4 animate-spin" />
                  {'Loading quiz...'}
                </div>
              ) : error ? (
                <div className="text-sm text-destructive">{error}</div>
              ) : quiz ? (
                <>
                  <pre className="text-xs whitespace-pre-wrap text-muted-foreground">
                    {JSON.stringify(quiz, null, 2)}
                  </pre>
                  <div>
                    <div className="text-sm font-semibold mb-2">{'Questions'}</div>
                    {questions.length === 0 ? (
                      <div className="text-xs text-muted-foreground">
                        {'No questions found.'}
                      </div>
                    ) : (
                      <div className="space-y-3">
                        {questions.map((question, index) => (
                          <div
                            key={String(question.id ?? index)}
                            className="rounded-lg border border-border p-3 text-sm"
                          >
                            <div className="font-semibold">
                              {String(question.question ?? 'Question')}
                            </div>
                            <div className="text-xs text-muted-foreground">
                              {String(question.explanation ?? '')}
                            </div>
                            {question.id && (
                              <div className="mt-2">
                                <Link
                                  href={`/quiz-question/${question.id}`}
                                  className="text-xs text-primary hover:underline"
                                >
                                  {'View question detail'}
                                </Link>
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </>
              ) : (
                <div className="text-sm text-muted-foreground">
                  {'No data loaded yet.'}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
