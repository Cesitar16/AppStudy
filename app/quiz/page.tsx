'use client'

import { useCallback, useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Sparkles, ArrowLeft, Loader2, CheckCircle2, XCircle, Trophy, Save } from 'lucide-react'
import { Progress } from '@/components/ui/progress'
import { useAuth } from '@/hooks/use-auth'
import { xanoRequest } from '@/lib/xano/request'

interface Question {
  question: string
  options: string[]
  correctAnswer: number
  explanation: string
}

interface QuizData {
  questions: Question[]
}

type StudyPlanRecord = Record<string, unknown> & {
  id?: number
  title?: string
  topic?: string
  weeks?: string[]
}

export default function QuizPage() {
  const [topic, setTopic] = useState('')
  const [numQuestions, setNumQuestions] = useState('5')
  const [difficulty, setDifficulty] = useState('Intermediate')
  const [loading, setLoading] = useState(false)
  const [quizData, setQuizData] = useState<QuizData | null>(null)
  const [currentQuestion, setCurrentQuestion] = useState(0)
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null)
  const [selectedAnswers, setSelectedAnswers] = useState<(number | null)[]>([])
  const [showExplanation, setShowExplanation] = useState(false)
  const [score, setScore] = useState(0)
  const [answeredQuestions, setAnsweredQuestions] = useState<number[]>([])
  const [saving, setSaving] = useState(false)
  const [saveError, setSaveError] = useState<string | null>(null)
  const [savedQuizId, setSavedQuizId] = useState<number | null>(null)
  const [studyPlans, setStudyPlans] = useState<StudyPlanRecord[]>([])
  const [selectedStudyPlanId, setSelectedStudyPlanId] = useState('general')
  const [selectedModuleValue, setSelectedModuleValue] = useState('general')
  const [extraContext, setExtraContext] = useState('')
  const [attemptSaved, setAttemptSaved] = useState(false)
  const [attemptId, setAttemptId] = useState<number | null>(null)
  const [attemptError, setAttemptError] = useState<string | null>(null)
  const [attemptSaving, setAttemptSaving] = useState(false)
  const [startedAt, setStartedAt] = useState<Date | null>(null)
  const { token, user } = useAuth()

  const loadStudyPlans = useCallback(async () => {
    if (!token) return
    try {
      const plans = await xanoRequest<StudyPlanRecord[]>('study', 'study_plan', {
        method: 'GET',
        token,
      })
      setStudyPlans(plans ?? [])
    } catch (error) {
      console.error('[v0] Failed to load study plans', error)
    }
  }, [token])

  useEffect(() => {
    if (!token) return
    loadStudyPlans().catch(() => undefined)
  }, [token, loadStudyPlans])

  const planOptions = useMemo(
    () => studyPlans.filter((plan) => typeof plan.id === 'number'),
    [studyPlans]
  )

  const selectedStudyPlan = useMemo(() => {
    if (selectedStudyPlanId === 'general') return null
    const id = Number(selectedStudyPlanId)
    return planOptions.find((plan) => plan.id === id) ?? null
  }, [selectedStudyPlanId, planOptions])

  const moduleOptions = useMemo(() => {
    if (!selectedStudyPlan?.weeks || selectedStudyPlan.weeks.length === 0) {
      return []
    }
    return selectedStudyPlan.weeks.map((value, index) => ({
      value: `module-${index}`,
      label: value,
    }))
  }, [selectedStudyPlan])

  const selectedModuleText = useMemo(() => {
    if (selectedModuleValue === 'general') return null
    return moduleOptions.find((option) => option.value === selectedModuleValue)?.label ?? null
  }, [selectedModuleValue, moduleOptions])

  const handleGenerate = async () => {
    if (!topic.trim()) return

    setLoading(true)
    setQuizData(null)
    setCurrentQuestion(0)
    setScore(0)
    setAnsweredQuestions([])
    setSelectedAnswers([])
    setSaveError(null)
    setSavedQuizId(null)
    setAttemptSaved(false)
    setAttemptId(null)
    setAttemptError(null)
    setStartedAt(new Date())

    try {
      const response = await fetch('/api/generate-quiz', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          topic,
          numQuestions: parseInt(numQuestions),
          difficulty,
          studyPlanTitle: selectedStudyPlan?.title ?? null,
          moduleFocus: selectedModuleText,
          extraContext: extraContext.trim() ? extraContext.trim() : null,
        }),
      })

      if (!response.ok) throw new Error('Failed to generate quiz')

      const data = await response.json()
      setQuizData(data)
    } catch (error) {
      console.error('[v0] Error:', error)
      alert('Failed to generate quiz. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const handleAnswerSelect = (index: number) => {
    if (showExplanation) return
    setSelectedAnswer(index)
  }

  const handleSubmitAnswer = () => {
    if (selectedAnswer === null || !quizData) return

    const isCorrect = selectedAnswer === quizData.questions[currentQuestion].correctAnswer
    if (isCorrect) {
      setScore(score + 1)
    }
    setAnsweredQuestions([...answeredQuestions, currentQuestion])
    setSelectedAnswers((prev) => {
      const next = [...prev]
      next[currentQuestion] = selectedAnswer
      return next
    })
    setShowExplanation(true)
  }

  const handleNextQuestion = () => {
    if (!quizData) return

    if (currentQuestion < quizData.questions.length - 1) {
      setCurrentQuestion(currentQuestion + 1)
      setSelectedAnswer(null)
      setShowExplanation(false)
    }
  }

  const handleRestart = () => {
    setQuizData(null)
    setCurrentQuestion(0)
    setSelectedAnswer(null)
    setShowExplanation(false)
    setScore(0)
    setAnsweredQuestions([])
    setSelectedAnswers([])
    setSaveError(null)
    setSavedQuizId(null)
    setAttemptSaved(false)
    setAttemptError(null)
    setAttemptSaving(false)
    setAttemptId(null)
    setStartedAt(null)
  }

  const handleSaveQuiz = async () => {
    if (!quizData || !token) return
    const userId = typeof user?.id === 'number' ? user.id : null
    if (!userId) {
      setSaveError('Missing user id. Please re-login.')
      return
    }

    setSaving(true)
    setSaveError(null)
    try {
      const quizPayload = {
        user_id: userId,
        study_plan_id: selectedStudyPlanId !== 'general' ? Number(selectedStudyPlanId) : null,
        topic,
        difficulty,
        num_questions: quizData.questions.length,
      }

      const quizRecord = await xanoRequest<Record<string, unknown>>('study', 'quiz', {
        method: 'POST',
        token,
        body: quizPayload,
      })

      const quizId = typeof quizRecord?.id === 'number' ? quizRecord.id : null
      if (!quizId) {
        throw new Error('Quiz saved but no id returned')
      }

      for (const question of quizData.questions) {
        await xanoRequest('study', 'quiz_question', {
          method: 'POST',
          token,
          body: {
            quiz_id: quizId,
            question: question.question,
            options: question.options,
            correct_answer: question.correctAnswer,
            explanation: question.explanation,
          },
          minIntervalMs: 800,
        })
      }

      setSavedQuizId(quizId)
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to save quiz'
      setSaveError(message)
    } finally {
      setSaving(false)
    }
  }

  const handleSaveAttempt = async () => {
    if (!token || !savedQuizId || !quizData) return
    const userId = typeof user?.id === 'number' ? user.id : null
    if (!userId) {
      setAttemptError('Missing user id. Please re-login.')
      return
    }

    setAttemptSaving(true)
    setAttemptError(null)
    try {
      const answers = quizData.questions.map((question, index) => {
        const selectedIndex = selectedAnswers[index]
        const selectedText =
          typeof selectedIndex === 'number'
            ? question.options[selectedIndex]
            : 'No answer'
        return `${question.question} -> ${selectedText}`
      })

      const attemptRecord = await xanoRequest<Record<string, unknown>>('study', 'quiz_attempt', {
        method: 'POST',
        token,
        body: {
          user_id: userId,
          quiz_id: savedQuizId,
          score,
          total_questions: quizData.questions.length,
          answers,
          started_at: startedAt ? startedAt.toISOString() : null,
          completed_at: new Date().toISOString(),
        },
      })

      const newAttemptId = typeof attemptRecord?.id === 'number' ? attemptRecord.id : null
      setAttemptId(newAttemptId)
      setAttemptSaved(true)
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to save attempt'
      setAttemptError(message)
    } finally {
      setAttemptSaving(false)
    }
  }

  const isQuizComplete = quizData && answeredQuestions.length === quizData.questions.length
  const currentQuestionData = quizData?.questions[currentQuestion]
  const progress = quizData ? ((currentQuestion + 1) / quizData.questions.length) * 100 : 0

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
        <div className="max-w-3xl mx-auto">
          {!quizData ? (
            /* Form Section */
            <Card className="bg-card border-border">
              <CardHeader>
                <CardTitle className="text-3xl">{'Generate Quiz Cards'}</CardTitle>
                <CardDescription className="text-base">
                  {'Test your knowledge with AI-generated multiple-choice questions'}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-2">
                  <Label htmlFor="studyPlan">{'Study Plan (optional)'}</Label>
                  <Select
                    value={selectedStudyPlanId}
                    onValueChange={(value) => {
                      setSelectedStudyPlanId(value)
                      setSelectedModuleValue('general')
                    }}
                  >
                    <SelectTrigger id="studyPlan" className="bg-background">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="general">{'General (no plan)'}</SelectItem>
                      {planOptions.map((plan) => (
                        <SelectItem key={String(plan.id)} value={String(plan.id)}>
                          {plan.title ?? plan.topic ?? `Plan ${plan.id}`}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="module">{'Module focus'}</Label>
                  <Select value={selectedModuleValue} onValueChange={setSelectedModuleValue}>
                    <SelectTrigger id="module" className="bg-background">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="general">{'General (full plan)'}</SelectItem>
                      {moduleOptions.map((moduleItem) => (
                        <SelectItem key={moduleItem.value} value={moduleItem.value}>
                          {moduleItem.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="topic">{'What topic do you want to practice?'}</Label>
                  <Input
                    id="topic"
                    placeholder="e.g., World History, JavaScript, Biology, Marketing"
                    value={topic}
                    onChange={(e) => setTopic(e.target.value)}
                    className="bg-background"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="context">{'Additional context (optional)'}</Label>
                  <Input
                    id="context"
                    placeholder="Extra notes for the AI. Not saved."
                    value={extraContext}
                    onChange={(e) => setExtraContext(e.target.value)}
                    className="bg-background"
                  />
                </div>

                <div className="grid md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="numQuestions">{'Number of Questions'}</Label>
                    <Select value={numQuestions} onValueChange={setNumQuestions}>
                      <SelectTrigger id="numQuestions" className="bg-background">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="5">{'5 questions'}</SelectItem>
                        <SelectItem value="10">{'10 questions'}</SelectItem>
                        <SelectItem value="15">{'15 questions'}</SelectItem>
                        <SelectItem value="20">{'20 questions'}</SelectItem>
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
                      {'Generate Quiz'}
                    </>
                  )}
                </Button>
              </CardContent>
            </Card>
          ) : (
            /* Results Section */
            <div className="space-y-6">
              <Card className="bg-card border-border">
                <CardContent className="pt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <div className="font-semibold">{'Save this quiz'}</div>
                    <p className="text-sm text-muted-foreground">
                      {token
                        ? 'Store the quiz and questions in Xano.'
                        : 'Login to save this quiz.'}
                    </p>
                  </div>
                  <Button
                    onClick={handleSaveQuiz}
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
                {(saveError || savedQuizId) && (
                  <CardContent className="pt-0">
                    {saveError && (
                      <div className="text-sm text-destructive">{saveError}</div>
                    )}
                    {savedQuizId && (
                      <div className="text-sm text-primary">{`Saved with ID ${savedQuizId}`}</div>
                    )}
                  </CardContent>
                )}
              </Card>

              {isQuizComplete && (
                <Card className="bg-card border-border text-center">
                  <CardHeader>
                    <div className="flex justify-center mb-4">
                      <div className="flex items-center justify-center w-20 h-20 rounded-full bg-primary/10">
                        <Trophy className="w-10 h-10 text-primary" />
                      </div>
                    </div>
                    <CardTitle className="text-3xl">{'Quiz Complete!'}</CardTitle>
                    <CardDescription className="text-lg">
                      {`You scored ${score} out of ${quizData.questions.length}`}
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="text-center">
                      <div className="text-5xl font-bold text-primary mb-2">
                        {Math.round((score / quizData.questions.length) * 100)}%
                      </div>
                      <p className="text-muted-foreground">
                        {score === quizData.questions.length
                          ? 'Perfect score! Outstanding work!'
                          : score >= quizData.questions.length * 0.7
                          ? 'Great job! Keep up the good work!'
                          : 'Good effort! Practice makes perfect!'}
                      </p>
                    </div>
                    <div className="space-y-3">
                      <Button
                        onClick={handleSaveAttempt}
                        disabled={!token || !savedQuizId || attemptSaving || attemptSaved}
                        className="w-full"
                      >
                        {attemptSaving ? (
                          <>
                            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                            {'Saving attempt...'}
                          </>
                        ) : attemptSaved ? (
                          'Attempt saved'
                        ) : (
                          'Save attempt'
                        )}
                      </Button>
                      {attemptError && (
                        <div className="text-sm text-destructive">{attemptError}</div>
                      )}
                      {attemptId && (
                        <div className="text-xs text-muted-foreground">
                          <Link href={`/quiz-attempt/${attemptId}`} className="text-primary hover:underline">
                            {'View saved attempt'}
                          </Link>
                        </div>
                      )}
                      {!savedQuizId && (
                        <div className="text-xs text-muted-foreground">
                          {'Save the quiz first to store attempts.'}
                        </div>
                      )}
                    </div>
                    <div className="flex flex-col sm:flex-row gap-4 pt-4">
                      <Button onClick={handleRestart} className="flex-1">
                        {'Generate New Quiz'}
                      </Button>
                      <Link href="/" className="flex-1">
                        <Button variant="outline" className="w-full bg-transparent">
                          {'Back to Home'}
                        </Button>
                      </Link>
                    </div>
                  </CardContent>
                </Card>
              )}

              {!isQuizComplete && (
                <>
                  {/* Progress */}
                  <Card className="bg-card border-border">
                    <CardContent className="pt-6">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-sm text-muted-foreground">
                          {`Question ${currentQuestion + 1} of ${quizData.questions.length}`}
                        </span>
                        <span className="text-sm font-medium">
                          {`Score: ${score}/${answeredQuestions.length}`}
                        </span>
                      </div>
                      <Progress value={progress} className="h-2" />
                    </CardContent>
                  </Card>

                  {/* Question Card */}
                  {currentQuestionData && (
                    <Card className="bg-card border-border">
                      <CardHeader>
                        <CardTitle className="text-xl leading-relaxed">
                          {currentQuestionData.question}
                        </CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-3">
                        {currentQuestionData.options.map((option, index) => {
                          const isSelected = selectedAnswer === index
                          const isCorrect = index === currentQuestionData.correctAnswer
                          const showResult = showExplanation

                          return (
                            <button
                              key={index}
                              onClick={() => handleAnswerSelect(index)}
                              disabled={showExplanation}
                              className={`w-full p-4 text-left rounded-lg border-2 transition-all ${
                                showResult
                                  ? isCorrect
                                    ? 'border-green-500 bg-green-500/10'
                                    : isSelected
                                    ? 'border-red-500 bg-red-500/10'
                                    : 'border-border'
                                  : isSelected
                                  ? 'border-primary bg-primary/10'
                                  : 'border-border hover:border-primary/50'
                              }`}
                            >
                              <div className="flex items-center justify-between">
                                <span>{option}</span>
                                {showResult && isCorrect && (
                                  <CheckCircle2 className="w-5 h-5 text-green-500" />
                                )}
                                {showResult && isSelected && !isCorrect && (
                                  <XCircle className="w-5 h-5 text-red-500" />
                                )}
                              </div>
                            </button>
                          )
                        })}

                        {showExplanation && (
                          <div className="mt-6 p-4 rounded-lg bg-primary/5 border border-primary/20">
                            <h4 className="font-semibold mb-2 text-primary">{'Explanation:'}</h4>
                            <p className="text-muted-foreground">{currentQuestionData.explanation}</p>
                          </div>
                        )}

                        <div className="flex gap-4 pt-4">
                          {!showExplanation ? (
                            <Button
                              onClick={handleSubmitAnswer}
                              disabled={selectedAnswer === null}
                              className="flex-1"
                            >
                              {'Submit Answer'}
                            </Button>
                          ) : (
                            <Button onClick={handleNextQuestion} className="flex-1">
                              {currentQuestion < quizData.questions.length - 1
                                ? 'Next Question'
                                : 'View Results'}
                            </Button>
                          )}
                        </div>
                      </CardContent>
                    </Card>
                  )}
                </>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
