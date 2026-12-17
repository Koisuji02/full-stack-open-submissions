import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Box, Button, Paper, TextField, Typography } from '@mui/material'

const BlogForm = ({ createBlog }) => {
  const [title, setTitle] = useState('')
  const [author, setAuthor] = useState('')
  const [url, setUrl] = useState('')
  const navigate = useNavigate()

  const handleSubmit = async (event) => {
    event.preventDefault()
    const success = await createBlog({ title, author, url })
    if (success !== false) {
      setTitle('')
      setAuthor('')
      setUrl('')
      navigate('/')
    }
  }

  return (
    <Paper elevation={2} sx={{ p: 3, maxWidth: 480, mt: 3 }}>
      <Typography variant="h5" gutterBottom>
        create new
      </Typography>
      <Box component="form" onSubmit={handleSubmit} sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
        <TextField
          label="title"
          placeholder="write blog title here"
          value={title}
          onChange={({ target }) => setTitle(target.value)}
          fullWidth
        />
        <TextField
          label="author"
          placeholder="write blog author here"
          value={author}
          onChange={({ target }) => setAuthor(target.value)}
          fullWidth
        />
        <TextField
          label="url"
          placeholder="write blog url here"
          value={url}
          onChange={({ target }) => setUrl(target.value)}
          fullWidth
        />
        <Button type="submit" variant="contained">
          create
        </Button>
      </Box>
    </Paper>
  )
}

export default BlogForm