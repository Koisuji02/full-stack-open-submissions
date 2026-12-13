import { useState, useEffect } from 'react'
import axios from 'axios'

const CountryDetail = ({ country }) => {
  const [weather, setWeather] = useState(null)
  const [weatherStatus, setWeatherStatus] = useState('idle')

  const apiKey = import.meta.env.VITE_WEATHER_KEY
  const capital = country.capital?.[0]
  const coords = country.capitalInfo?.latlng || country.latlng

  useEffect(() => {
    setWeather(null)

    if (!apiKey) {
      setWeatherStatus('missing_key')
      return
    }

    setWeatherStatus('loading')

    const url = coords && coords.length === 2
      ? `https://api.openweathermap.org/data/2.5/weather?lat=${coords[0]}&lon=${coords[1]}&units=metric&appid=${apiKey}`
      : `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(capital)}&units=metric&appid=${apiKey}`

    axios
      .get(url)
      .then(response => {
        setWeather(response.data)
        setWeatherStatus('ok')
      })
      .catch(error => {
        console.error('Weather API error:', error.response?.status, error.response?.data || error.message)
        setWeatherStatus(error.response?.status === 401 ? 'unauthorized' : 'error')
      })
  }, [country.cca3, capital, apiKey])

  const languages = country.languages ? Object.values(country.languages) : []

  return (
    <div>
      <h1>{country.name.common}</h1>
      <div>Capital {capital}</div>
      <div>Area {country.area}</div>

      <h3>Languages</h3>
      <ul>
        {languages.map(lang => (
          <li key={lang}>{lang}</li>
        ))}
      </ul>

      <img
        src={country.flags.png}
        alt={country.flags.alt || `Flag of ${country.name.common}`}
        width="160"
      />

      <h2>Weather in {capital}</h2>
      {weatherStatus === 'missing_key' && (
        <p>VITE_WEATHER_KEY non trovata: controlla il file .env e riavvia npm run dev.</p>
      )}
      {weatherStatus === 'loading' && <p>Loading weather...</p>}
      {weatherStatus === 'unauthorized' && (
        <p>API key non valida o non ancora attiva su OpenWeatherMap (401).</p>
      )}
      {weatherStatus === 'error' && (
        <p>Impossibile recuperare i dati meteo al momento.</p>
      )}
      {weatherStatus === 'ok' && weather && (
        <div>
          <div>Temperature {weather.main.temp} Celsius</div>
          <img
            src={`https://openweathermap.org/img/wn/${weather.weather[0].icon}@2x.png`}
            alt={weather.weather[0].description}
          />
          <div>Wind {weather.wind.speed} m/s</div>
        </div>
      )}
    </div>
  )
}

export default CountryDetail