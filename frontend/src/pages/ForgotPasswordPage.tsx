import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Alert, Box, Button, Card, CardContent, CircularProgress, Stack, TextField, Typography } from '@mui/material'

import { api } from '../lib/api'

export function ForgotPasswordPage() {
  const navigate = useNavigate()
  const [identifier, setIdentifier] = useState('')
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState<string | null>(null)
  const [devOtp, setDevOtp] = useState<string | null>(null)

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setMessage(null)
    setDevOtp(null)
    setLoading(true)
    try {
      const res = await api.post('/auth/forgot-password', { identifier })
      setMessage(res.data?.message ?? 'Check your inbox for OTP.')
      if (res.data?.dev_otp) setDevOtp(String(res.data.dev_otp))
      navigate('/reset-password', { state: { identifier } })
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
              Forgot password
            </Typography>
            <Typography color="text.secondary">We’ll send an OTP to reset your password.</Typography>
          </Box>

          {message && <Alert severity="info">{message}</Alert>}
          {devOtp && (
            <Alert severity="info">
              Dev OTP (demo only): <strong>{devOtp}</strong>
            </Alert>
          )}

          <Box component="form" onSubmit={onSubmit}>
            <Stack spacing={2}>
              <TextField
                label="Email or Mobile"
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                required
                fullWidth
              />
              <Button type="submit" variant="contained" size="large" disabled={loading}>
                {loading ? <CircularProgress size={22} color="inherit" /> : 'Send OTP'}
              </Button>
            </Stack>
          </Box>
        </Stack>
      </CardContent>
    </Card>
  )
}

