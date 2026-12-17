const Notification = ({ notification }) => {
  if (!notification || !notification.message) {
    return null
  }

  const isError = notification.type === 'error'
  const style = {
    color: isError ? '#b91c1c' : '#15803d',
    background: isError ? '#fef2f2' : '#f0fdf4',
    fontSize: '18px',
    borderStyle: 'solid',
    borderColor: isError ? '#ef4444' : '#22c55e',
    borderRadius: '5px',
    padding: '10px',
    marginBottom: '12px',
  }

  return (
    <div style={style}>
      {notification.message}
    </div>
  )
}

export default Notification