
"use client";

import useLocalWeather from "@/app/hooks/useLocalWeather";

function getWeatherIcon(condition, isDay = true) {
  const icons = {
    clear: isDay ? "☀️" : "🌙",
    cloudy: isDay ? "⛅" : "☁️",
    rain: "🌧️",
    snow: "❄️",
    fog: "🌫️",
    windy: "💨",
    hot: "🔥",
  };

  return icons[condition] || "🌤️";
}

function formatHour(time) {
  if (!time) return "--";
  return new Intl.DateTimeFormat("en-US", {
    hour: "numeric",
    hour12: true,
    timeZone: "Asia/Dhaka",
  }).format(new Date(time));
}

function formatDay(date, index) {
  if (index === 0) return "Today";

  return new Intl.DateTimeFormat("en-US", {
    weekday: "short",
    timeZone: "Asia/Dhaka",
  }).format(new Date(`${date}T12:00:00`));
}

function WeatherCard({ title, value, unit, icon, description }) {
  return (
    <div className="rounded-2xl border border-white/10 bg-white/[0.05] p-4 sm:p-5 hover:bg-white/[0.08] transition">
      <div className="flex items-center justify-between">
        <p className="text-sm text-slate-400">{title}</p>
        <span className="text-xl">{icon}</span>
      </div>

      <div className="mt-4">
        <h3 className="text-2xl sm:text-3xl font-semibold text-white">
          {value ?? "--"}
          {unit}
        </h3>

        {description && (
          <p className="text-xs text-slate-500 mt-2">
            {description}
          </p>
        )}
      </div>
    </div>
  );
}

function SectionTitle({ title, subtitle }) {
  return (
    <div className="mb-5">
      <h2 className="text-lg font-semibold text-white">{title}</h2>
      {subtitle && (
        <p className="text-sm text-slate-500 mt-1">{subtitle}</p>
      )}
    </div>
  );
}

