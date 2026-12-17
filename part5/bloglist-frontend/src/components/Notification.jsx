import { Alert } from '@mui/material'

const Notification = ({ notification }) => {
  if (!notification || !notification.message) {
    return null
  }

  const severity = notification.type === 'error' ? 'error' : 'success'

  return (
    <Alert severity={severity} sx={{ mt: 2, mb: 2 }}>
      {notification.message}
    </Alert>
  )
}

export default Notification