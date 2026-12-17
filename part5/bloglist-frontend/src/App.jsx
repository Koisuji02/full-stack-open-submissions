import { useState, useEffect } from 'react'
import { Routes, Route, Link, useMatch, useNavigate, Navigate } from 'react-router-dom'
import { AppBar, Box, Button, Container, Toolbar, Typography } from '@mui/material'
import blogService from './services/blogs'
import loginService from './services/login'
import BlogList from './components/BlogList'
import Blog from './components/Blog'
import BlogForm from './components/BlogForm'
import LoginForm from './components/LoginForm'
import Notification from './components/Notification'

const App = () => {
  const [blogs, setBlogs] = useState([])
  const [user, setUser] = useState(null)
  const [notification, setNotification] = useState(null)
  const navigate = useNavigate()

  useEffect(() => {
    blogService.getAll().then((initialBlogs) => {
      setBlogs(initialBlogs)
    })
  }, [])

  useEffect(() => {
    const loggedUserJSON = window.localStorage.getItem('loggedBlogappUser')
    if (loggedUserJSON) {
      const loggedUser = JSON.parse(loggedUserJSON)
      setUser(loggedUser)
      blogService.setToken(loggedUser.token)
    }
  }, [])

  const showNotification = (message, type = 'success') => {
    setNotification({ message, type })
    setTimeout(() => {
      setNotification(null)
    }, 5000)
  }

  const handleLogin = async (credentials) => {
    try {
      const loggedUser = await loginService.login(credentials)
      window.localStorage.setItem('loggedBlogappUser', JSON.stringify(loggedUser))
      blogService.setToken(loggedUser.token)
      setUser(loggedUser)
      showNotification(`Welcome back, ${loggedUser.name || loggedUser.username}!`, 'success')
      return true
    } catch {
      showNotification('wrong username or password', 'error')
      return false
    }
  }

  const handleLogout = () => {
    window.localStorage.removeItem('loggedBlogappUser')
    blogService.setToken(null)
    setUser(null)
    navigate('/')
  }

  const createBlog = async (blogObject) => {
    try {
      const created = await blogService.create(blogObject)
      const enriched = {
        ...created,
        user: {
          id: created.user?.id || created.user,
          username: user.username,
          name: user.name,
        },
      }
      setBlogs((prev) => prev.concat(enriched))
      showNotification(`a new blog ${created.title} by ${created.author} added`, 'success')
      return true
    } catch {
      showNotification('failed to create blog', 'error')
      return false
    }
  }

  const handleLike = async (blog) => {
    try {
      const updatedPayload = {
        title: blog.title,
        author: blog.author,
        url: blog.url,
        likes: blog.likes + 1,
        user: blog.user?.id || blog.user,
      }
      const returnedBlog = await blogService.update(blog.id, updatedPayload)
      const merged = {
        ...returnedBlog,
        user: blog.user,
      }
      setBlogs((prev) => prev.map((b) => (b.id === blog.id ? merged : b)))
    } catch {
      showNotification('failed to like blog', 'error')
    }
  }

  const handleDelete = async (blog) => {
    const ok = window.confirm(`Remove blog ${blog.title} by ${blog.author}?`)
    if (!ok) return false

    try {
      await blogService.remove(blog.id)
      setBlogs((prev) => prev.filter((b) => b.id !== blog.id))
      showNotification(`removed ${blog.title}`, 'success')
      return true
    } catch {
      showNotification('failed to remove blog', 'error')
      return false
    }
  }

  const match = useMatch('/blogs/:id')
  const matchedBlog = match ? blogs.find((b) => b.id === match.params.id) : null

  const navBtnStyle = { '&:hover': { bgcolor: 'rgba(255,255,255,0.2)' } }

  return (
    <Container>
      <AppBar position="static" sx={{ mb: 2 }}>
        <Toolbar>
          <Button color="inherit" component={Link} to="/" sx={navBtnStyle}>
            blogs
          </Button>
          {user && (
            <Button color="inherit" component={Link} to="/create" sx={navBtnStyle}>
              create new
            </Button>
          )}
          <Box sx={{ flexGrow: 1 }} />
          {user ? (
            <>
              <Typography variant="body2" sx={{ mr: 2 }}>
                {user.name} logged in
              </Typography>
              <Button color="inherit" onClick={handleLogout} sx={navBtnStyle}>
                logout
              </Button>
            </>
          ) : (
            <Button color="inherit" component={Link} to="/login" sx={navBtnStyle}>
              login
            </Button>
          )}
        </Toolbar>
      </AppBar>

      <Notification notification={notification} />

      <Routes>
        <Route path="/" element={<BlogList blogs={blogs} />} />
        <Route
          path="/blogs/:id"
          element={
            <Blog
              blog={matchedBlog}
              currentUser={user}
              handleLike={handleLike}
              handleDelete={handleDelete}
            />
          }
        />
        <Route
          path="/create"
          element={user ? <BlogForm createBlog={createBlog} /> : <Navigate replace to="/login" />}
        />
        <Route
          path="/login"
          element={user ? <Navigate replace to="/" /> : <LoginForm onLogin={handleLogin} />}
        />
      </Routes>
    </Container>
  )
}

export default App