import { useEffect, useState } from 'react';

const GEO_URL = 'https://geocoding-api.open-meteo.com/v1/search';
const FORECAST_URL = 'https://api.open-meteo.com/v1/forecast';
const DEFAULT_CITY = 'Kolkata';
const DEGREE = '\u00b0';

function getWeatherMeta(code) {
  if (code === 0) {
    return {
      label: 'Clear sky',
      accent: 'from-amber-300 via-orange-400 to-rose-500',
      chip: 'bg-amber-100 text-amber-700',
      card: 'bg-gradient-to-br from-amber-300 via-orange-400 to-rose-500',
    };
  }

  if ([1, 2, 3].includes(code)) {
    return {
      label: 'Partly cloudy',
      accent: 'from-sky-300 via-blue-400 to-cyan-500',
      chip: 'bg-sky-100 text-sky-700',
      card: 'bg-gradient-to-br from-sky-300 via-blue-400 to-cyan-500',
    };
  }

  if ([45, 48].includes(code)) {
    return {
      label: 'Fog',
      accent: 'from-slate-400 via-slate-500 to-slate-700',
      chip: 'bg-slate-100 text-slate-700',
      card: 'bg-gradient-to-br from-slate-400 via-slate-500 to-slate-700',
    };
  }

  if ([51, 53, 55, 56, 57].includes(code)) {
    return {
      label: 'Drizzle',
      accent: 'from-cyan-300 via-sky-400 to-blue-500',
      chip: 'bg-cyan-100 text-cyan-700',
      card: 'bg-gradient-to-br from-cyan-300 via-sky-400 to-blue-500',
    };
  }

  if ([61, 63, 65, 66, 67, 80, 81, 82].includes(code)) {
    return {
      label: 'Rain',
      accent: 'from-blue-400 via-blue-500 to-slate-700',
      chip: 'bg-blue-100 text-blue-700',
      card: 'bg-gradient-to-br from-blue-400 via-blue-500 to-slate-700',
    };
  }

  if ([71, 73, 75, 77, 85, 86].includes(code)) {
    return {
      label: 'Snow',
      accent: 'from-cyan-200 via-sky-300 to-white',
      chip: 'bg-cyan-100 text-cyan-700',
      card: 'bg-gradient-to-br from-cyan-200 via-sky-300 to-white',
    };
  }

  if ([95, 96, 99].includes(code)) {
    return {
      label: 'Thunderstorm',
      accent: 'from-slate-700 via-slate-800 to-slate-950',
      chip: 'bg-slate-200 text-slate-800',
      card: 'bg-gradient-to-br from-slate-700 via-slate-800 to-slate-950',
    };
  }

  return {
    label: 'Weather',
    accent: 'from-slate-300 via-slate-400 to-slate-600',
    chip: 'bg-slate-100 text-slate-700',
    card: 'bg-gradient-to-br from-slate-300 via-slate-400 to-slate-600',
  };
}

function formatLocation(location) {
  return [location.name, location.admin1, location.country].filter(Boolean).join(', ');
}

function formatDay(dateString) {
  return new Intl.DateTimeFormat('en', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  }).format(new Date(dateString));
}

function formatTime(dateString) {
  return new Intl.DateTimeFormat('en', {
    hour: 'numeric',
    minute: '2-digit',
  }).format(new Date(dateString));
}

function buildSeriesPoints(values, width, height, padding, min, max) {
  const range = Math.max(max - min, 1);
  const step = values.length > 1 ? (width - padding * 2) / (values.length - 1) : 0;

  return values
    .map((value, index) => {
      const x = padding + index * step;
      const y = padding + (1 - (value - min) / range) * (height - padding * 2);
      return `${x},${y}`;
    })
    .join(' ');
}

async function searchLocations(city) {
  const response = await fetch(
    `${GEO_URL}?name=${encodeURIComponent(city)}&count=5&language=en&format=json`,
  );

  if (!response.ok) {
    throw new Error('Could not search for that city.');
  }

  const data = await response.json();
  return data.results ?? [];
}

