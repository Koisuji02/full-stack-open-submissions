const path = require('path')
require('dotenv').config({
  path: path.resolve(__dirname, '../../../atlas-credentials.env'),
})

const clean = (val) => (val || '').replace(/^"|"$/g, '').trim()

const buildUri = (rawUri, dbName) => {
  const base = clean(rawUri)
  if (!base) return undefined

  const user = encodeURIComponent(clean(process.env.MONGODB_USERNAME))
  const pass = encodeURIComponent(clean(process.env.MONGODB_PASSWORD))

  let uri = base
    .replace('<username>', user)
    .replace('<MONGODB_USERNAME>', user)
    .replace('<password>', pass)
    .replace('<MONGODB_PASSWORD>', pass)

  if (dbName) {
    if (/mongodb(\+srv)?:\/\/[^/]+\/[^?]+/.test(uri)) {
      uri = uri.replace(/(mongodb(?:\+srv)?:\/\/[^/]+\/)[^?]+/, `$1${dbName}`)
    } else if (uri.includes('/?')) {
      uri = uri.replace('/?', `/${dbName}?`)
    } else if (uri.includes('?')) {
      uri = uri.replace('?', `/${dbName}?`)
    } else {
      uri = `${uri.replace(/\/$/, '')}/${dbName}`
    }
  }

  return uri
}

const PORT = clean(process.env.PORT) || 3003
const MONGODB_URI = process.env.NODE_ENV === 'test'
  ? buildUri(process.env.TEST_MONGODB_URI || process.env.MONGODB_URI, 'testBloglist')
  : buildUri(process.env.MONGODB_URI, 'bloglist')

module.exports = {
  MONGODB_URI,
  PORT,
}