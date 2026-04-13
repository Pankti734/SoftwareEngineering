// import React, { useState } from 'react'
// import { useNavigate } from 'react-router-dom'
// import { Alert, Box, Button, Card, CardContent, CircularProgress, Divider, Stack, TextField, Typography } from '@mui/material'

// import { api } from '../lib/api'

// export function RegisterPage() {
//   const navigate = useNavigate()

//   const [name, setName] = useState('')
//   const [email, setEmail] = useState('')
//   const [mobile, setMobile] = useState('')
//   const [password, setPassword] = useState('')
//   const [loading, setLoading] = useState(false)
//   const [error, setError] = useState<string | null>(null)
//   const [devOtp, setDevOtp] = useState<string | null>(null)

//   const onSubmit = async (e: React.FormEvent) => {
//     e.preventDefault()
//     setError(null)
//     setDevOtp(null)
//     setLoading(true)
//     try {
//       const res = await api.post('/auth/register', {
//         name: name || undefined,
//         email: email || undefined,
//         mobile: mobile || undefined,
//         password,
//       })
//       const otp = res.data?.dev_otp ? String(res.data.dev_otp) : null
//       if (otp) setDevOtp(otp)
//       sessionStorage.setItem(
//         'tripnexus_register',
//         JSON.stringify({ email, mobile, devOtp: otp, at: Date.now() }),
//       )
//       navigate('/verify-otp', { state: { email, mobile, devOtp: otp } })
//     } catch (err: any) {
//       setError(err?.response?.data?.detail ?? 'Registration failed.')
//     } finally {
//       setLoading(false)
//     }
//   }

//   return (
//     <Card sx={{ maxWidth: 640, mx: 'auto' }}>
//       <CardContent>
//         <Stack spacing={2}>
//           <Box>
//             <Typography variant="h5" sx={{ fontWeight: 800 }}>
//               Create your TripNexus account
//             </Typography>
//             <Typography color="text.secondary">
//               Register with email or mobile. Password must include letters, numbers, and at least one of: @ # $ % & !.
//             </Typography>
//           </Box>

//           {error && <Alert severity="error">{error}</Alert>}
//           {devOtp && (
//             <Alert severity="info">
//               Dev OTP (demo only): <strong>{devOtp}</strong>
//             </Alert>
//           )}

//           <Box component="form" onSubmit={onSubmit}>
//             <Stack spacing={2}>
//               <TextField label="Full name (optional)" value={name} onChange={(e) => setName(e.target.value)} fullWidth />
//               <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
//                 <TextField
//                   label="Email (optional)"
//                   value={email}
//                   onChange={(e) => setEmail(e.target.value)}
//                   type="email"
//                   fullWidth
//                 />
//                 <TextField
//                   label="Mobile (optional)"
//                   value={mobile}
//                   onChange={(e) => setMobile(e.target.value)}
//                   fullWidth
//                 />
//               </Stack>
//               <TextField
//                 label="Password"
//                 value={password}
//                 onChange={(e) => setPassword(e.target.value)}
//                 type="password"
//                 required
//                 fullWidth
//               />
//               <Button type="submit" variant="contained" size="large" disabled={loading}>
//                 {loading ? <CircularProgress size={22} color="inherit" /> : 'Create account'}
//               </Button>
//             </Stack>
//           </Box>

//           <Divider />
//           <Typography variant="body2" color="text.secondary">
//             After registering, you’ll verify your account with an OTP (valid for 5 minutes as per SRS).
//           </Typography>
//         </Stack>
//       </CardContent>
//     </Card>
//   )
// }

import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Alert, Box, Button, Card, CardContent, CircularProgress, Divider, Stack, TextField, Typography } from '@mui/material'

import { api } from '../lib/api'

export function RegisterPage() {
  const navigate = useNavigate()

  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [mobile, setMobile] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [devOtp, setDevOtp] = useState<string | null>(null)

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setDevOtp(null)
    setLoading(true)
    try {
      const res = await api.post('/auth/register', {
        name: name || undefined,
        email: email || undefined,
        mobile: mobile || undefined,
        password,
      })
      const otp = res.data?.dev_otp ? String(res.data.dev_otp) : null
      if (otp) setDevOtp(otp)
      sessionStorage.setItem(
        'tripnexus_register',
        JSON.stringify({ email, mobile, devOtp: otp, at: Date.now() }),
      )
      navigate('/verify-otp', { state: { email, mobile, devOtp: otp } })
    } catch (err: any) {
      const detail = err?.response?.data?.detail
      if (typeof detail === 'string') {
        setError(detail)
      } else if (Array.isArray(detail)) {
        setError(detail.map((d: any) => d.msg).join(', '))
      } else {
        setError('Registration failed.')
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <Card sx={{ maxWidth: 640, mx: 'auto' }}>
      <CardContent>
        <Stack spacing={2}>
          <Box>
            <Typography variant="h5" sx={{ fontWeight: 800 }}>
              Create your TripNexus account
            </Typography>
            <Typography color="text.secondary">
              Register with email or mobile. Password must include letters, numbers, and at least one of: @ # $ % & !.
            </Typography>
          </Box>

          {error && <Alert severity="error">{error}</Alert>}
          {devOtp && (
            <Alert severity="info">
              Dev OTP (demo only): <strong>{devOtp}</strong>
            </Alert>
          )}

          <Box component="form" onSubmit={onSubmit}>
            <Stack spacing={2}>
              <TextField label="Full name (optional)" value={name} onChange={(e) => setName(e.target.value)} fullWidth />
              <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
                <TextField
                  label="Email (optional)"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  type="email"
                  fullWidth
                />
                <TextField
                  label="Mobile (optional)"
                  value={mobile}
                  onChange={(e) => setMobile(e.target.value)}
                  fullWidth
                />
              </Stack>
              <TextField
                label="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                type="password"
                required
                fullWidth
              />
              <Button type="submit" variant="contained" size="large" disabled={loading}>
                {loading ? <CircularProgress size={22} color="inherit" /> : 'Create account'}
              </Button>
            </Stack>
          </Box>

          <Divider />
          <Typography variant="body2" color="text.secondary">
            After registering, you'll verify your account with an OTP (valid for 5 minutes as per SRS).
          </Typography>
        </Stack>
      </CardContent>
    </Card>
  )
}