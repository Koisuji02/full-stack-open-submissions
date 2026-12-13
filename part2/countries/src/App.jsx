import { useState, useEffect } from 'react'
import axios from 'axios'
import CountryDetail from './components/CountryDetail'

const App = () => {
  const [countries, setCountries] = useState([])
  const [query, setQuery] = useState('')
  const [selectedCountry, setSelectedCountry] = useState(null)

  useEffect(() => {
    axios
      .get('https://studies.cs.helsinki.fi/restcountries/api/all')
      .then(response => {
        setCountries(response.data)
      })
  }, [])

  const handleQueryChange = (event) => {
    setQuery(event.target.value)
    setSelectedCountry(null)
  }

  const filteredCountries = query.trim() === ''
    ? []
    : countries.filter(country =>
        country.name.common.toLowerCase().includes(query.trim().toLowerCase())
      )

  const renderContent = () => {
    if (selectedCountry) {
      return <CountryDetail country={selectedCountry} />
    }

    if (query.trim() === '') {
      return null
    }

    if (filteredCountries.length > 10) {
      return <div>Too many matches, specify another filter</div>
    }

    if (filteredCountries.length > 1) {
      return (
        <div>
          {filteredCountries.map(country => (
            <div key={country.cca3}>
              {country.name.common}{' '}
              <button onClick={() => setSelectedCountry(country)}>
                Show
              </button>
            </div>
          ))}
        </div>
      )
    }

    if (filteredCountries.length === 1) {
      return <CountryDetail country={filteredCountries[0]} />
    }

    return <div>No matches found</div>
  }

  return (
    <div>
      <div>
        find countries <input value={query} onChange={handleQueryChange} />
      </div>
      {renderContent()}
    </div>
  )
}

export default App