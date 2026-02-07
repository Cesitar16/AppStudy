'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Sparkles, ArrowLeft, Loader2, RefreshCw, Save, LogOut } from 'lucide-react'
import { useAuth } from '@/hooks/use-auth'
import { useLanguage } from '@/hooks/use-language'
import { xanoRequest } from '@/lib/xano/request'

export default function AccountPage() {
  const { token, user, refreshMe, logout } = useAuth()
  const { language, setLanguage } = useLanguage()
  const [name, setName] = useState<string>('')
  const [email, setEmail] = useState<string>('')
  const [loading, setLoading] = useState(false)
  const [savingProfile, setSavingProfile] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const [accountDetails, setAccountDetails] = useState<Record<string, unknown> | null>(null)
  const [teamMembers, setTeamMembers] = useState<Record<string, unknown>[]>([])
  const [eventLogs, setEventLogs] = useState<Record<string, unknown>[]>([])

  useEffect(() => {
    setName(typeof user?.name === 'string' ? user.name : '')
    setEmail(typeof user?.email === 'string' ? user.email : '')
  }, [user])

  const loadAccountData = async () => {
    if (!token) return
    setLoading(true)
    setError(null)
    try {
      const details = await xanoRequest<Record<string, unknown>>('members', 'account/details', {
        method: 'GET',
        token,
      })
      setAccountDetails(details ?? null)

      const members = await xanoRequest<Record<string, unknown>[]>('members', 'account/my_team_members', {
        method: 'GET',
        token,
      })
      setTeamMembers(members ?? [])

      const logs = await xanoRequest<Record<string, unknown>[]>('events', 'logs/user/my_events', {
        method: 'GET',
        token,
      })
      setEventLogs(logs ?? [])
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to load account data'
      setError(message)
    } finally {
      setLoading(false)
    }
  }

  const handleSaveProfile = async () => {
    if (!token) return
    setSavingProfile(true)
    setError(null)
    try {
      await xanoRequest<Record<string, unknown>>('members', 'user/edit_profile', {
        method: 'PATCH',
        token,
        body: { name, email },
      })
      await refreshMe()
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to update profile'
      setError(message)
    } finally {
      setSavingProfile(false)
    }
  }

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
              {'Dashboard'}
            </Button>
          </Link>
        </div>
      </header>

      <div className="container mx-auto px-4 py-12">
        <div className="max-w-5xl mx-auto space-y-8">
          {!token && (
            <Card className="bg-card border-border">
              <CardHeader>
                <CardTitle>{'Login required'}</CardTitle>
                <CardDescription>
                  {'Please login to manage account settings.'}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Link href="/login">
                  <Button>{'Go to login'}</Button>
                </Link>
              </CardContent>
            </Card>
          )}
          <Card className="bg-card border-border">
            <CardHeader>
              <CardTitle className="text-3xl">{'Account settings'}</CardTitle>
              <CardDescription className="text-base">
                {'Manage your profile and preferences.'}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="name">{'Name'}</Label>
                  <Input
                    id="name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="bg-background"
                    placeholder="Your name"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email">{'Email'}</Label>
                  <Input
                    id="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="bg-background"
                    placeholder="you@example.com"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="language">{'Language'}</Label>
                <Select value={language} onValueChange={(value) => setLanguage(value as 'es' | 'en')}>
                  <SelectTrigger id="language" className="bg-background">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="es">{'Español'}</SelectItem>
                    <SelectItem value="en">{'English'}</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {error && (
                <div className="rounded-lg border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm text-destructive">
                  {error}
                </div>
              )}

              <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                <Button
                  onClick={handleSaveProfile}
                  disabled={savingProfile || !token}
                  className="w-full md:w-auto"
                >
                  {savingProfile ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      {'Saving...'}
                    </>
                  ) : (
                    <>
                      <Save className="w-4 h-4 mr-2" />
                      {'Save profile'}
                    </>
                  )}
                </Button>
                <Button
                  variant="outline"
                  className="w-full md:w-auto bg-transparent"
                  onClick={logout}
                >
                  <LogOut className="w-4 h-4 mr-2" />
                  {'Logout'}
                </Button>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-card border-border">
            <CardHeader>
              <CardTitle>{'Account data'}</CardTitle>
              <CardDescription>
                {'These sections load sequentially to avoid too many simultaneous requests.'}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <Button
                onClick={loadAccountData}
                disabled={loading || !token}
                variant="outline"
                className="bg-transparent"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    {'Loading'}
                  </>
                ) : (
                  <>
                    <RefreshCw className="w-4 h-4 mr-2" />
                    {'Load account data'}
                  </>
                )}
              </Button>

              <div className="grid gap-6 lg:grid-cols-3">
                <div className="rounded-lg border border-border p-4">
                  <div className="text-sm font-semibold mb-2">{'Account details'}</div>
                  {accountDetails ? (
                    <pre className="text-xs text-muted-foreground whitespace-pre-wrap">
                      {JSON.stringify(accountDetails, null, 2)}
                    </pre>
                  ) : (
                    <p className="text-xs text-muted-foreground">{'No data loaded yet.'}</p>
                  )}
                </div>

                <div className="rounded-lg border border-border p-4">
                  <div className="text-sm font-semibold mb-2">{'Team members'}</div>
                  {teamMembers.length > 0 ? (
                    <pre className="text-xs text-muted-foreground whitespace-pre-wrap">
                      {JSON.stringify(teamMembers, null, 2)}
                    </pre>
                  ) : (
                    <p className="text-xs text-muted-foreground">{'No data loaded yet.'}</p>
                  )}
                </div>

                <div className="rounded-lg border border-border p-4">
                  <div className="text-sm font-semibold mb-2">{'Event logs'}</div>
                  {eventLogs.length > 0 ? (
                    <pre className="text-xs text-muted-foreground whitespace-pre-wrap">
                      {JSON.stringify(eventLogs, null, 2)}
                    </pre>
                  ) : (
                    <p className="text-xs text-muted-foreground">{'No data loaded yet.'}</p>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
