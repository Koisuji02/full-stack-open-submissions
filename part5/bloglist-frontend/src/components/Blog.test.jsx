import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import Blog from './Blog'

describe('<Blog />', () => {
  const blog = {
    id: '123',
    title: 'React patterns',
    author: 'Michael Chan',
    url: 'https://reactpatterns.com/',
    likes: 7,
    user: {
      username: 'mchan',
      name: 'Michael Chan',
    },
  }

  test('shows blog info and likes to unauthenticated user, without buttons', () => {
    render(
      <MemoryRouter>
        <Blog blog={blog} currentUser={null} handleLike={vi.fn()} handleDelete={vi.fn()} />
      </MemoryRouter>
    )

    expect(screen.getByText('React patterns')).toBeDefined()
    expect(screen.getByText(/Michael Chan/)).toBeDefined()
    expect(screen.getByText('https://reactpatterns.com/')).toBeDefined()
    expect(screen.getByText(/likes 7/)).toBeDefined()
    expect(screen.queryByRole('button', { name: 'like' })).toBeNull()
    expect(screen.queryByRole('button', { name: 'remove' })).toBeNull()
  })

  test('shows only like button to authenticated user who is not the creator', () => {
    const otherUser = { username: 'other', name: 'Other User' }

    render(
      <MemoryRouter>
        <Blog blog={blog} currentUser={otherUser} handleLike={vi.fn()} handleDelete={vi.fn()} />
      </MemoryRouter>
    )

    expect(screen.getByRole('button', { name: 'like' })).toBeDefined()
    expect(screen.queryByRole('button', { name: 'remove' })).toBeNull()
  })

  test('shows both like and remove buttons to the creator', () => {
    const creator = { username: 'mchan', name: 'Michael Chan' }

    render(
      <MemoryRouter>
        <Blog blog={blog} currentUser={creator} handleLike={vi.fn()} handleDelete={vi.fn()} />
      </MemoryRouter>
    )

    expect(screen.getByRole('button', { name: 'like' })).toBeDefined()
    expect(screen.getByRole('button', { name: 'remove' })).toBeDefined()
  })
})