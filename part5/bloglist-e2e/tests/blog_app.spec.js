const { test, expect, beforeEach, describe } = require('@playwright/test')
const { loginWith, createBlog } = require('./helper')

describe('Blog app', () => {
  beforeEach(async ({ page, request }) => {
    await request.post('/api/testing/reset')
    await request.post('/api/users', {
      data: {
        name: 'Matti Luukkainen',
        username: 'mluukkai',
        password: 'salainen',
      },
    })

    await page.goto('/')
  })

  test('Login form is shown', async ({ page }) => {
    await expect(page.getByText('log in to application')).toBeVisible()
    await expect(page.getByLabel('username')).toBeVisible()
    await expect(page.getByLabel('password')).toBeVisible()
    await expect(page.getByRole('button', { name: 'login' })).toBeVisible()
  })

  describe('Login', () => {
    test('succeeds with correct credentials', async ({ page }) => {
      await loginWith(page, 'mluukkai', 'salainen')
      await expect(page.getByText('Matti Luukkainen logged in')).toBeVisible()
    })

    test('fails with wrong credentials', async ({ page }) => {
      await loginWith(page, 'mluukkai', 'wrong')
      await expect(page.getByText('wrong username or password')).toBeVisible()
      await expect(page.getByText('Matti Luukkainen logged in')).not.toBeVisible()
    })
  })

  describe('When logged in', () => {
    beforeEach(async ({ page }) => {
      await loginWith(page, 'mluukkai', 'salainen')
      await expect(page.getByText('Matti Luukkainen logged in')).toBeVisible()
    })

    test('a new blog can be created', async ({ page }) => {
      await createBlog(
        page,
        'Playwright Testing Guide',
        'Jane Doe',
        'https://example.com/playwright'
      )
      await expect(
        page.locator('.blog-summary').filter({ hasText: 'Playwright Testing Guide' })
      ).toBeVisible()
    })

    test('a blog can be liked', async ({ page }) => {
      await createBlog(
        page,
        'Likeable Blog',
        'John Doe',
        'https://example.com/likeable'
      )

      const blogDiv = page.locator('.blog').filter({ hasText: 'Likeable Blog' })
      await blogDiv.getByRole('button', { name: 'view' }).click()
      await expect(blogDiv.getByText('likes 0')).toBeVisible()

      await blogDiv.getByRole('button', { name: 'like' }).click()
      await expect(blogDiv.getByText('likes 1')).toBeVisible()
    })

    test('the user who added the blog can delete it', async ({ page }) => {
      await createBlog(
        page,
        'Deletable Blog',
        'John Doe',
        'https://example.com/deletable'
      )

      const blogDiv = page.locator('.blog').filter({ hasText: 'Deletable Blog' })
      await blogDiv.getByRole('button', { name: 'view' }).click()

      page.once('dialog', (dialog) => dialog.accept())
      await blogDiv.getByRole('button', { name: 'remove' }).click()

      await expect(
        page.locator('.blog').filter({ hasText: 'Deletable Blog' })
      ).toHaveCount(0)
    })

    test('only the user who added the blog sees the remove button', async ({ page, request }) => {
      await createBlog(
        page,
        'Owner Only Blog',
        'Matti',
        'https://example.com/owner-only'
      )

      await page.getByRole('button', { name: 'logout' }).click()

      await request.post('/api/users', {
        data: {
          name: 'Other User',
          username: 'otheruser',
          password: 'password123',
        },
      })

      await loginWith(page, 'otheruser', 'password123')
      await expect(page.getByText('Other User logged in')).toBeVisible()

      const blogDiv = page.locator('.blog').filter({ hasText: 'Owner Only Blog' })
      await blogDiv.getByRole('button', { name: 'view' }).click()

      await expect(blogDiv.getByRole('button', { name: 'remove' })).toHaveCount(0)
    })

    test('blogs are arranged in descending order according to likes', async ({ page }) => {
      await createBlog(page, 'First Blog', 'Author A', 'https://example.com/1')
      await createBlog(page, 'Second Blog', 'Author B', 'https://example.com/2')
      await createBlog(page, 'Third Blog', 'Author C', 'https://example.com/3')

      const secondBlog = page.locator('.blog').filter({ hasText: 'Second Blog' })
      await secondBlog.getByRole('button', { name: 'view' }).click()
      await secondBlog.getByRole('button', { name: 'like' }).click()
      await expect(secondBlog.getByText('likes 1')).toBeVisible()
      await secondBlog.getByRole('button', { name: 'like' }).click()
      await expect(secondBlog.getByText('likes 2')).toBeVisible()

      const thirdBlog = page.locator('.blog').filter({ hasText: 'Third Blog' })
      await thirdBlog.getByRole('button', { name: 'view' }).click()
      await thirdBlog.getByRole('button', { name: 'like' }).click()
      await expect(thirdBlog.getByText('likes 1')).toBeVisible()

      const blogs = page.locator('.blog')
      await expect(blogs.nth(0)).toContainText('Second Blog')
      await expect(blogs.nth(1)).toContainText('Third Blog')
      await expect(blogs.nth(2)).toContainText('First Blog')
    })
  })
})