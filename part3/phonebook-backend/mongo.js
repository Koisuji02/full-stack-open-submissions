const path = require('path')
const mongoose = require('mongoose')
require('dotenv').config({
  path: path.resolve(__dirname, '../../atlas-credentials.env'),
})

const clean = (val) => (val || '').replace(/^"|"$/g, '').trim()
const user = encodeURIComponent(clean(process.env.MONGODB_USERNAME))
const pass = encodeURIComponent(clean(process.env.MONGODB_PASSWORD))
const rawUri = clean(process.env.MONGODB_URI)

let url = rawUri
  .replace('<username>', user)
  .replace('<MONGODB_USERNAME>', user)
  .replace('<password>', pass)
  .replace('<MONGODB_PASSWORD>', pass)

if (/mongodb(\+srv)?:\/\/[^/]+\/[^?]+/.test(url)) {
  url = url.replace(/(mongodb(?:\+srv)?:\/\/[^/]+\/)[^?]+/, '$1phonebookApp')
} else if (url.includes('/?')) {
  url = url.replace('/?', '/phonebookApp?')
} else if (url.includes('?')) {
  url = url.replace('?', '/phonebookApp?')
} else if (url) {
  url = `${url.replace(/\/$/, '')}/phonebookApp`
}

mongoose.set('strictQuery', false)
mongoose.connect(url)

const personSchema = new mongoose.Schema({
  name: String,
  number: String,
})

const Person = mongoose.model('Person', personSchema)

if (process.argv.length === 3) {
  Person.find({}).then((result) => {
    console.log('phonebook:')
    result.forEach((person) => {
      console.log(`${person.name} ${person.number}`)
    })
    mongoose.connection.close()
  })
} else if (process.argv.length >= 5) {
  const person = new Person({
    name: process.argv[3],
    number: process.argv[4],
  })

  person.save().then(() => {
    console.log(`added ${person.name} number ${person.number} to phonebook`)
    mongoose.connection.close()
  })
} else {
  console.log('Usage: node mongo.js <password> [<name> <number>]')
  mongoose.connection.close()
}