export default function WeatherTestPage() {
  const {
    weatherData,
    displayConfig,
    loading,
    error,
    MINUTES_MS = 6000,
  } = useLocalWeather();


  console.log("Weather Data:", weatherData);

  if (loading) {
    return (
      <main className="min-h-screen bg-[#080d18] flex items-center justify-center text-white">
        <div className="text-center">
          <div className="text-6xl animate-pulse mb-5">🌤️</div>
          <h2 className="text-xl font-semibold">
            Getting Weather Data
          </h2>
          <p className="text-sm text-slate-400 mt-2">
            Detecting your location...
          </p>
        </div>
      </main>
    );
  }

  if (error || !weatherData) {
    return (
      <main className="min-h-screen bg-[#080d18] flex items-center justify-center p-5">
        <div className="text-center text-white">
          <div className="text-5xl mb-4">🌧️</div>
          <h2 className="text-xl font-bold">Weather Unavailable</h2>
          <p className="text-slate-400 mt-2">
            {error || "Unable to load weather information."}
          </p>
        </div>
      </main>
    );
  }

  const { location, current, forecast, airQuality, astronomy } =
    weatherData;

  const hourly = forecast?.hourly || [];
  const daily = forecast?.daily || [];

  const conditionIcon = getWeatherIcon(
    current?.condition,
    current?.isDay
  );

  const details = [
    {
      title: "Feels Like",
      value: current?.feelsLike,
      unit: "°",
      icon: "🌡️",
      description: "Temperature perception",
    },
    {
      title: "Humidity",
      value: current?.humidity,
      unit: "%",
      icon: "💧",
      description: "Relative humidity",
    },
    {
      title: "Wind Speed",
      value: current?.wind?.speed,
      unit: " km/h",
      icon: "💨",
      description: current?.wind?.direction || "Wind",
    },
    {
      title: "Pressure",
      value: current?.pressure,
      unit: " hPa",
      icon: "🌡️",
      description: "Atmospheric pressure",
    },
    {
      title: "Visibility",
      value: current?.visibility,
      unit: " km",
      icon: "👁️",
      description: "Current visibility",
    },
    {
      title: "UV Index",
      value: current?.uvIndex,
      unit: "",
      icon: "☀️",
      description: "Ultraviolet radiation",
    },
  ];

  return (
    <main className="min-h-screen bg-[#080d18] text-white px-4 py-6 sm:px-6 lg:px-10">

      <div className="max-w-7xl mx-auto">

        {/* Header */}
        <header className="flex flex-wrap items-center justify-between gap-4 mb-8">

          <div>
            <div className="flex items-center gap-2">
              <span className="text-2xl">🌤️</span>
              <h1 className="text-xl font-bold">
                Weather<span className="text-sky-400">ly</span>
              </h1>
            </div>

            <p className="text-xs text-slate-500 mt-1">
              Your personal weather forecast
            </p>
          </div>

          <div className="flex items-center gap-2 rounded-full border border-emerald-500/20 bg-emerald-500/10 px-4 py-2">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span className="text-xs text-emerald-400 font-medium">
              Live Weather
            </span>
          </div>

        </header>

        {/* Main Weather */}
        <section className="relative overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-br from-[#173b62] via-[#142c4a] to-[#101827] p-6 sm:p-10 mb-6">

          <div className="absolute -right-20 -top-24 w-80 h-80 bg-sky-400/10 blur-3xl rounded-full" />

          <div className="relative grid md:grid-cols-2 gap-8 items-center">

            <div>

              <div className="flex items-center gap-2 text-sky-200 mb-5">
                <span>📍</span>
                <span className="font-medium">
                  {location?.name || location?.city || "Unknown Location"}
                </span>
              </div>

              <p className="text-sm text-slate-300">
                {location?.city || location?.region}
                {location?.country ? `, ${location.country}` : ""}
              </p>

              <h2 className="text-7xl sm:text-8xl font-light tracking-tight mt-5">
                {current?.temperature ?? "--"}°
              </h2>

              <p className="text-xl font-medium text-sky-100 mt-3">
                {current?.description || "Weather"}
              </p>

              <div className="flex flex-wrap gap-4 text-sm text-slate-300 mt-5">
                <span>
                  H: {current?.maxTemperature ?? "--"}°
                </span>
                <span>
                  L: {current?.minTemperature ?? "--"}°
                </span>
                <span>
                  Feels like {current?.feelsLike ?? "--"}°
                </span>
              </div>

            </div>

            <div className="flex justify-center md:justify-end">
              <div className="text-[130px] sm:text-[180px] leading-none drop-shadow-2xl">
                {conditionIcon}
              </div>
            </div>

          </div>

          <div className="relative border-t border-white/10 mt-8 pt-5 flex flex-wrap justify-between gap-3 text-sm text-slate-300">

            <span>
              💧 Humidity: {current?.humidity ?? "--"}%
            </span>

            <span>
              💨 Wind: {current?.wind?.speed ?? "--"} km/h
            </span>

            <span>
              ☁️ Cloud: {current?.cloudCover ?? "--"}%
            </span>

          </div>

        </section>

        {/* Hourly Forecast */}
        <section className="rounded-2xl border border-white/10 bg-[#111827] p-5 sm:p-6 mb-6">

          <SectionTitle
            title="Today's Forecast"
            subtitle="Weather conditions throughout the day"
          />

          <div className="flex gap-4 overflow-x-auto pb-3">

            {hourly.slice(0, 24).map((item, index) => (

              <div
                key={item.time || index}
                className={`min-w-[85px] rounded-xl p-4 text-center border ${
                  index === 0
                    ? "bg-sky-500/15 border-sky-400/30"
                    : "bg-white/[0.03] border-white/5"
                }`}
              >

                <p className="text-xs text-slate-400">
                  {index === 0 ? "Now" : formatHour(item.time)}
                </p>

                <div className="text-3xl my-4">
                  {getWeatherIcon(item.condition, item.isDay)}
                </div>

                <p className="text-lg font-semibold">
                  {item.temperature ?? "--"}°
                </p>

                <p className="text-xs text-slate-500 mt-2">
                  {item.precipitationProbability ?? 0}% rain
                </p>

              </div>

            ))}

          </div>

        </section>

        {/* Main Content Grid */}
        <div className="grid lg:grid-cols-3 gap-6">

          {/* 7 Day Forecast */}
          <section className="lg:col-span-2 rounded-2xl border border-white/10 bg-[#111827] p-5 sm:p-6">

            <SectionTitle
              title="7-Day Forecast"
              subtitle="The weather for the upcoming days"
            />

            <div className="space-y-2">

              {daily.map((item, index) => (

                <div
                  key={item.date || index}
                  className="grid grid-cols-[65px_45px_1fr_1fr] sm:grid-cols-[90px_55px_1fr_1fr] items-center gap-3 border-b border-white/5 py-3 last:border-0"
                >

                  <span className="text-sm text-slate-300">
                    {formatDay(item.date, index)}
                  </span>

                  <span className="text-2xl">
                    {getWeatherIcon(item.condition, true)}
                  </span>

                  <span className="text-xs text-slate-400 text-center">
                    {item.description}
                  </span>

                  <div className="flex justify-end gap-3 text-sm font-medium">
                    <span className="text-white">
                      {item.temperature?.max ?? "--"}°
                    </span>
                    <span className="text-slate-500">
                      {item.temperature?.min ?? "--"}°
                    </span>
                  </div>

                </div>

              ))}

            </div>

          </section>

          {/* Air Quality */}
          <section className="rounded-2xl border border-white/10 bg-[#111827] p-5 sm:p-6">

            <SectionTitle
              title="Air Quality"
              subtitle="Current air pollution levels"
            />

            <div className="mb-6">

              <p className="text-5xl font-semibold text-amber-400">
                {airQuality?.aqi ?? "--"}
              </p>

              <p className="text-sm text-slate-400 mt-2">
                US Air Quality Index
              </p>

              <p className="text-sm font-medium text-amber-400 mt-3">
                {airQuality?.category || "Unavailable"}
              </p>

            </div>

            <div className="h-2 rounded-full bg-gradient-to-r from-emerald-400 via-yellow-400 via-orange-400 to-red-500 mb-6" />

            <div className="space-y-4">

              {[
                ["PM2.5", airQuality?.pm2_5, "μg/m³"],
                ["PM10", airQuality?.pm10, "μg/m³"],
                ["Ozone", airQuality?.o3, "μg/m³"],
                ["CO", airQuality?.co, "μg/m³"],
                ["NO₂", airQuality?.no2, "μg/m³"],
                ["SO₂", airQuality?.so2, "μg/m³"],
              ].map(([name, value, unit]) => (

                <div
                  key={name}
                  className="flex justify-between items-center text-sm"
                >
                  <span className="text-slate-400">{name}</span>
                  <span className="text-white font-medium">
                    {value ?? "--"} {value != null ? unit : ""}
                  </span>
                </div>

              ))}

            </div>

          </section>

        </div>

        {/* Weather Details */}
        <section className="mt-6">

          <SectionTitle
            title="Weather Details"
            subtitle="More information about current weather conditions"
          />

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">

            {details.map((item) => (
              <WeatherCard
                key={item.title}
                {...item}
              />
            ))}

          </div>

        </section>

        {/* Sun Information */}
        <section className="rounded-2xl border border-white/10 bg-gradient-to-r from-[#182b46] to-[#111827] p-5 sm:p-7 mt-6">

          <SectionTitle
            title="Sunrise & Sunset"
            subtitle="Today's solar information"
          />

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-6">

            <div>
              <p className="text-sm text-slate-400">🌅 Sunrise</p>
              <p className="text-2xl font-semibold mt-2">
                {astronomy?.sun?.sunrise ?? "--"}
              </p>
            </div>

            <div>
              <p className="text-sm text-slate-400">🌇 Sunset</p>
              <p className="text-2xl font-semibold mt-2">
                {astronomy?.sun?.sunset ?? "--"}
              </p>
            </div>

            <div>
              <p className="text-sm text-slate-400">☀️ Solar Noon</p>
              <p className="text-2xl font-semibold mt-2">
                {astronomy?.sun?.solarNoon ?? "--"}
              </p>
            </div>

            <div>
              <p className="text-sm text-slate-400">⏱️ Day Length</p>
              <p className="text-2xl font-semibold mt-2">
                {astronomy?.sun?.dayLength ?? "--"}
              </p>
            </div>

          </div>

        </section>

        {/* Footer */}
        <footer className="text-center py-8">

          <p className="text-sm text-slate-400">
            Weather data powered by{" "}
            <span className="text-sky-400 font-medium">
              Open-Meteo
            </span>
          </p>

          <p className="text-xs text-slate-600 mt-2">
            Last updated: {current?.updatedAt || "Unknown"}
          </p>

        </footer>

      </div>

    </main>
  );
}
