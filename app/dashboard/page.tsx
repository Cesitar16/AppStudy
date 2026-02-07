'use client'

import { useCallback, useEffect, useState } from 'react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Sparkles, RefreshCw, Loader2, BookOpen, Target, ArrowLeft } from 'lucide-react'
import { useAuth } from '@/hooks/use-auth'
import { xanoRequest } from '@/lib/xano/request'

const pickValue = (record: Record<string, unknown>, keys: string[], fallback: string) => {
  for (const key of keys) {
    const value = record[key]
    if (typeof value === 'string' && value.trim().length > 0) return value
    if (typeof value === 'number') return `${value}`
  }
  return fallback
}

export default function DashboardPage() {
  const { token, user, loading: authLoading } = useAuth()
  const [studyPlans, setStudyPlans] = useState<Record<string, unknown>[]>([])
  const [quizzes, setQuizzes] = useState<Record<string, unknown>[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const loadData = useCallback(async () => {
    if (!token) return
    setLoading(true)
    setError(null)
    try {
      const plans = await xanoRequest<Record<string, unknown>[]>('study', 'study_plan', {
        method: 'GET',
        token,
      })
      setStudyPlans(plans ?? [])

      const quizList = await xanoRequest<Record<string, unknown>[]>('study', 'quiz', {
        method: 'GET',
        token,
      })
      setQuizzes(quizList ?? [])
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to load dashboard data'
      setError(message)
    } finally {
      setLoading(false)
    }
  }, [token])

  useEffect(() => {
    if (!token) return
    loadData().catch(() => undefined)
  }, [token, loadData])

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
          <div className="flex items-center gap-3">
            <Link href="/account">
              <Button variant="ghost" className="bg-transparent">Account</Button>
            </Link>
            <Link href="/">
              <Button variant="ghost" className="bg-transparent">
                <ArrowLeft className="w-4 h-4 mr-2" />
                {'Home'}
              </Button>
            </Link>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-12">
        <div className="max-w-5xl mx-auto space-y-8">
          <Card className="bg-card border-border">
            <CardHeader>
              <CardTitle className="text-3xl">{'Dashboard'}</CardTitle>
              <CardDescription className="text-base">
                {user?.name
                  ? `Welcome back, ${user.name}`
                  : 'Keep track of your study plans and quizzes.'}
              </CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex flex-col gap-2">
                <div className="text-sm text-muted-foreground">{'Quick actions'}</div>
                <div className="flex flex-wrap gap-3">
                  <Link href="/study-plan">
                    <Button>
                      <Target className="w-4 h-4 mr-2" />
                      {'Generate study plan'}
                    </Button>
                  </Link>
                  <Link href="/quiz">
                    <Button variant="outline" className="bg-transparent">
                      <BookOpen className="w-4 h-4 mr-2" />
                      {'Generate quiz'}
                    </Button>
                  </Link>
                </div>
              </div>
              <Button
                onClick={loadData}
                disabled={loading || authLoading || !token}
                variant="outline"
                className="bg-transparent"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    {'Refreshing'}
                  </>
                ) : (
                  <>
                    <RefreshCw className="w-4 h-4 mr-2" />
                    {'Refresh data'}
                  </>
                )}
              </Button>
            </CardContent>
          </Card>

          {!token && !authLoading && (
            <Card className="bg-card border-border">
              <CardHeader>
                <CardTitle>{'Login required'}</CardTitle>
                <CardDescription>
                  {'Please login to load your Xano data.'}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Link href="/login">
                  <Button>{'Go to login'}</Button>
                </Link>
              </CardContent>
            </Card>
          )}

          {error && (
            <Card className="bg-card border-border">
              <CardContent className="pt-6 text-sm text-destructive">
                {error}
              </CardContent>
            </Card>
          )}

          <div className="grid gap-6 lg:grid-cols-2">
            <Card className="bg-card border-border">
              <CardHeader>
                <CardTitle>{'Study plans'}</CardTitle>
                <CardDescription>{'Latest plans saved in Xano.'}</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {studyPlans.length === 0 ? (
                  <p className="text-sm text-muted-foreground">{'No study plans yet.'}</p>
                ) : (
                  studyPlans.slice(0, 5).map((plan, index) => (
                    <div key={String(plan.id ?? plan.ID ?? index)} className="rounded-lg border border-border p-4">
                      <div className="text-base font-semibold">
                        {pickValue(plan, ['title', 'Titulo', 'Título', 'name'], 'Study plan')}
                      </div>
                      <div className="text-sm text-muted-foreground">
                        {pickValue(plan, ['topic', 'Tema'], 'Topic not set')}
                      </div>
                      <div className="mt-2 text-xs text-muted-foreground">
                        {pickValue(plan, ['difficulty', 'Dificultad'], 'Difficulty N/A')} ·{' '}
                        {pickValue(plan, ['duration', 'Duracion', 'Duración'], 'Duration N/A')}
                      </div>
                      {plan.id && (
                        <div className="mt-3">
                          <Link href={`/study-plan/${plan.id}`}>
                            <Button variant="outline" size="sm" className="bg-transparent">
                              {'View details'}
                            </Button>
                          </Link>
                        </div>
                      )}
                    </div>
                  ))
                )}
              </CardContent>
            </Card>

            <Card className="bg-card border-border">
              <CardHeader>
                <CardTitle>{'Quizzes'}</CardTitle>
                <CardDescription>{'Recent quizzes created in Xano.'}</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {quizzes.length === 0 ? (
                  <p className="text-sm text-muted-foreground">{'No quizzes yet.'}</p>
                ) : (
                  quizzes.slice(0, 5).map((quiz, index) => (
                    <div key={String(quiz.id ?? quiz.ID ?? index)} className="rounded-lg border border-border p-4">
                      <div className="text-base font-semibold">
                        {pickValue(quiz, ['topic', 'Tema', 'title'], 'Quiz')}
                      </div>
                      <div className="text-xs text-muted-foreground">
                        {pickValue(quiz, ['difficulty', 'Dificultad'], 'Difficulty N/A')} ·{' '}
                        {pickValue(quiz, ['num_questions', 'numQuestions'], 'Questions N/A')}
                      </div>
                      {quiz.id && (
                        <div className="mt-3">
                          <Link href={`/quiz/${quiz.id}`}>
                            <Button variant="outline" size="sm" className="bg-transparent">
                              {'View details'}
                            </Button>
                          </Link>
                        </div>
                      )}
                    </div>
                  ))
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}
