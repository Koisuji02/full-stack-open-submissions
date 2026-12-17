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

  test('login succeeds with correct credentials', async ({ page }) => {
    await loginWith(page, 'mluukkai', 'salainen')
    await expect(page.getByText('Matti Luukkainen logged in')).toBeVisible()
  })

  test('login fails with wrong credentials', async ({ page }) => {
    await loginWith(page, 'mluukkai', 'wrong')
    await expect(page.getByText('wrong username or password')).toBeVisible()
    await expect(page.getByText('Matti Luukkainen logged in')).not.toBeVisible()
  })

  describe('When logged in', () => {
    beforeEach(async ({ page }) => {
      await loginWith(page, 'mluukkai', 'salainen')
      await expect(page.getByText('Matti Luukkainen logged in')).toBeVisible()
    })

    test('a logged-in user can create a blog', async ({ page }) => {
      await createBlog(page, 'Routed Blog', 'Jane Doe', 'https://example.com/routed')
      await expect(page.getByRole('link', { name: 'Routed Blog' })).toBeVisible()
    })

    test('a logged-in user can like a blog', async ({ page }) => {
      await createBlog(page, 'Likeable Blog', 'John Doe', 'https://example.com/like')
      await page.getByRole('link', { name: 'Likeable Blog' }).click()
      await expect(page.getByText('likes 0')).toBeVisible()
      await page.getByRole('button', { name: 'like' }).click()
      await expect(page.getByText('likes 1')).toBeVisible()
    })

    test('a logged-in user can delete a blog', async ({ page }) => {
      await createBlog(page, 'Deletable Blog', 'John Doe', 'https://example.com/delete')
      await page.getByRole('link', { name: 'Deletable Blog' }).click()

      page.once('dialog', (dialog) => dialog.accept())
      await page.getByRole('button', { name: 'remove' }).click()

      await expect(page.getByRole('link', { name: 'Deletable Blog' })).toHaveCount(0)
    })
  })
})