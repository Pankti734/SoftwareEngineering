import { useEffect, useState } from 'react'
import { Alert, Box, Card, CardContent, Chip, Stack, Typography } from '@mui/material'

import { api } from '../lib/api'

type Booking = {
  _id: string
  booking_ref: string
  status: 'confirmed' | 'cancelled' | 'completed'
  service_type: string
  source: string
  destination: string
  travel_date: string
  total_cost: number
  created_at: string
  passengers: Array<{ name: string; age: number; id_number: string }>
}

export function BookingsPage() {
  const [bookings, setBookings] = useState<Booking[]>([])
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    api
      .get('/bookings')
      .then((res) => setBookings(res.data?.bookings ?? []))
      .catch((err) => setError(err?.response?.data?.detail ?? 'Failed to load bookings.'))
  }, [])

  return (
    <Stack spacing={2.5}>
      <BoxHeader />
      {error && <Alert severity="error">{error}</Alert>}

      <Box
        sx={{
          display: 'grid',
          gap: 2,
          gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' },
        }}
      >
        {bookings.map((b) => (
          <Card key={b._id} sx={{ height: '100%' }}>
            <CardContent>
              <Stack direction="row" justifyContent="space-between" alignItems="flex-start" gap={2}>
                <Stack spacing={0.2}>
                  <Typography sx={{ fontWeight: 900 }}>
                    {b.source} → {b.destination}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Ref: <strong>{b.booking_ref}</strong> • {b.travel_date}
                  </Typography>
                </Stack>
                <Chip label={b.status} color={b.status === 'confirmed' ? 'success' : 'default'} variant="outlined" />
              </Stack>

              <Stack direction="row" justifyContent="space-between" sx={{ mt: 2 }}>
                <Typography variant="body2" color="text.secondary">
                  Passengers: {b.passengers?.length ?? 0}
                </Typography>
                <Typography sx={{ fontWeight: 900 }}>₹{Math.round(b.total_cost)}</Typography>
              </Stack>
            </CardContent>
          </Card>
        ))}
      </Box>

      {!error && bookings.length === 0 && (
        <Alert severity="info">No bookings yet. Go to Search and create your first booking.</Alert>
      )}
    </Stack>
  )
}

function BoxHeader() {
  return (
    <Stack spacing={0.5}>
      <Typography variant="h4" sx={{ fontWeight: 900, letterSpacing: -0.4 }}>
        My bookings
      </Typography>
      <Typography color="text.secondary">View current and past bookings (stored in MongoDB).</Typography>
    </Stack>
  )
}

