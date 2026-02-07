'use client'

import { useCallback, useEffect, useState } from 'react'
import Link from 'next/link'
import { useParams } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Sparkles, ArrowLeft, Loader2 } from 'lucide-react'
import { useAuth } from '@/hooks/use-auth'
import { xanoRequest } from '@/lib/xano/request'

export default function QuizAttemptDetailPage() {
  const params = useParams<{ id: string }>()
  const { token } = useAuth()
  const [attempt, setAttempt] = useState<Record<string, unknown> | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const loadAttempt = useCallback(async () => {
    if (!token) return
    setLoading(true)
    setError(null)
    try {
      const data = await xanoRequest<Record<string, unknown>>(
        'study',
        `quiz_attempt/${params.id}`,
        {
          method: 'GET',
          token,
        }
      )
      setAttempt(data)
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to load attempt'
      setError(message)
    } finally {
      setLoading(false)
    }
  }, [params.id, token])

  useEffect(() => {
    if (!token) return
    loadAttempt().catch(() => undefined)
  }, [token, loadAttempt])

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
              <CardTitle className="text-3xl">{'Quiz attempt details'}</CardTitle>
              <CardDescription>
                {`Attempt ID: ${params.id}`}
              </CardDescription>
            </CardHeader>
            <CardContent>
              {loading ? (
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Loader2 className="w-4 h-4 animate-spin" />
                  {'Loading attempt...'}
                </div>
              ) : error ? (
                <div className="text-sm text-destructive">{error}</div>
              ) : attempt ? (
                <pre className="text-xs whitespace-pre-wrap text-muted-foreground">
                  {JSON.stringify(attempt, null, 2)}
                </pre>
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
