import { Link, Outlet, useNavigate } from 'react-router-dom'
import {
  AppBar,
  Box,
  Button,
  Container,
  IconButton,
  Stack,
  Toolbar,
  Typography,
} from '@mui/material'
import FlightTakeoffIcon from '@mui/icons-material/FlightTakeoff'

import { useAuth } from '../lib/auth'

export function AppLayout() {
  const { isAuthenticated, logout } = useAuth()
  const navigate = useNavigate()

  const onLogout = () => {
    logout()
    navigate('/login')
  }

  return (
    <Box sx={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <AppBar position="sticky" elevation={0} sx={{ borderBottom: '1px solid', borderColor: 'divider' }}>
        <Toolbar>
          <Container maxWidth="lg" sx={{ display: 'flex', alignItems: 'center' }}>
            <IconButton component={Link} to="/" color="inherit" edge="start" sx={{ mr: 1 }}>
              <FlightTakeoffIcon />
            </IconButton>
            <Typography component={Link} to="/" color="inherit" variant="h6" sx={{ textDecoration: 'none' }}>
              TripNexus
            </Typography>
            <Box sx={{ flex: 1 }} />

            <Stack direction="row" spacing={1} alignItems="center">
              {isAuthenticated ? (
                <>
                  <Button component={Link} to="/search" color="inherit">
                    Search
                  </Button>
                  <Button component={Link} to="/bookings" color="inherit">
                    My Bookings
                  </Button>
                  <Button component={Link} to="/profile" color="inherit">
                    Profile
                  </Button>
                  <Button variant="outlined" color="inherit" onClick={onLogout}>
                    Logout
                  </Button>
                </>
              ) : (
                <>
                  <Button component={Link} to="/login" color="inherit">
                    Login
                  </Button>
                  <Button component={Link} to="/register" variant="contained" color="secondary">
                    Create account
                  </Button>
                </>
              )}
            </Stack>
          </Container>
        </Toolbar>
      </AppBar>

      <Box component="main" sx={{ flex: 1, py: { xs: 3, md: 5 } }}>
        <Container maxWidth="lg">
          <Outlet />
        </Container>
      </Box>

      <Box component="footer" sx={{ py: 3, borderTop: '1px solid', borderColor: 'divider', bgcolor: 'background.paper' }}>
        <Container maxWidth="lg">
          <Typography variant="body2" color="text.secondary">
            © {new Date().getFullYear()} TripNexus (Demo) — User Registration & Authentication + Booking Creation
          </Typography>
        </Container>
      </Box>
    </Box>
  )
}

