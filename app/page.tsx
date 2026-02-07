import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Brain, Zap, Target, BookOpen, GraduationCap, Sparkles } from 'lucide-react'

export default function HomePage() {
  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-primary">
              <Sparkles className="w-6 h-6 text-primary-foreground" />
            </div>
            <span className="text-2xl font-bold text-foreground">StudySpark</span>
          </div>
          <nav className="flex items-center gap-4">
            <Link href="/study-plan">
              <Button variant="ghost" className="bg-transparent">Study Plans</Button>
            </Link>
            <Link href="/quiz">
              <Button variant="ghost" className="bg-transparent">Quiz Cards</Button>
            </Link>
            <Link href="/dashboard">
              <Button variant="ghost" className="bg-transparent">Dashboard</Button>
            </Link>
            <Link href="/account">
              <Button variant="ghost" className="bg-transparent">Account</Button>
            </Link>
            <Link href="/login">
              <Button variant="ghost" className="bg-transparent">Login</Button>
            </Link>
            <Link href="/signup">
              <Button variant="ghost" className="bg-transparent">Sign Up</Button>
            </Link>
          </nav>
        </div>
      </header>

      {/* Hero Section */}
      <section className="container mx-auto px-4 py-20 md:py-32">
        <div className="max-w-4xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary mb-6">
            <Brain className="w-4 h-4" />
            <span className="text-sm font-medium">{'AI-Powered Learning'}</span>
          </div>
          <h1 className="text-5xl md:text-6xl lg:text-7xl font-bold text-foreground mb-6 text-balance">
            {'Transform Your Learning with AI'}
          </h1>
          <p className="text-xl text-muted-foreground mb-12 text-pretty max-w-2xl mx-auto">
            {'Generate personalized study plans and interactive quiz cards powered by advanced AI. Master any subject faster and more effectively.'}
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link href="/study-plan">
              <Button size="lg" className="w-full sm:w-auto">
                <Target className="w-5 h-5 mr-2" />
                {'Create Study Plan'}
              </Button>
            </Link>
            <Link href="/quiz">
              <Button size="lg" variant="outline" className="w-full sm:w-auto bg-transparent">
                <Zap className="w-5 h-5 mr-2" />
                {'Generate Quiz Cards'}
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="container mx-auto px-4 py-20">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
              {'Everything You Need to Succeed'}
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              {'Powerful features designed to accelerate your learning journey'}
            </p>
          </div>
          
          <div className="grid md:grid-cols-2 gap-6">
            <Card className="bg-card border-border">
              <CardHeader>
                <div className="flex items-center justify-center w-12 h-12 rounded-lg bg-primary/10 mb-4">
                  <BookOpen className="w-6 h-6 text-primary" />
                </div>
                <CardTitle className="text-2xl">{'Personalized Study Plans'}</CardTitle>
                <CardDescription className="text-base">
                  {'Get custom learning roadmaps tailored to your topic, duration, and skill level'}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2 text-muted-foreground">
                  <li className="flex items-start gap-2">
                    <span className="text-primary mt-1">{'•'}</span>
                    <span>{'Weekly breakdown with specific topics'}</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-primary mt-1">{'•'}</span>
                    <span>{'Curated resources and learning materials'}</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-primary mt-1">{'•'}</span>
                    <span>{'Clear objectives and milestones'}</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-primary mt-1">{'•'}</span>
                    <span>{'Adaptive difficulty levels'}</span>
                  </li>
                </ul>
              </CardContent>
            </Card>

            <Card className="bg-card border-border">
              <CardHeader>
                <div className="flex items-center justify-center w-12 h-12 rounded-lg bg-primary/10 mb-4">
                  <GraduationCap className="w-6 h-6 text-primary" />
                </div>
                <CardTitle className="text-2xl">{'Interactive Quiz Cards'}</CardTitle>
                <CardDescription className="text-base">
                  {'Test your knowledge with AI-generated multiple-choice questions'}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2 text-muted-foreground">
                  <li className="flex items-start gap-2">
                    <span className="text-primary mt-1">{'•'}</span>
                    <span>{'Engaging multiple-choice questions'}</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-primary mt-1">{'•'}</span>
                    <span>{'Instant feedback and explanations'}</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-primary mt-1">{'•'}</span>
                    <span>{'Track your progress and scores'}</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-primary mt-1">{'•'}</span>
                    <span>{'Customizable difficulty and quantity'}</span>
                  </li>
                </ul>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="container mx-auto px-4 py-20">
        <Card className="bg-primary/5 border-primary/20 max-w-4xl mx-auto">
          <CardHeader className="text-center">
            <CardTitle className="text-3xl md:text-4xl mb-4">
              {'Ready to Supercharge Your Learning?'}
            </CardTitle>
            <CardDescription className="text-lg">
              {'Join thousands of students using AI to learn smarter, not harder'}
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link href="/study-plan">
              <Button size="lg" className="w-full sm:w-auto">
                {'Get Started Now'}
              </Button>
            </Link>
          </CardContent>
        </Card>
      </section>

      {/* Footer */}
      <footer className="border-t border-border mt-20">
        <div className="container mx-auto px-4 py-8">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-primary" />
              <span className="text-sm text-muted-foreground">
                {'© 2026 StudySpark. Powered by AI.'}
              </span>
            </div>
            <div className="flex items-center gap-4">
              <Link href="/study-plan" className="text-sm text-muted-foreground hover:text-foreground">
                {'Study Plans'}
              </Link>
              <Link href="/quiz" className="text-sm text-muted-foreground hover:text-foreground">
                {'Quiz Cards'}
              </Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  )
}
