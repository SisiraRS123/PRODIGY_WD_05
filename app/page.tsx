'use client'

import { FormEvent, useCallback, useEffect, useState } from 'react'
import { Cloud, CloudDrizzle, CloudFog, CloudLightning, CloudRain, CloudSnow, Compass, Droplets, LocateFixed, MapPin, Search, Sun, Sunrise, Sunset, Wind } from 'lucide-react'

type Place = { name: string; admin1?: string; country?: string; latitude: number; longitude: number; timezone: string }
type Weather = { current: { temperature_2m: number; apparent_temperature: number; relative_humidity_2m: number; precipitation: number; weather_code: number; wind_speed_10m: number; is_day: number }; hourly: { time: string[]; temperature_2m: number[]; precipitation_probability: number[]; weather_code: number[] }; daily: { time: string[]; weather_code: number[]; temperature_2m_max: number[]; temperature_2m_min: number[]; sunrise: string[]; sunset: string[]; uv_index_max: number[] } }

const weatherInfo = (code: number) => {
  if (code === 0) return { label: 'Clear sky', Icon: Sun }
  if ([1, 2, 3].includes(code)) return { label: code === 1 ? 'Mostly clear' : code === 2 ? 'Partly cloudy' : 'Overcast', Icon: Cloud }
  if ([45, 48].includes(code)) return { label: 'Misty', Icon: CloudFog }
  if ([51, 53, 55, 56, 57].includes(code)) return { label: 'Drizzle', Icon: CloudDrizzle }
  if ([61, 63, 65, 66, 67, 80, 81, 82].includes(code)) return { label: 'Light rain', Icon: CloudRain }
  if ([71, 73, 75, 77, 85, 86].includes(code)) return { label: 'Snowfall', Icon: CloudSnow }
  if ([95, 96, 99].includes(code)) return { label: 'Thunderstorm', Icon: CloudLightning }
  return { label: 'Cloudy', Icon: Cloud }
}
const timeLabel = (value: string) => new Date(value).toLocaleTimeString([], { hour: 'numeric' })
const dayLabel = (value: string, index: number) => index === 0 ? 'Today' : new Date(`${value}T12:00:00`).toLocaleDateString([], { weekday: 'short' })

