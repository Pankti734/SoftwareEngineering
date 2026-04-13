import React from 'react'
import { Link as RouterLink } from 'react-router-dom'
import { Box, Button, Card, CardContent, Stack, Typography } from '@mui/material'
import TravelExploreIcon from '@mui/icons-material/TravelExplore'
import VerifiedUserIcon from '@mui/icons-material/VerifiedUser'
import ConfirmationNumberIcon from '@mui/icons-material/ConfirmationNumber'

export function LandingPage() {
  return (
    <Box
      sx={{
        display: 'grid',
        gap: 3,
        alignItems: 'stretch',
        gridTemplateColumns: { xs: '1fr', md: '7fr 5fr' },
      }}
    >
      <Box>
        <Stack spacing={2}>
          <Typography variant="h3" sx={{ fontWeight: 800, letterSpacing: -0.5 }}>
            Global trip booking, simplified.
          </Typography>
          <Typography variant="h6" color="text.secondary">
            A clean demo implementation of the SRS modules: user registration & authentication (OTP + secure sessions),
            and booking creation with unique reference IDs.
          </Typography>
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} sx={{ pt: 1 }}>
            <Button component={RouterLink} to="/register" variant="contained" size="large">
              Create account
            </Button>
            <Button component={RouterLink} to="/login" variant="outlined" size="large">
              Login
            </Button>
          </Stack>
        </Stack>
      </Box>

      <Box>
        <Card sx={{ height: '100%' }}>
          <CardContent>
            <Typography variant="h6" sx={{ fontWeight: 700, mb: 2 }}>
              What’s included
            </Typography>
            <Stack spacing={1.5}>
              <Feature icon={<VerifiedUserIcon />} title="OTP verification" desc="Account verification + password reset OTP (demo mode shows OTP)." />
              <Feature icon={<TravelExploreIcon />} title="Travel search (mock)" desc="Search endpoints return sample results for booking flow." />
              <Feature icon={<ConfirmationNumberIcon />} title="Booking creation" desc="Passenger details + total cost + unique booking reference stored in MongoDB." />
            </Stack>
          </CardContent>
        </Card>
      </Box>
    </Box>
  )
}

function Feature({ icon, title, desc }: { icon: React.ReactNode; title: string; desc: string }) {
  return (
    <Box sx={{ display: 'flex', gap: 1.5, alignItems: 'flex-start' }}>
      <Box sx={{ mt: 0.3, color: 'primary.main' }}>{icon}</Box>
      <Box>
        <Typography sx={{ fontWeight: 700 }}>{title}</Typography>
        <Typography variant="body2" color="text.secondary">
          {desc}
        </Typography>
      </Box>
    </Box>
  )
}

