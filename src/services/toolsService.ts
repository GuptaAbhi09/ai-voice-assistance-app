import axios from 'axios'

const WEATHER_API_KEY = process.env.EXPO_PUBLIC_OPENWEATHER_API_KEY

export function getIndiaTimeString(): string {
  const now = new Date()
  const formatter = new Intl.DateTimeFormat('en-IN', {
    timeZone: 'Asia/Kolkata',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: true,
  })
  return formatter.format(now)
}

export function getIndiaDateString(): string {
  const now = new Date()
  const formatter = new Intl.DateTimeFormat('en-IN', {
    timeZone: 'Asia/Kolkata',
    year: 'numeric',
    month: 'long',
    day: '2-digit',
  })
  return formatter.format(now)
}

export function getIndiaDayOfWeek(): string {
  const now = new Date()
  const formatter = new Intl.DateTimeFormat('en-IN', {
    timeZone: 'Asia/Kolkata',
    weekday: 'long',
  })
  return formatter.format(now)
}

export async function getCityTemperatureDescription(
  city: 'Kanpur' | 'Kolkata'
): Promise<string> {
  if (!WEATHER_API_KEY || WEATHER_API_KEY.trim() === '') {
    throw new Error(
      'Weather API key missing. Set EXPO_PUBLIC_OPENWEATHER_API_KEY in your .env file.'
    )
  }

  const response = await axios.get('https://api.openweathermap.org/data/2.5/weather', {
    params: {
      q: `${city},IN`,
      units: 'metric',
      appid: WEATHER_API_KEY,
    },
    timeout: 8000,
  })

  const data = response.data as {
    main?: { temp?: number; feels_like?: number }
    weather?: Array<{ description?: string }>
  }

  const temp = data.main?.temp
  const feels = data.main?.feels_like
  const description = data.weather?.[0]?.description

  if (typeof temp !== 'number') {
    throw new Error('Unable to read temperature for that city right now.')
  }

  const rounded = Math.round(temp)
  const feelsRounded =
    typeof feels === 'number' ? Math.round(feels) : undefined

  let text = `Right now in ${city}, the temperature is around ${rounded}°C.`
  if (feelsRounded !== undefined) {
    text += ` It feels like about ${feelsRounded}°C.`
  }
  if (description) {
    text += ` The weather is ${description}.`
  }

  return text
}

