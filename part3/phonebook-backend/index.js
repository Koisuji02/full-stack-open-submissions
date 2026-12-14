const express = require('express')
const morgan = require('morgan')

const app = express()

app.use(express.static('dist'))

app.use(express.json())

// Token personalizzato Morgan (Esercizio 3.8)
morgan.token('body', (req) => {
  return req.method === 'POST' ? JSON.stringify(req.body) : ''
})

// Formato 'tiny' + payload POST (Esercizi 3.7 - 3.8)
app.use(
  morgan(':method :url :status :res[content-length] - :response-time ms :body')
)

let persons = [
  {
    id: '1',
    name: 'Arto Hellas',
    number: '040-123456',
  },
  {
    id: '2',
    name: 'Ada Lovelace',
    number: '39-44-5323523',
  },
  {
    id: '3',
    name: 'Dan Abramov',
    number: '12-43-234345',
  },
  {
    id: '4',
    name: 'Mary Poppendieck',
    number: '39-23-6423122',
  },
]

// 3.1: Lista completa
app.get('/api/persons', (request, response) => {
  response.json(persons)
})

// 3.2: Pagina /info
app.get('/info', (request, response) => {
  const count = persons.length
  const timestamp = new Date().toString()
  response.send(
    `<p>Phonebook has info for ${count} people</p><p>${timestamp}</p>`
  )
})

// 3.3: Singolo contatto
app.get('/api/persons/:id', (request, response) => {
  const id = request.params.id
  const person = persons.find((p) => p.id === id)

  if (person) {
    response.json(person)
  } else {
    response.status(404).end()
  }
})

// 3.4: Eliminazione contatto
app.delete('/api/persons/:id', (request, response) => {
  const id = request.params.id
  persons = persons.filter((p) => p.id !== id)

  response.status(204).end()
})

// 3.5 & 3.6: Creazione contatto con ID casuale e validazione
app.post('/api/persons', (request, response) => {
  const body = request.body

  if (!body.name || !body.number) {
    return response.status(400).json({
      error: 'name or number missing',
    })
  }

  const nameExists = persons.some(
    (p) => p.name.trim().toLowerCase() === body.name.trim().toLowerCase()
  )

  if (nameExists) {
    return response.status(400).json({
      error: 'name must be unique',
    })
  }

  const newPerson = {
    id: String(Math.floor(Math.random() * 1_000_000_000)),
    name: body.name.trim(),
    number: body.number.trim(),
  }

  persons = persons.concat(newPerson)
  response.json(newPerson)
})

const unknownEndpoint = (request, response) => {
  response.status(404).send({ error: 'unknown endpoint' })
}

app.use(unknownEndpoint)

const PORT = process.env.PORT || 3001
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`)
})