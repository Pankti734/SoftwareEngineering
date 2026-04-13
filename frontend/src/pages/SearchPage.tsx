import React, { useMemo, useState } from 'react'
import {
  Alert,
  Box,
  Button,
  Card,
  CardActions,
  CardContent,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  FormControl,
  InputLabel,
  MenuItem,
  Select,
  Stack,
  TextField,
  Typography,
} from '@mui/material'

import { api } from '../lib/api'

type TravelOption = {
  option_id: string
  service_type: string
  source: string
  destination: string
  travel_date: string
  provider: string
  base_cost: number
  taxes: number
  service_charges: number
  rating: number
  duration_minutes: number
}

type Passenger = { name: string; age: number; id_number: string }

export function SearchPage() {
  const [serviceType, setServiceType] = useState('flight')
  const [source, setSource] = useState('Ahmedabad')
  const [destination, setDestination] = useState('Mumbai')
  const [travelDate, setTravelDate] = useState(() => new Date().toISOString().slice(0, 10))
  const [passengersCount, setPassengersCount] = useState(1)

  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [results, setResults] = useState<TravelOption[]>([])

  const [selected, setSelected] = useState<TravelOption | null>(null)

  const onSearch = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setLoading(true)
    try {
      const res = await api.get('/travel/search', {
        params: {
          service_type: serviceType,
          source,
          destination,
          travel_date: travelDate,
          passengers: passengersCount,
        },
      })
      setResults(res.data?.results ?? [])
    } catch (err: any) {
      setError(err?.response?.data?.detail ?? 'Search failed.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Stack spacing={2.5}>
      <Box>
        <Typography variant="h4" sx={{ fontWeight: 900, letterSpacing: -0.4 }}>
          Search travel services
        </Typography>
        <Typography color="text.secondary">
          Demo search results (mock) to complete booking flow as per SRS.
        </Typography>
      </Box>

      <Card>
        <CardContent>
          <Box component="form" onSubmit={onSearch}>
            <Box
              sx={{
                display: 'grid',
                gap: 2,
                gridTemplateColumns: { xs: '1fr', md: 'repeat(12, 1fr)' },
              }}
            >
              <Box sx={{ gridColumn: { xs: '1 / -1', md: 'span 3' } }}>
                <FormControl fullWidth>
                  <InputLabel>Service</InputLabel>
                  <Select label="Service" value={serviceType} onChange={(e) => setServiceType(e.target.value)}>
                    <MenuItem value="flight">Flight</MenuItem>
                    <MenuItem value="hotel">Hotel</MenuItem>
                    <MenuItem value="bus">Bus</MenuItem>
                    <MenuItem value="train">Train</MenuItem>
                    <MenuItem value="cab">Cab</MenuItem>
                    <MenuItem value="package">Package</MenuItem>
                  </Select>
                </FormControl>
              </Box>
              <Box sx={{ gridColumn: { xs: '1 / -1', md: 'span 3' } }}>
                <TextField label="Source" value={source} onChange={(e) => setSource(e.target.value)} fullWidth />
              </Box>
              <Box sx={{ gridColumn: { xs: '1 / -1', md: 'span 3' } }}>
                <TextField label="Destination" value={destination} onChange={(e) => setDestination(e.target.value)} fullWidth />
              </Box>
              <Box sx={{ gridColumn: { xs: '1 / -1', md: 'span 2' } }}>
                <TextField
                  label="Travel date"
                  type="date"
                  value={travelDate}
                  onChange={(e) => setTravelDate(e.target.value)}
                  InputLabelProps={{ shrink: true }}
                  fullWidth
                />
              </Box>
              <Box sx={{ gridColumn: { xs: '1 / -1', md: 'span 1' } }}>
                <TextField
                  label="Pax"
                  type="number"
                  value={passengersCount}
                  onChange={(e) => setPassengersCount(Math.max(1, Math.min(9, Number(e.target.value) || 1)))}
                  inputProps={{ min: 1, max: 9 }}
                  fullWidth
                />
              </Box>
            </Box>

            <Stack direction="row" justifyContent="flex-end" sx={{ mt: 2 }}>
              <Button type="submit" variant="contained" disabled={loading}>
                {loading ? 'Searching…' : 'Search'}
              </Button>
            </Stack>
          </Box>
        </CardContent>
      </Card>

      {error && <Alert severity="error">{error}</Alert>}

      <Box
        sx={{
          display: 'grid',
          gap: 2,
          gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' },
        }}
      >
        {results.map((r) => (
          <Card key={r.option_id} sx={{ height: '100%' }}>
            <CardContent>
              <Stack direction="row" justifyContent="space-between" alignItems="flex-start" gap={2}>
                <Box>
                  <Typography sx={{ fontWeight: 800 }}>
                    {r.source} → {r.destination}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {r.provider} • {r.travel_date}
                  </Typography>
                </Box>
                <Chip label={`${r.rating}★`} variant="outlined" />
              </Stack>
              <Divider sx={{ my: 1.5 }} />
              <Stack direction="row" justifyContent="space-between" alignItems="baseline">
                <Typography variant="body2" color="text.secondary">
                  Duration: {r.duration_minutes} mins
                </Typography>
                <Typography variant="h6" sx={{ fontWeight: 900 }}>
                  ₹{Math.round(r.base_cost + r.taxes + r.service_charges)}
                </Typography>
              </Stack>
            </CardContent>
            <CardActions sx={{ justifyContent: 'flex-end', px: 2, pb: 2 }}>
              <Button variant="contained" onClick={() => setSelected(r)}>
                Book
              </Button>
            </CardActions>
          </Card>
        ))}
      </Box>

      <BookingDialog
        open={!!selected}
        option={selected}
        passengersCount={passengersCount}
        onClose={() => setSelected(null)}
      />
    </Stack>
  )
}

function BookingDialog({
  open,
  option,
  passengersCount,
  onClose,
}: {
  open: boolean
  option: TravelOption | null
  passengersCount: number
  onClose: () => void
}) {
  const [passengers, setPassengers] = useState<Passenger[]>([])
  const [acceptTerms, setAcceptTerms] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  const totalCost = useMemo(() => {
    if (!option) return 0
    return option.base_cost + option.taxes + option.service_charges
  }, [option])

  React.useEffect(() => {
    if (!open || !option) return
    setError(null)
    setSuccess(null)
    setSaving(false)
    setAcceptTerms(true)
    setPassengers(Array.from({ length: passengersCount }).map(() => ({ name: '', age: 18, id_number: '' })))
  }, [open, option, passengersCount])

  const updatePassenger = (idx: number, patch: Partial<Passenger>) => {
    setPassengers((prev) => prev.map((p, i) => (i === idx ? { ...p, ...patch } : p)))
  }

  const onConfirm = async () => {
    if (!option) return
    setError(null)
    setSuccess(null)
    if (!acceptTerms) {
      setError('You must accept the terms before confirming.')
      return
    }
    if (passengers.some((p) => !p.name || !p.id_number)) {
      setError('Please fill passenger name and ID number for all passengers.')
      return
    }

    setSaving(true)
    try {
      const res = await api.post('/bookings', {
        service_type: option.service_type,
        source: option.source,
        destination: option.destination,
        travel_date: option.travel_date,
        passengers,
        base_cost: option.base_cost,
        taxes: option.taxes,
        service_charges: option.service_charges,
        accept_terms: acceptTerms,
      })
      setSuccess(`Booking confirmed. Ref: ${res.data?.booking?.booking_ref ?? '—'}`)
    } catch (err: any) {
      setError(err?.response?.data?.detail ?? 'Booking failed.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
      <DialogTitle>Confirm booking</DialogTitle>
      <DialogContent dividers>
        {!option ? (
          <Typography>Loading…</Typography>
        ) : (
          <Stack spacing={2}>
            <Box>
              <Typography sx={{ fontWeight: 800 }}>
                {option.source} → {option.destination}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {option.provider} • {option.travel_date}
              </Typography>
            </Box>

            <Card variant="outlined">
              <CardContent>
                <Stack direction={{ xs: 'column', sm: 'row' }} justifyContent="space-between" spacing={1}>
                  <Box>
                    <Typography variant="body2" color="text.secondary">
                      Base cost
                    </Typography>
                    <Typography sx={{ fontWeight: 800 }}>₹{Math.round(option.base_cost)}</Typography>
                  </Box>
                  <Box>
                    <Typography variant="body2" color="text.secondary">
                      Taxes
                    </Typography>
                    <Typography sx={{ fontWeight: 800 }}>₹{Math.round(option.taxes)}</Typography>
                  </Box>
                  <Box>
                    <Typography variant="body2" color="text.secondary">
                      Service charges
                    </Typography>
                    <Typography sx={{ fontWeight: 800 }}>₹{Math.round(option.service_charges)}</Typography>
                  </Box>
                  <Box>
                    <Typography variant="body2" color="text.secondary">
                      Total
                    </Typography>
                    <Typography sx={{ fontWeight: 900, fontSize: 18 }}>₹{Math.round(totalCost)}</Typography>
                  </Box>
                </Stack>
              </CardContent>
            </Card>

            <Stack spacing={2}>
              <Typography sx={{ fontWeight: 800 }}>Passenger details</Typography>
              <Stack spacing={2}>
                {passengers.map((p, idx) => (
                  <Card variant="outlined" key={idx}>
                    <CardContent>
                      <Typography sx={{ fontWeight: 700, mb: 1 }}>Passenger {idx + 1}</Typography>
                      <Box
                        sx={{
                          display: 'grid',
                          gap: 2,
                          gridTemplateColumns: { xs: '1fr', md: '5fr 3fr 4fr' },
                        }}
                      >
                        <TextField
                          label="Name"
                          value={p.name}
                          onChange={(e) => updatePassenger(idx, { name: e.target.value })}
                          fullWidth
                        />
                        <TextField
                          label="Age"
                          type="number"
                          value={p.age}
                          onChange={(e) => updatePassenger(idx, { age: Number(e.target.value) || 0 })}
                          fullWidth
                        />
                        <TextField
                          label="ID number"
                          value={p.id_number}
                          onChange={(e) => updatePassenger(idx, { id_number: e.target.value })}
                          fullWidth
                        />
                      </Box>
                    </CardContent>
                  </Card>
                ))}
              </Stack>
            </Stack>

            <Divider />
            <Button
              variant={acceptTerms ? 'contained' : 'outlined'}
              color={acceptTerms ? 'secondary' : 'inherit'}
              onClick={() => setAcceptTerms((v) => !v)}
            >
              {acceptTerms ? 'Terms accepted' : 'Accept terms & conditions'}
            </Button>

            {error && <Alert severity="error">{error}</Alert>}
            {success && <Alert severity="success">{success}</Alert>}
          </Stack>
        )}
      </DialogContent>
      <DialogActions sx={{ p: 2 }}>
        <Button onClick={onClose}>Close</Button>
        <Button onClick={onConfirm} variant="contained" disabled={!option || saving}>
          {saving ? 'Confirming…' : 'Confirm booking'}
        </Button>
      </DialogActions>
    </Dialog>
  )
}

