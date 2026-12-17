import { useNavigate } from 'react-router-dom'
import {
  Button,
  Card,
  CardActions,
  CardContent,
  Link as MuiLink,
  Typography,
} from '@mui/material'

const Blog = ({ blog, currentUser, handleLike, handleDelete }) => {
  const navigate = useNavigate()

  if (!blog) {
    return null
  }

  const isAuthenticated = Boolean(currentUser)
  const canDelete =
    isAuthenticated &&
    blog.user &&
    blog.user.username === currentUser.username

  const onDeleteClick = async () => {
    const deleted = await handleDelete(blog)
    if (deleted !== false) {
      navigate('/')
    }
  }

  return (
    <Card variant="outlined" sx={{ mt: 3, maxWidth: 640 }} className="blog">
      <CardContent>
        <Typography variant="h5" component="h2" gutterBottom>
          {blog.title}
        </Typography>
        <Typography variant="subtitle1" color="text.secondary" gutterBottom>
          by {blog.author}
        </Typography>
        <Typography variant="body1" sx={{ mb: 1 }}>
          <MuiLink href={blog.url} target="_blank" rel="noreferrer">
            {blog.url}
          </MuiLink>
        </Typography>
        <Typography variant="body1" sx={{ mb: 1 }}>
          likes {blog.likes}
        </Typography>
        <Typography variant="body2" color="text.secondary">
          added by {blog.user?.name || blog.user?.username}
        </Typography>
      </CardContent>
      {isAuthenticated && (
        <CardActions sx={{ px: 2, pb: 2 }}>
          <Button variant="contained" size="small" onClick={() => handleLike(blog)}>
            like
          </Button>
          {canDelete && (
            <Button
              variant="outlined"
              color="error"
              size="small"
              onClick={onDeleteClick}
            >
              remove
            </Button>
          )}
        </CardActions>
      )}
    </Card>
  )
}

export default Blog