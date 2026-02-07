'use client'

import { useCallback, useEffect, useState } from 'react'
import Link from 'next/link'
import { useParams } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Sparkles, ArrowLeft, Loader2 } from 'lucide-react'
import { useAuth } from '@/hooks/use-auth'
import { xanoRequest } from '@/lib/xano/request'

const asTextArray = (value: unknown) =>
  Array.isArray(value) ? value.map((item) => String(item)) : []

const asText = (value: unknown, fallback = '') =>
  value === null || value === undefined ? fallback : String(value)

export default function StudyPlanDetailPage() {
  const params = useParams<{ id: string }>()
  const { token } = useAuth()
  const [plan, setPlan] = useState<Record<string, unknown> | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const loadPlan = useCallback(async () => {
    if (!token) return
    setLoading(true)
    setError(null)
    try {
      const data = await xanoRequest<Record<string, unknown>>(
        'study',
        `study_plan/${params.id}`,
        {
          method: 'GET',
          token,
        }
      )
      setPlan(data)
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to load study plan'
      setError(message)
    } finally {
      setLoading(false)
    }
  }, [params.id, token])

  useEffect(() => {
    if (!token) return
    loadPlan().catch(() => undefined)
  }, [token, loadPlan])

  const title = plan ? asText(plan.title, 'Study plan') : 'Study plan'
  const topic = plan ? asText(plan.topic, 'Topic not set') : ''
  const duration = plan ? asText(plan.duration, 'Duration N/A') : ''
  const difficulty = plan ? asText(plan.difficulty, 'Difficulty N/A') : ''
  const status = plan ? asText(plan.status, '') : ''
  const objectives = plan ? asTextArray(plan.objectives) : []
  const weeks = plan ? asTextArray(plan.weeks) : []
  const resources = plan ? asTextArray(plan.resources) : []
  const tips = plan ? asTextArray(plan.tips) : []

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
              <CardTitle className="text-3xl">{title}</CardTitle>
              <CardDescription>
                {`Plan ID: ${params.id}`}
              </CardDescription>
            </CardHeader>
            <CardContent>
              {loading ? (
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Loader2 className="w-4 h-4 animate-spin" />
                  {'Loading plan...'}
                </div>
              ) : error ? (
                <div className="text-sm text-destructive">{error}</div>
              ) : plan ? (
                <div className="space-y-6">
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="rounded-lg border border-border p-4">
                      <div className="text-sm text-muted-foreground">{'Topic'}</div>
                      <div className="text-lg font-semibold">{topic}</div>
                    </div>
                    <div className="rounded-lg border border-border p-4">
                      <div className="text-sm text-muted-foreground">{'Difficulty'}</div>
                      <div className="text-lg font-semibold">{difficulty}</div>
                    </div>
                    <div className="rounded-lg border border-border p-4">
                      <div className="text-sm text-muted-foreground">{'Duration'}</div>
                      <div className="text-lg font-semibold">{duration}</div>
                    </div>
                    <div className="rounded-lg border border-border p-4">
                      <div className="text-sm text-muted-foreground">{'Status'}</div>
                      <div className="text-lg font-semibold">
                        {status || 'N/A'}
                      </div>
                    </div>
                  </div>

                  <div className="grid gap-4 lg:grid-cols-2">
                    <div className="rounded-lg border border-border p-4">
                      <div className="text-sm font-semibold mb-2">{'Objectives'}</div>
                      {objectives.length === 0 ? (
                        <div className="text-sm text-muted-foreground">{'No objectives.'}</div>
                      ) : (
                        <ul className="space-y-2 text-sm text-muted-foreground">
                          {objectives.map((item, index) => (
                            <li key={`${item}-${index}`} className="flex gap-2">
                              <span className="text-primary">•</span>
                              <span>{item}</span>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>

                    <div className="rounded-lg border border-border p-4">
                      <div className="text-sm font-semibold mb-2">{'Weekly breakdown'}</div>
                      {weeks.length === 0 ? (
                        <div className="text-sm text-muted-foreground">{'No modules.'}</div>
                      ) : (
                        <ul className="space-y-2 text-sm text-muted-foreground">
                          {weeks.map((item, index) => (
                            <li key={`${item}-${index}`} className="flex gap-2">
                              <span className="text-primary">•</span>
                              <span>{item}</span>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  </div>

                  <div className="grid gap-4 lg:grid-cols-2">
                    <div className="rounded-lg border border-border p-4">
                      <div className="text-sm font-semibold mb-2">{'Resources'}</div>
                      {resources.length === 0 ? (
                        <div className="text-sm text-muted-foreground">{'No resources.'}</div>
                      ) : (
                        <ul className="space-y-2 text-sm text-muted-foreground">
                          {resources.map((item, index) => (
                            <li key={`${item}-${index}`} className="flex gap-2">
                              <span className="text-primary">•</span>
                              <span>{item}</span>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>

                    <div className="rounded-lg border border-border p-4">
                      <div className="text-sm font-semibold mb-2">{'Tips'}</div>
                      {tips.length === 0 ? (
                        <div className="text-sm text-muted-foreground">{'No tips.'}</div>
                      ) : (
                        <ul className="space-y-2 text-sm text-muted-foreground">
                          {tips.map((item, index) => (
                            <li key={`${item}-${index}`} className="flex gap-2">
                              <span className="text-primary">•</span>
                              <span>{item}</span>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  </div>
                </div>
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
