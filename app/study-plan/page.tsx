'use client'

import { useState } from 'react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Sparkles, ArrowLeft, Loader2, Calendar, Target, BookOpen, Lightbulb, Save } from 'lucide-react'
import { Separator } from '@/components/ui/separator'
import { useAuth } from '@/hooks/use-auth'
import { xanoRequest } from '@/lib/xano/request'

interface StudyPlan {
  title: string
  objectives: string[]
  weeks: Array<{
    week: number
    focus: string
    topics: string[]
    activities: string[]
  }>
  resources: Array<{
    type: string
    title: string
    description: string
  }>
  tips: string[]
}

export default function StudyPlanPage() {
  const [topic, setTopic] = useState('')
  const [duration, setDuration] = useState('2 semanas')
  const [difficulty, setDifficulty] = useState('Intermediate')
  const [loading, setLoading] = useState(false)
  const [studyPlan, setStudyPlan] = useState<StudyPlan | null>(null)
  const [saving, setSaving] = useState(false)
  const [saveError, setSaveError] = useState<string | null>(null)
  const [savedPlanId, setSavedPlanId] = useState<number | null>(null)
  const { token, user } = useAuth()

  const handleGenerate = async () => {
    if (!topic.trim()) return

    setLoading(true)
    setSaveError(null)
    setSavedPlanId(null)
    try {
      const response = await fetch('/api/generate-study-plan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ topic, duration, difficulty }),
      })

      if (!response.ok) throw new Error('Failed to generate study plan')

      const data = await response.json()
      setStudyPlan(data)
    } catch (error) {
      console.error('[v0] Error:', error)
      alert('Failed to generate study plan. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const buildWeeksPayload = (weeks: StudyPlan['weeks']) => {
    return weeks.map((week) => {
      const topics = week.topics.join(', ')
      const activities = week.activities.join(', ')
      return `Block ${week.week}: ${week.focus}. Topics: ${topics}. Activities: ${activities}.`
    })
  }

  const buildResourcesPayload = (resources: StudyPlan['resources']) => {
    return resources.map((resource) => {
      return `${resource.type}: ${resource.title} - ${resource.description}`
    })
  }

  const handleSavePlan = async () => {
    if (!token || !studyPlan) return
    const userId = typeof user?.id === 'number' ? user.id : null
    if (!userId) {
      setSaveError('Missing user id. Please re-login.')
      return
    }

    setSaving(true)
    setSaveError(null)
    try {
      const payload = {
        user_id: userId,
        title: studyPlan.title,
        topic,
        duration,
        difficulty,
        objectives: studyPlan.objectives,
        weeks: buildWeeksPayload(studyPlan.weeks),
        resources: buildResourcesPayload(studyPlan.resources),
        tips: studyPlan.tips,
        status: 'draft',
      }

      const result = await xanoRequest<Record<string, unknown>>(
        'study',
        'study_plan',
        {
          method: 'POST',
          token,
          body: payload,
        }
      )

      const id = typeof result?.id === 'number' ? result.id : null
      setSavedPlanId(id)
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to save study plan'
      setSaveError(message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-primary">
              <Sparkles className="w-6 h-6 text-primary-foreground" />
            </div>
            <span className="text-2xl font-bold text-foreground">StudySpark</span>
          </Link>
          <div className="flex items-center gap-2">
            <Link href="/dashboard">
              <Button variant="ghost" className="bg-transparent">
                {'Dashboard'}
              </Button>
            </Link>
            <Link href="/account">
              <Button variant="ghost" className="bg-transparent">
                {'Account'}
              </Button>
            </Link>
            <Link href="/">
              <Button variant="ghost" className="bg-transparent">
                <ArrowLeft className="w-4 h-4 mr-2" />
                {'Back to Home'}
              </Button>
            </Link>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-12">
        <div className="max-w-5xl mx-auto">
          {/* Form Section */}
          <Card className="bg-card border-border mb-8">
            <CardHeader>
              <CardTitle className="text-3xl">{'Generate Study Plan'}</CardTitle>
              <CardDescription className="text-base">
                {'Enter your learning goals and let AI create a personalized study roadmap'}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="topic">{'What do you want to learn?'}</Label>
                <Input
                  id="topic"
                  placeholder="e.g., Machine Learning, Spanish, Guitar, Web Development"
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  className="bg-background"
                />
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="duration">{'Study Duration'}</Label>
                  <Select value={duration} onValueChange={setDuration}>
                    <SelectTrigger id="duration" className="bg-background">
                      <SelectValue />
                    </SelectTrigger>
                  <SelectContent>
                      <SelectItem value="1 hora">{'1 hora'}</SelectItem>
                      <SelectItem value="1 día">{'1 día'}</SelectItem>
                      <SelectItem value="2-5 días">{'2-5 días'}</SelectItem>
                      <SelectItem value="2 semanas">{'2 semanas'}</SelectItem>
                      <SelectItem value="1 mes">{'1 mes'}</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="difficulty">{'Difficulty Level'}</Label>
                  <Select value={difficulty} onValueChange={setDifficulty}>
                    <SelectTrigger id="difficulty" className="bg-background">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Beginner">{'Beginner'}</SelectItem>
                      <SelectItem value="Intermediate">{'Intermediate'}</SelectItem>
                      <SelectItem value="Advanced">{'Advanced'}</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <Button
                onClick={handleGenerate}
                disabled={loading || !topic.trim()}
                className="w-full"
                size="lg"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                    {'Generating...'}
                  </>
                ) : (
                  <>
                    <Sparkles className="w-5 h-5 mr-2" />
                    {'Generate Study Plan'}
                  </>
                )}
              </Button>
            </CardContent>
          </Card>

          {/* Results Section */}
          {studyPlan && (
            <div className="space-y-6">
              <Card className="bg-card border-border">
                <CardContent className="pt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <div className="font-semibold">{'Save this study plan'}</div>
                    <p className="text-sm text-muted-foreground">
                      {token
                        ? 'Store the plan in your Xano account.'
                        : 'Login to save this plan.'}
                    </p>
                  </div>
                  <Button
                    onClick={handleSavePlan}
                    disabled={!token || saving}
                    className="sm:w-auto"
                  >
                    {saving ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        {'Saving...'}
                      </>
                    ) : (
                      <>
                        <Save className="w-4 h-4 mr-2" />
                        {'Save to account'}
                      </>
                    )}
                  </Button>
                </CardContent>
                {(saveError || savedPlanId) && (
                  <CardContent className="pt-0">
                    {saveError && (
                      <div className="text-sm text-destructive">{saveError}</div>
                    )}
                    {savedPlanId && (
                      <div className="text-sm text-primary">{`Saved with ID ${savedPlanId}`}</div>
                    )}
                  </CardContent>
                )}
              </Card>
              {/* Title */}
              <Card className="bg-card border-border">
                <CardHeader>
                  <CardTitle className="text-2xl">{studyPlan.title}</CardTitle>
                </CardHeader>
              </Card>

              {/* Objectives */}
              <Card className="bg-card border-border">
                <CardHeader>
                  <div className="flex items-center gap-2">
                    <Target className="w-5 h-5 text-primary" />
                    <CardTitle>{'Learning Objectives'}</CardTitle>
                  </div>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-2">
                    {studyPlan.objectives.map((objective, index) => (
                      <li key={index} className="flex items-start gap-2">
                        <span className="text-primary mt-1">{'•'}</span>
                        <span>{objective}</span>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>

              {/* Weekly Breakdown */}
              <div className="space-y-4">
                <div className="flex items-center gap-2">
                  <Calendar className="w-5 h-5 text-primary" />
                  <h2 className="text-2xl font-bold">{'Study Breakdown'}</h2>
                </div>
                {studyPlan.weeks.map((week, index) => (
                  <Card key={index} className="bg-card border-border">
                    <CardHeader>
                      <CardTitle className="text-lg">
                        {`Block ${week.week}: ${week.focus}`}
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div>
                        <h4 className="font-semibold mb-2 text-primary">{'Topics:'}</h4>
                        <ul className="space-y-1">
                          {week.topics.map((topic, idx) => (
                            <li key={idx} className="text-muted-foreground ml-4">
                              {`• ${topic}`}
                            </li>
                          ))}
                        </ul>
                      </div>
                      <Separator />
                      <div>
                        <h4 className="font-semibold mb-2 text-primary">{'Activities:'}</h4>
                        <ul className="space-y-1">
                          {week.activities.map((activity, idx) => (
                            <li key={idx} className="text-muted-foreground ml-4">
                              {`• ${activity}`}
                            </li>
                          ))}
                        </ul>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>

              {/* Resources */}
              <Card className="bg-card border-border">
                <CardHeader>
                  <div className="flex items-center gap-2">
                    <BookOpen className="w-5 h-5 text-primary" />
                    <CardTitle>{'Recommended Resources'}</CardTitle>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {studyPlan.resources.map((resource, index) => (
                      <div key={index} className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="text-xs px-2 py-1 rounded-full bg-primary/10 text-primary">
                            {resource.type}
                          </span>
                          <span className="font-semibold">{resource.title}</span>
                        </div>
                        <p className="text-muted-foreground text-sm ml-2">
                          {resource.description}
                        </p>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* Tips */}
              <Card className="bg-card border-border">
                <CardHeader>
                  <div className="flex items-center gap-2">
                    <Lightbulb className="w-5 h-5 text-primary" />
                    <CardTitle>{'Tips for Success'}</CardTitle>
                  </div>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-2">
                    {studyPlan.tips.map((tip, index) => (
                      <li key={index} className="flex items-start gap-2">
                        <span className="text-primary mt-1">{'•'}</span>
                        <span>{tip}</span>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
