import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import Blog from './Blog'

describe('<Blog />', () => {
  const blog = {
    title: 'React patterns',
    author: 'Michael Chan',
    url: 'https://reactpatterns.com/',
    likes: 7,
    user: {
      username: 'mchan',
      name: 'Michael Chan',
    },
  }

  test('renders title and author, but not url or likes by default', () => {
    const { container } = render(<Blog blog={blog} />)

    expect(screen.getByText(/React patterns/)).toBeDefined()
    expect(screen.getByText(/Michael Chan/)).toBeDefined()
    expect(screen.queryByText('https://reactpatterns.com/')).toBeNull()
    expect(screen.queryByText(/likes 7/)).toBeNull()
    expect(container.querySelector('.blog-details')).toBeNull()
  })

  test('shows url and likes when view button is clicked', async () => {
    const user = userEvent.setup()
    render(<Blog blog={blog} />)

    const viewButton = screen.getByText('view')
    await user.click(viewButton)

    expect(screen.getByText('https://reactpatterns.com/')).toBeDefined()
    expect(screen.getByText(/likes 7/)).toBeDefined()
  })

  test('calls like event handler twice when like button is clicked twice', async () => {
    const handleLike = vi.fn()
    const user = userEvent.setup()

    render(<Blog blog={blog} handleLike={handleLike} />)

    const viewButton = screen.getByText('view')
    await user.click(viewButton)

    const likeButton = screen.getByText('like')
    await user.click(likeButton)
    await user.click(likeButton)

    expect(handleLike.mock.calls).toHaveLength(2)
  })
})