async function fetchWeather(location) {
  const url = new URL(FORECAST_URL);
  url.searchParams.set('latitude', location.latitude);
  url.searchParams.set('longitude', location.longitude);
  url.searchParams.set('timezone', 'auto');
  url.searchParams.set('forecast_days', '5');
  url.searchParams.set(
    'current',
    'temperature_2m,apparent_temperature,weather_code,relative_humidity_2m,wind_speed_10m,precipitation',
  );
  url.searchParams.set(
    'daily',
    'weather_code,temperature_2m_max,temperature_2m_min,precipitation_sum,wind_speed_10m_max',
  );

  const response = await fetch(url.toString());

  if (!response.ok) {
    throw new Error('Weather data is not available right now.');
  }

  return response.json();
}

function WeatherGauge({ value, low, high, label }) {
  const safeRange = Math.max(high - low, 1);
  const pct = Math.min(Math.max((value - low) / safeRange, 0), 1);
  const needleRotation = -90 + pct * 180;
  const arcLength = Math.PI * 76;
  const arcOffset = arcLength * (1 - pct);

  return (
    <div className="relative flex items-center justify-center">
      <svg viewBox="0 0 200 130" className="h-52 w-full max-w-[280px]">
        <defs>
          <linearGradient id="gaugeAccent" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="rgba(255,255,255,0.35)" />
            <stop offset="100%" stopColor="rgba(255,255,255,0.92)" />
          </linearGradient>
        </defs>
        <path
          d="M 24 104 A 76 76 0 0 1 176 104"
          fill="none"
          stroke="rgba(255,255,255,0.18)"
          strokeWidth="16"
          strokeLinecap="round"
        />
        <path
          d="M 24 104 A 76 76 0 0 1 176 104"
          fill="none"
          stroke="url(#gaugeAccent)"
          strokeWidth="16"
          strokeLinecap="round"
          strokeDasharray={`${arcLength} ${arcLength}`}
          strokeDashoffset={arcOffset}
        />
        <line
          x1="100"
          y1="104"
          x2="100"
          y2="38"
          stroke="rgba(255,255,255,0.95)"
          strokeWidth="4"
          strokeLinecap="round"
          transform={`rotate(${needleRotation} 100 104)`}
        />
        <circle cx="100" cy="104" r="10" fill="rgba(255,255,255,0.95)" />
        <circle cx="100" cy="104" r="4" fill="rgba(15,23,42,0.7)" />
      </svg>

      <div className="absolute inset-x-0 bottom-2 text-center">
        <p className="text-5xl font-semibold tracking-tight text-white">
          {Math.round(value)}
          {DEGREE}
        </p>
        <p className="mt-2 text-sm text-white/85">{label}</p>
      </div>

      <div className="absolute left-5 bottom-7 text-xs font-medium text-white/70">
        Low {Math.round(low)}
        {DEGREE}
      </div>
      <div className="absolute right-5 bottom-7 text-xs font-medium text-white/70">
        High {Math.round(high)}
        {DEGREE}
      </div>
    </div>
  );
}