export default function Home() {
  const [place, setPlace] = useState<Place>({ name: 'San Francisco', admin1: 'California', country: 'United States', latitude: 37.7749, longitude: -122.4194, timezone: 'America/Los_Angeles' })
  const [weather, setWeather] = useState<Weather | null>(null)
  const [query, setQuery] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const loadWeather = useCallback(async (location: Place) => {
    setLoading(true); setError('')
    try {
      const params = new URLSearchParams({ latitude: String(location.latitude), longitude: String(location.longitude), current: 'temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,weather_code,wind_speed_10m,is_day', hourly: 'temperature_2m,precipitation_probability,weather_code', daily: 'weather_code,temperature_2m_max,temperature_2m_min,sunrise,sunset,uv_index_max', timezone: 'auto', forecast_days: '5', forecast_hours: '24' })
      const response = await fetch(`https://api.open-meteo.com/v1/forecast?${params}`)
      if (!response.ok) throw new Error('Weather data is temporarily unavailable. Please try again.')
      setWeather(await response.json())
    } catch (cause) { setError(cause instanceof Error ? cause.message : 'Could not load weather.') } finally { setLoading(false) }
  }, [])
  useEffect(() => { void loadWeather(place) }, [loadWeather, place])

  async function searchLocation(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const term = query.trim()
    if (!term) return
    setLoading(true); setError('')
    try {
      const response = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(term)}&count=1&language=en&format=json`)
      const result = await response.json()
      if (!result.results?.length) throw new Error('No matching place found. Try a nearby city or town.')
      const match = result.results[0]
      setPlace({ name: match.name, admin1: match.admin1, country: match.country, latitude: match.latitude, longitude: match.longitude, timezone: match.timezone })
    } catch (cause) { setError(cause instanceof Error ? cause.message : 'Could not find that place.'); setLoading(false) }
  }
  function useLocation() {
    if (!navigator.geolocation) { setError('Location is not available in this browser.'); return }
    setLoading(true); setError('')
    navigator.geolocation.getCurrentPosition(async ({ coords }) => {
      try {
        const res = await fetch(`https://geocoding-api.open-meteo.com/v1/reverse?latitude=${coords.latitude}&longitude=${coords.longitude}&language=en&format=json`)
        const data = await res.json(); const result = data.results?.[0]
        setPlace({ name: result?.name || 'Your location', admin1: result?.admin1, country: result?.country, latitude: coords.latitude, longitude: coords.longitude, timezone: result?.timezone || 'auto' })
      } catch { setPlace({ name: 'Your location', latitude: coords.latitude, longitude: coords.longitude, timezone: 'auto' }) }
    }, () => { setError('Location access was unavailable. Search for a place instead.'); setLoading(false) }, { enableHighAccuracy: false, timeout: 10000 })
  }
  const current = weather?.current
  const now = new Date()
  const hourStart = weather?.hourly.time.findIndex((time) => new Date(time).getTime() >= now.getTime()) ?? 0
  const hours = weather?.hourly.time.slice(Math.max(0, hourStart), Math.max(0, hourStart) + 8) ?? []
  const info = current ? weatherInfo(current.weather_code) : null

  return <main className="weather-app"><div className="page-shell">
    <header className="topbar"><a className="brand" href="#top" aria-label="Verdant weather home"><span className="brand-mark"><Sun size={20} strokeWidth={1.8}/></span><span>verdant<span className="brand-light">weather</span></span></a><div className="topbar-note"><span className="live-dot"/> Live conditions <span className="topbar-divider">·</span> Updated just now</div></header>
    <section className="hero" id="top"><div className="hero-copy"><p className="eyebrow"><span/> YOUR LITTLE CORNER OF THE SKY</p><h1>Weather, with a<br/><span>breath of fresh air.</span></h1><p className="hero-sub">A clearer look at the day ahead, wherever you are.</p></div><div className="hero-art" aria-hidden="true"><span className="sun-halo"/><Sun className="hero-sun" size={98} strokeWidth={1}/><Cloud className="hero-cloud" size={108} strokeWidth={1.15}/><span className="art-sparkle sparkle-one">✳</span><span className="art-sparkle sparkle-two">✳</span></div></section>
    <section className="search-row" aria-label="Find a location"><form className="search-form" onSubmit={searchLocation}><Search size={19} aria-hidden="true"/><label className="sr-only" htmlFor="location-search">Search city or town</label><input id="location-search" value={query} onChange={e => setQuery(e.target.value)} placeholder="Search a city or town..."/><button type="submit" disabled={loading} aria-label="Search location"><span>Explore</span><Search className="search-button-icon" size={16}/></button></form><button className="location-button" type="button" onClick={useLocation}><LocateFixed size={17}/><span>Use my location</span></button></section>
    {error && <p className="error-message" role="alert">{error}</p>}
    <section className="dashboard-grid" aria-label="Weather forecast" aria-busy={loading}>
      <article className="current-card"><div className="current-top"><div><p className="card-kicker">RIGHT NOW</p><h2><MapPin size={19} fill="currentColor" aria-hidden="true"/>{place.name}</h2><p className="place-detail">{[place.admin1, place.country].filter(Boolean).join(', ')}</p></div><span className="live-pill"><i/> Live</span></div>
        <div className="current-condition"><div className="big-weather-icon">{info && <info.Icon size={68} strokeWidth={1.35}/>}</div><div className="temperature-block"><div className="temperature">{loading && !current ? '—' : Math.round(current?.temperature_2m ?? 0)}<span>°</span></div><p>{info?.label ?? 'Loading conditions'}</p></div></div>
        <div className="feels-line">Feels like <strong>{current ? `${Math.round(current.apparent_temperature)}°` : '—'}</strong><span className="feels-divider">·</span> {current?.is_day ? 'Daytime' : 'Nighttime'}</div>
        <div className="sun-times"><div className="sun-time"><Sunrise size={18}/><span>Sunrise</span><strong>{weather ? timeLabel(weather.daily.sunrise[0]) : '—'}</strong></div><span className="sun-path"/><div className="sun-time"><Sunset size={18}/><span>Sunset</span><strong>{weather ? timeLabel(weather.daily.sunset[0]) : '—'}</strong></div></div>
      </article>
      <article className="details-card"><div className="section-heading"><div><p className="card-kicker">THE DETAILS</p><h2>A little more about today</h2></div><span className="heading-leaf">✳</span></div><div className="detail-grid">
        <div className="detail-item"><span className="detail-icon"><Wind size={19}/></span><div><span className="detail-label">Wind</span><strong>{current ? `${Math.round(current.wind_speed_10m)} <small>km/h</small>` : '—'}</strong></div><span className="detail-note">Breeze</span></div>
        <div className="detail-item"><span className="detail-icon"><Droplets size={19}/></span><div><span className="detail-label">Humidity</span><strong>{current ? `${current.relative_humidity_2m}<small>%</small>` : '—'}</strong></div><span className="detail-note">In the air</span></div>
        <div className="detail-item"><span className="detail-icon"><CloudRain size={19}/></span><div><span className="detail-label">Rainfall</span><strong>{current ? `${current.precipitation}<small> mm</small>` : '—'}</strong></div><span className="detail-note">So far today</span></div>
        <div className="detail-item"><span className="detail-icon uv-icon">UV</span><div><span className="detail-label">UV index</span><strong>{weather ? weather.daily.uv_index_max[0].toFixed(1) : '—'}</strong></div><span className="detail-note">Peak today</span></div>
      </div></article>
    </section>
    <section className="forecast-card"><div className="section-heading forecast-heading"><div><p className="card-kicker">LOOKING AHEAD</p><h2>Today, hour by hour</h2></div><span className="local-time"><Compass size={15}/> Local time</span></div><div className="hourly-list">{hours.map((time, i) => { const idx = Math.max(0, hourStart) + i; const { Icon } = weatherInfo(weather?.hourly.weather_code[idx] ?? 3); return <div className={`hour-item ${i === 0 ? 'hour-current' : ''}`} key={time}><span className="hour-time">{i === 0 ? 'Now' : timeLabel(time)}</span><Icon size={23} strokeWidth={1.55}/><strong>{Math.round(weather?.hourly.temperature_2m[idx] ?? 0)}°</strong><span className="hour-rain"><Droplets size={12}/>{weather?.hourly.precipitation_probability[idx] ?? 0}%</span></div> })}{!hours.length && <div className="forecast-loading">{loading ? 'Gathering your forecast…' : 'Hourly forecast unavailable'}</div>}</div></section>
    <section className="week-section"><div className="section-heading week-heading"><div><p className="card-kicker">THE NEXT FEW DAYS</p><h2>Make a little room for the weather</h2></div></div><div className="week-list">{weather?.daily.time.map((day, i) => { const { Icon } = weatherInfo(weather.daily.weather_code[i]); return <div className="day-row" key={day}><span className="day-name">{dayLabel(day, i)}</span><Icon size={21} strokeWidth={1.55}/><span className="day-condition">{weatherInfo(weather.daily.weather_code[i]).label}</span><div className="temp-range"><span>{Math.round(weather.daily.temperature_2m_min[i])}°</span><i><b style={{ left: `${Math.max(4, Math.min(85, 50 + (weather.daily.temperature_2m_min[i] - weather.daily.temperature_2m_max[i]) * 2))}%` }}/></i><strong>{Math.round(weather.daily.temperature_2m_max[i])}°</strong></div></div> })}{!weather && <p className="forecast-loading">{loading ? 'Gathering your forecast…' : 'Forecast unavailable'}</p>}</div></section>
    <footer className="footer"><span><span className="footer-mark">✳</span> A little more in tune with the outside.</span><span>Weather data by <a href="https://open-meteo.com/" target="_blank" rel="noreferrer">Open-Meteo</a></span></footer>
  </div></main>
}
