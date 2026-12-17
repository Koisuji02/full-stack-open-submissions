import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Box, Button, Paper, TextField, Typography } from '@mui/material'

const LoginForm = ({ onLogin }) => {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const navigate = useNavigate()

  const handleSubmit = async (event) => {
    event.preventDefault()
    const success = await onLogin({ username, password })
    if (success) {
      setUsername('')
      setPassword('')
      navigate('/')
    }
  }

  return (
    <Paper elevation={2} sx={{ p: 3, maxWidth: 420, mt: 3 }}>
      <Typography variant="h5" gutterBottom>
        log in to application
      </Typography>
      <Box component="form" onSubmit={handleSubmit} sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
        <TextField
          label="username"
          value={username}
          onChange={({ target }) => setUsername(target.value)}
          fullWidth
        />
        <TextField
          label="password"
          type="password"
          value={password}
          onChange={({ target }) => setPassword(target.value)}
          fullWidth
        />
        <Button type="submit" variant="contained">
          login
        </Button>
      </Box>
    </Paper>
  )
}

export default LoginForm