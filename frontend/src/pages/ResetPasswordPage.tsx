import React, { useMemo, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { Alert, Box, Button, Card, CardContent, CircularProgress, Stack, TextField, Typography } from '@mui/material'

import { api } from '../lib/api'

export function ResetPasswordPage() {
  const location = useLocation()
  const navigate = useNavigate()

  const initialIdentifier = useMemo(() => (location.state as any)?.identifier ?? '', [location.state])

  const [identifier, setIdentifier] = useState(initialIdentifier)
  const [otp, setOtp] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setSuccess(null)
    setLoading(true)
    try {
      const res = await api.post('/auth/reset-password', {
        identifier,
        otp,
        new_password: newPassword,
      })
      setSuccess(res.data?.message ?? 'Password reset.')
      setTimeout(() => navigate('/login'), 700)
    } catch (err: any) {
      setError(err?.response?.data?.detail ?? 'Reset failed.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Card sx={{ maxWidth: 560, mx: 'auto' }}>
      <CardContent>
        <Stack spacing={2}>
          <Box>
            <Typography variant="h5" sx={{ fontWeight: 800 }}>
              Reset password
            </Typography>
            <Typography color="text.secondary">Enter the OTP and set a new password.</Typography>
          </Box>

          {error && <Alert severity="error">{error}</Alert>}
          {success && <Alert severity="success">{success}</Alert>}

          <Box component="form" onSubmit={onSubmit}>
            <Stack spacing={2}>
              <TextField label="Email or Mobile" value={identifier} onChange={(e) => setIdentifier(e.target.value)} required fullWidth />
              <TextField label="OTP" value={otp} onChange={(e) => setOtp(e.target.value)} required fullWidth />
              <TextField label="New password" type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} required fullWidth />
              <Button type="submit" variant="contained" size="large" disabled={loading}>
                {loading ? <CircularProgress size={22} color="inherit" /> : 'Reset password'}
              </Button>
            </Stack>
          </Box>
        </Stack>
      </CardContent>
    </Card>
  )
}

