import React, { useEffect, useState } from 'react'
import { Alert, Box, Button, Card, CardContent, CircularProgress, Stack, TextField, Typography } from '@mui/material'

import { api } from '../lib/api'
import { useAuth } from '../lib/auth'

export function ProfilePage() {
  const { me, refreshMe } = useAuth()
  const [name, setName] = useState('')
  const [prefs, setPrefs] = useState('{}')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)

  useEffect(() => {
    refreshMe().catch(() => null)
  }, [])

  useEffect(() => {
    if (!me) return
    setName(me.name ?? '')
    setPrefs(JSON.stringify(me.travel_preferences ?? {}, null, 2))
  }, [me])

  const onSave = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setSuccess(null)
    setSaving(true)
    try {
      const travel_preferences = JSON.parse(prefs || '{}')
      await api.put('/users/me', { name: name || undefined, travel_preferences })
      await refreshMe()
      setSuccess('Profile updated.')
    } catch (err: any) {
      setError(err?.response?.data?.detail ?? err?.message ?? 'Update failed.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <Stack spacing={2.5}>
      <Stack spacing={0.5}>
        <Typography variant="h4" sx={{ fontWeight: 900, letterSpacing: -0.4 }}>
          Profile
        </Typography>
        <Typography color="text.secondary">Manage your personal profile information and travel preferences.</Typography>
      </Stack>

      <Card sx={{ maxWidth: 760 }}>
        <CardContent>
          {!me ? (
            <Stack direction="row" spacing={1.5} alignItems="center">
              <CircularProgress size={20} />
              <Typography color="text.secondary">Loading…</Typography>
            </Stack>
          ) : (
            <Stack spacing={2}>
              <Typography variant="body2" color="text.secondary">
                Account: <strong>{me.email ?? me.mobile}</strong> • Verified: <strong>{String(me.is_verified)}</strong>
              </Typography>

              {error && <Alert severity="error">{error}</Alert>}
              {success && <Alert severity="success">{success}</Alert>}

              <Box component="form" onSubmit={onSave}>
                <Stack spacing={2}>
                  <TextField label="Full name" value={name} onChange={(e) => setName(e.target.value)} fullWidth />
                  <TextField
                    label="Travel preferences (JSON)"
                    value={prefs}
                    onChange={(e) => setPrefs(e.target.value)}
                    fullWidth
                    multiline
                    minRows={6}
                    sx={{ '& textarea': { fontFamily: 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace' } }}
                  />
                  <Stack direction="row" justifyContent="flex-end">
                    <Button type="submit" variant="contained" disabled={saving}>
                      {saving ? 'Saving…' : 'Save'}
                    </Button>
                  </Stack>
                </Stack>
              </Box>
            </Stack>
          )}
        </CardContent>
      </Card>
    </Stack>
  )
}

