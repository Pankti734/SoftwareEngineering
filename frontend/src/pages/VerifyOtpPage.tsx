import React, { useMemo, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { Alert, Box, Button, Card, CardContent, CircularProgress, Stack, TextField, Typography } from '@mui/material'

import { api } from '../lib/api'

export function VerifyOtpPage() {
  const navigate = useNavigate()
  const location = useLocation()

  const initial = useMemo(() => {
    const st: any = location.state ?? {}
    let cached: any = {}
    try {
      cached = JSON.parse(sessionStorage.getItem('tripnexus_register') ?? '{}')
    } catch {
      cached = {}
    }
    return {
      email: st.email ?? cached.email ?? '',
      mobile: st.mobile ?? cached.mobile ?? '',
      devOtp: st.devOtp ?? cached.devOtp ?? null,
    }
  }, [location.state])

  const [email, setEmail] = useState(initial.email)
  const [mobile, setMobile] = useState(initial.mobile)
  const [otp, setOtp] = useState('')
  const [devOtp] = useState<string | null>(initial.devOtp)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setSuccess(null)
    setLoading(true)
    try {
      const res = await api.post('/auth/verify-otp', {
        email: email || undefined,
        mobile: mobile || undefined,
        otp,
        purpose: 'verify_account',
      })
      setSuccess(res.data?.message ?? 'Verified.')
      setTimeout(() => navigate('/login'), 700)
    } catch (err: any) {
      setError(err?.response?.data?.detail ?? 'OTP verification failed.')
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
              Verify OTP
            </Typography>
            <Typography color="text.secondary">
              Enter the OTP sent to your email/mobile. In demo mode, OTP is shown below.
            </Typography>
          </Box>

          {devOtp && (
            <Alert severity="info">
              Dev OTP (demo only): <strong>{devOtp}</strong>
            </Alert>
          )}
          {error && <Alert severity="error">{error}</Alert>}
          {success && <Alert severity="success">{success}</Alert>}

          <Box component="form" onSubmit={onSubmit}>
            <Stack spacing={2}>
              <TextField label="Email (if used)" value={email} onChange={(e) => setEmail(e.target.value)} type="email" fullWidth />
              <TextField label="Mobile (if used)" value={mobile} onChange={(e) => setMobile(e.target.value)} fullWidth />
              <TextField label="OTP" value={otp} onChange={(e) => setOtp(e.target.value)} required fullWidth />
              <Button type="submit" variant="contained" size="large" disabled={loading}>
                {loading ? <CircularProgress size={22} color="inherit" /> : 'Verify'}
              </Button>
            </Stack>
          </Box>
        </Stack>
      </CardContent>
    </Card>
  )
}