function TemperatureChart({ days }) {
  const width = 560;
  const height = 260;
  const padding = 28;
  const allValues = days.flatMap((day) => [day.min, day.max]).filter(Number.isFinite);
  const minValue = Math.min(...allValues) - 2;
  const maxValue = Math.max(...allValues) + 2;
  const maxPoints = buildSeriesPoints(days.map((day) => day.max), width, height, padding, minValue, maxValue);
  const minPoints = buildSeriesPoints(days.map((day) => day.min), width, height, padding, minValue, maxValue);

  return (
    <div>
      <div className="flex items-center gap-4 text-xs font-semibold text-slate-500">
        <span className="inline-flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-full bg-amber-400" />
          High
        </span>
        <span className="inline-flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-full bg-sky-400" />
          Low
        </span>
      </div>

      <div className="mt-4 rounded-[1.5rem] bg-gradient-to-b from-slate-50 to-white p-4 ring-1 ring-slate-200">
        <svg viewBox={`0 0 ${width} ${height}`} className="h-64 w-full">
          <defs>
            <linearGradient id="highLine" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#f59e0b" />
              <stop offset="100%" stopColor="#f97316" />
            </linearGradient>
            <linearGradient id="lowLine" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#38bdf8" />
              <stop offset="100%" stopColor="#2563eb" />
            </linearGradient>
          </defs>

          {[0, 1, 2, 3, 4].map((tick) => {
            const y = padding + tick * ((height - padding * 2) / 4);
            return (
              <g key={tick}>
                <line x1={padding} y1={y} x2={width - padding} y2={y} stroke="rgba(148,163,184,0.2)" />
                <text x={10} y={y + 4} fill="#94a3b8" fontSize="11">
                  {Math.round(maxValue - tick * ((maxValue - minValue) / 4))}
                </text>
              </g>
            );
          })}

          <polyline
            points={maxPoints}
            fill="none"
            stroke="url(#highLine)"
            strokeWidth="4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <polyline
            points={minPoints}
            fill="none"
            stroke="url(#lowLine)"
            strokeWidth="4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {days.map((day, index) => {
            const step = days.length > 1 ? (width - padding * 2) / (days.length - 1) : 0;
            const x = padding + index * step;
            const maxY = padding + (1 - (day.max - minValue) / Math.max(maxValue - minValue, 1)) * (height - padding * 2);
            const minY = padding + (1 - (day.min - minValue) / Math.max(maxValue - minValue, 1)) * (height - padding * 2);

            return (
              <g key={day.date}>
                <circle cx={x} cy={maxY} r="5" fill="#f59e0b" />
                <circle cx={x} cy={minY} r="5" fill="#38bdf8" />
              </g>
            );
          })}
        </svg>
      </div>

      <div className="mt-4 grid grid-cols-5 gap-2 text-center text-xs font-medium text-slate-500">
        {days.map((day) => (
          <div key={day.date} className="rounded-2xl bg-slate-50 px-2 py-3 ring-1 ring-slate-200">
            {formatDay(day.date)}
          </div>
        ))}
      </div>
    </div>
  );
}

function MetricCard({ title, value, subtitle, tone = 'bg-white' }) {
  return (
    <article className={`rounded-[1.75rem] ${tone} p-5 shadow-lg shadow-slate-200/60 ring-1 ring-white/70`}>
      <p className="text-xs font-semibold uppercase tracking-[0.32em] text-slate-500">{title}</p>
      <p className="mt-3 text-3xl font-semibold tracking-tight text-slate-950">{value}</p>
      <p className="mt-2 text-sm text-slate-500">{subtitle}</p>
    </article>
  );
}

