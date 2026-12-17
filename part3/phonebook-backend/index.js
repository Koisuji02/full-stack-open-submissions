const path = require('path')
require('dotenv').config({
  path: path.resolve(__dirname, '../../atlas-credentials.env'),
})

const express = require('express')
const mongoose = require('mongoose')

const app = express()
app.use(express.json())

const clean = (val) => (val || '').replace(/^"|"$/g, '').trim()
const user = encodeURIComponent(clean(process.env.MONGODB_USERNAME))
const pass = encodeURIComponent(clean(process.env.MONGODB_PASSWORD))
const rawUri = clean(process.env.MONGODB_URI)

let mongoUrl = rawUri
  .replace('<username>', user)
  .replace('<MONGODB_USERNAME>', user)
  .replace('<password>', pass)
  .replace('<MONGODB_PASSWORD>', pass)

if (/mongodb(\+srv)?:\/\/[^/]+\/[^?]+/.test(mongoUrl)) {
  mongoUrl = mongoUrl.replace(/(mongodb(?:\+srv)?:\/\/[^/]+\/)[^?]+/, '$1phonebookApp')
} else if (mongoUrl.includes('/?')) {
  mongoUrl = mongoUrl.replace('/?', '/phonebookApp?')
} else if (mongoUrl.includes('?')) {
  mongoUrl = mongoUrl.replace('?', '/phonebookApp?')
} else if (mongoUrl) {
  mongoUrl = `${mongoUrl.replace(/\/$/, '')}/phonebookApp`
}

mongoose.set('strictQuery', false)
mongoose.connect(mongoUrl)
  .then(() => console.log('connected to MongoDB'))
  .catch((error) => console.log('error connecting to MongoDB:', error.message))

const personSchema = new mongoose.Schema({
  name: { type: String, minLength: 3, required: true },
  number: { type: String, required: true },
})

personSchema.set('toJSON', {
  transform: (document, returnedObject) => {
    returnedObject.id = returnedObject._id.toString()
    delete returnedObject._id
    delete returnedObject.__v
  },
})

const Person = mongoose.model('Person', personSchema)

app.get('/api/persons', (request, response) => {
  Person.find({}).then((persons) => {
    response.json(persons)
  })
})

app.post('/api/persons', (request, response, next) => {
  const { name, number } = request.body
  const person = new Person({ name, number })
  person.save()
    .then((savedPerson) => response.status(201).json(savedPerson))
    .catch((error) => next(error))
})

app.use((error, request, response, next) => {
  if (error.name === 'CastError') {
    return response.status(400).send({ error: 'malformatted id' })
  }
  if (error.name === 'ValidationError') {
    return response.status(400).json({ error: error.message })
  }
  next(error)
})

const PORT = clean(process.env.PORT) || 3001
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`)
})