function WeatherApp() {
  const [query, setQuery] = useState(DEFAULT_CITY);
  const [searchResults, setSearchResults] = useState([]);
  const [selectedLocation, setSelectedLocation] = useState(null);
  const [weatherData, setWeatherData] = useState(null);
  const [searchLoading, setSearchLoading] = useState(false);
  const [weatherLoading, setWeatherLoading] = useState(false);
  const [error, setError] = useState('');

  const currentCode = weatherData?.current?.weather_code ?? 0;
  const currentMeta = getWeatherMeta(currentCode);
  const currentLocationLabel = selectedLocation ? formatLocation(selectedLocation) : 'Weather dashboard';
  const forecastDays = weatherData?.daily?.time?.map((day, index) => ({
    date: day,
    code: weatherData.daily.weather_code?.[index] ?? currentCode,
    max: weatherData.daily.temperature_2m_max?.[index] ?? 0,
    min: weatherData.daily.temperature_2m_min?.[index] ?? 0,
    rain: weatherData.daily.precipitation_sum?.[index] ?? 0,
    wind: weatherData.daily.wind_speed_10m_max?.[index] ?? 0,
  })) ?? [];

  const forecastMin = forecastDays.length
    ? Math.min(...forecastDays.flatMap((day) => [day.min, day.max]))
    : 0;
  const forecastMax = forecastDays.length
    ? Math.max(...forecastDays.flatMap((day) => [day.min, day.max]))
    : 0;

  const loadWeatherForLocation = async (location) => {
    setError('');
    setWeatherLoading(true);

    try {
      const data = await fetchWeather(location);
      setWeatherData(data);
      setSelectedLocation(location);
    } catch (fetchError) {
      setError(fetchError.message || 'Unable to load the weather.');
    } finally {
      setWeatherLoading(false);
    }
  };

  useEffect(() => {
    let ignore = false;

    const loadInitialWeather = async () => {
      setSearchLoading(true);
      setWeatherLoading(true);
      setError('');

      try {
        const matches = await searchLocations(DEFAULT_CITY);

        if (ignore) {
          return;
        }

        setSearchResults(matches);

        if (!matches.length) {
          setWeatherData(null);
          setSelectedLocation(null);
          setError(`No city found for "${DEFAULT_CITY}".`);
          return;
        }

        const initialLocation = matches[0];
        setSelectedLocation(initialLocation);

        const data = await fetchWeather(initialLocation);

        if (ignore) {
          return;
        }

        setWeatherData(data);
      } catch (initialError) {
        if (!ignore) {
          setError(initialError.message || 'Unable to load the dashboard.');
        }
      } finally {
        if (!ignore) {
          setSearchLoading(false);
          setWeatherLoading(false);
        }
      }
    };

    void loadInitialWeather();

    return () => {
      ignore = true;
    };
  }, []);

  const handleSearch = async (event) => {
    event.preventDefault();

    const city = query.trim();
    if (!city) {
      setError('Type a city name first.');
      return;
    }

    setError('');
    setSearchLoading(true);

    try {
      const matches = await searchLocations(city);
      setSearchResults(matches);

      if (!matches.length) {
        setWeatherData(null);
        setSelectedLocation(null);
        setError(`No city found for "${city}".`);
        return;
      }

      await loadWeatherForLocation(matches[0]);
    } catch (searchError) {
      setError(searchError.message || 'Unable to search for that city.');
    } finally {
      setSearchLoading(false);
    }
  };

  const useMyLocation = () => {
    setError('');

    if (!navigator.geolocation) {
      setError('Geolocation is not supported in this browser.');
      return;
    }

    setWeatherLoading(true);
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const location = {
          name: 'Your location',
          country: 'Browser detected',
          admin1: '',
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
        };

        try {
          const data = await fetchWeather(location);
          setWeatherData(data);
          setSelectedLocation(location);
          setSearchResults([]);
          setQuery('Your location');
        } catch (fetchError) {
          setError(fetchError.message || 'Unable to load your live weather.');
        } finally {
          setWeatherLoading(false);
        }
      },
      () => {
        setError('Location access was denied. Search a city instead.');
        setWeatherLoading(false);
      },
      { enableHighAccuracy: false, timeout: 10000 },
    );
  };

  const isBusy = searchLoading || weatherLoading;

  return (
    <main className="relative min-h-screen overflow-hidden text-slate-900">
      <div className="absolute inset-0 -z-10 bg-[radial-gradient(circle_at_top_left,_rgba(56,189,248,0.28),_transparent_30%),radial-gradient(circle_at_top_right,_rgba(251,191,36,0.18),_transparent_25%),linear-gradient(180deg,_#f8fafc_0%,_#e2e8f0_100%)]" />

      <div className="mx-auto flex min-h-screen w-full max-w-7xl flex-col px-4 py-6 sm:px-6 lg:px-8 lg:py-10">
        <header className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-3xl">
            <p className="text-xs font-semibold uppercase tracking-[0.4em] text-sky-700">
              Weather dashboard
            </p>
            <h1 className="mt-3 text-4xl font-semibold tracking-tight text-slate-950 sm:text-5xl lg:text-6xl">
              Live weather at a glance.
            </h1>
            <p className="mt-4 max-w-2xl text-sm leading-6 text-slate-600 sm:text-base">
              Search any city or use your location to see today&apos;s conditions, a trend chart, and the next 5 days.
            </p>
          </div>

          <button
            type="button"
            onClick={useMyLocation}
            className="inline-flex items-center justify-center rounded-full border border-slate-200 bg-white/90 px-5 py-3 text-sm font-semibold text-slate-800 shadow-lg shadow-slate-200/70 backdrop-blur transition hover:-translate-y-0.5 hover:border-sky-200 hover:text-sky-700 disabled:cursor-not-allowed disabled:opacity-60"
            disabled={isBusy}
          >
            Use my location
          </button>
        </header>

        <section className="mt-8 rounded-[2rem] border border-white/70 bg-white/75 p-4 shadow-2xl shadow-slate-300/50 backdrop-blur sm:p-6">
          <form onSubmit={handleSearch} className="flex flex-col gap-3 lg:flex-row">
            <div className="flex-1">
              <label htmlFor="city-search" className="mb-2 block text-sm font-medium text-slate-700">
                Search city
              </label>
              <input
                id="city-search"
                type="text"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Try Delhi, London, Tokyo..."
                className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-sky-400 focus:ring-4 focus:ring-sky-100"
              />
            </div>

            <div className="flex items-end gap-3">
              <button
                type="submit"
                className="inline-flex h-12 items-center justify-center rounded-2xl bg-slate-950 px-6 text-sm font-semibold text-white shadow-lg shadow-slate-400/40 transition hover:-translate-y-0.5 hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60"
                disabled={isBusy}
              >
                {searchLoading ? 'Searching...' : 'Search'}
              </button>
            </div>
          </form>

          {error ? (
            <div className="mt-4 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
              {error}
            </div>
          ) : null}

          {searchResults.length > 1 ? (
            <div className="mt-5">
              <p className="text-sm font-medium text-slate-600">Pick the closest match</p>
              <div className="mt-3 flex flex-wrap gap-3">
                {searchResults.map((location) => {
                  const isSelected =
                    selectedLocation?.latitude === location.latitude &&
                    selectedLocation?.longitude === location.longitude;

                  return (
                    <button
                      key={`${location.latitude}-${location.longitude}-${location.name}`}
                      type="button"
                      onClick={() => {
                        setQuery(location.name);
                        void loadWeatherForLocation(location);
                      }}
                      className={`rounded-2xl border px-4 py-3 text-left transition hover:-translate-y-0.5 ${
                        isSelected
                          ? 'border-sky-300 bg-sky-50 text-sky-900'
                          : 'border-slate-200 bg-white text-slate-700 hover:border-sky-200'
                      }`}
                    >
                      <span className="block text-sm font-semibold">{location.name}</span>
                      <span className="mt-1 block text-xs text-slate-500">
                        {formatLocation(location)}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          ) : null}
        </section>

        {weatherData ? (
          <>
            <section className="mt-8 grid gap-6 xl:grid-cols-[1.08fr_1.35fr]">
              <article className={`relative overflow-hidden rounded-[2rem] ${currentMeta.card} p-6 text-white shadow-2xl shadow-slate-400/40 sm:p-8`}>
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,_rgba(255,255,255,0.22),_transparent_40%)]" />
                <div className="relative flex h-full flex-col">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-[0.35em] text-white/80">
                        Current conditions
                      </p>
                      <h2 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">
                        {currentLocationLabel}
                      </h2>
                      <p className="mt-2 text-sm text-white/85">
                        Updated at {formatTime(weatherData.current.time)}
                      </p>
                    </div>

                    <span className={`rounded-full px-4 py-2 text-sm font-semibold ${currentMeta.chip}`}>
                      {currentMeta.label}
                    </span>
                  </div>

                  <div className="mt-8">
                    <WeatherGauge
                      value={weatherData.current.temperature_2m}
                      low={forecastMin}
                      high={forecastMax}
                      label="Current temperature"
                    />
                  </div>

                  <div className="mt-6 grid gap-3 sm:grid-cols-2">
                    <div className="rounded-3xl bg-white/12 p-4 ring-1 ring-white/15">
                      <p className="text-xs uppercase tracking-[0.2em] text-white/70">Feels like</p>
                      <p className="mt-3 text-3xl font-semibold">
                        {Math.round(weatherData.current.apparent_temperature)}
                        {DEGREE}
                      </p>
                    </div>
                    <div className="rounded-3xl bg-white/12 p-4 ring-1 ring-white/15">
                      <p className="text-xs uppercase tracking-[0.2em] text-white/70">Humidity</p>
                      <p className="mt-3 text-3xl font-semibold">
                        {Math.round(weatherData.current.relative_humidity_2m)}%
                      </p>
                    </div>
                  </div>
                </div>
              </article>

              <article className="rounded-[2rem] border border-slate-200 bg-white/85 p-6 shadow-2xl shadow-slate-300/40 backdrop-blur sm:p-7">
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.35em] text-sky-700">
                      Trend chart
                    </p>
                    <h3 className="mt-2 text-2xl font-semibold text-slate-950">
                      5-day high and low
                    </h3>
                  </div>
                  <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600">
                    Auto timezone
                  </span>
                </div>

                <div className="mt-6">
                  <TemperatureChart days={forecastDays} />
                </div>
              </article>
            </section>

            <section className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
              <MetricCard
                title="Wind speed"
                value={`${Math.round(weatherData.current.wind_speed_10m)} km/h`}
                subtitle="Current wind at your selected location"
                tone="bg-white/90"
              />
              <MetricCard
                title="Rain"
                value={`${weatherData.current.precipitation.toFixed(1)} mm`}
                subtitle="Live precipitation now"
                tone="bg-white/90"
              />
              <MetricCard
                title="Feels like"
                value={`${Math.round(weatherData.current.apparent_temperature)}${DEGREE}`}
                subtitle="Apparent temperature in the open"
                tone="bg-white/90"
              />
              <MetricCard
                title="Code"
                value={`${currentCode}`}
                subtitle={currentMeta.label}
                tone="bg-white/90"
              />
            </section>

            <section className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
              {forecastDays.map((day) => {
                const dayMeta = getWeatherMeta(day.code);

                return (
                  <article
                    key={day.date}
                    className="rounded-[1.75rem] border border-slate-200 bg-white/85 p-4 shadow-lg shadow-slate-200/60 backdrop-blur transition hover:-translate-y-0.5"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <p className="text-sm font-semibold text-slate-950">{formatDay(day.date)}</p>
                      <span className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${dayMeta.chip}`}>
                        {dayMeta.label}
                      </span>
                    </div>

                    <div className="mt-4 flex items-end justify-between">
                      <div>
                        <p className="text-3xl font-semibold text-slate-950">
                          {Math.round(day.max)}
                          {DEGREE}
                        </p>
                        <p className="mt-1 text-sm text-slate-500">
                          Low {Math.round(day.min)}
                          {DEGREE}
                        </p>
                      </div>
                      <div className="text-right text-xs text-slate-500">
                        <p>Rain</p>
                        <p className="mt-1 font-semibold text-slate-700">{day.rain.toFixed(1)} mm</p>
                      </div>
                    </div>
                  </article>
                );
              })}
            </section>
          </>
        ) : (
          <section className="mt-8 grid flex-1 place-items-center rounded-[2rem] border border-dashed border-slate-300/80 bg-white/40 p-8 text-center shadow-inner">
            <div className="max-w-2xl">
              <p className="text-sm font-semibold uppercase tracking-[0.3em] text-sky-700">
                Ready when you are
              </p>
              <h2 className="mt-4 text-3xl font-semibold tracking-tight text-slate-950">
                Search a city or use your location to load the dashboard.
              </h2>
              <p className="mt-3 text-sm leading-6 text-slate-600">
                You will get current temperature, wind, humidity, and a 5-day trend view in a dashboard layout.
              </p>
            </div>
          </section>
        )}
      </div>
    </main>
  );
}

export default WeatherApp;
