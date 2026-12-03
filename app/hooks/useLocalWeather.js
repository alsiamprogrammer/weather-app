"use client";

import { useEffect, useState , useRef } from "react";

const WIND_DIRECTIONS = [
    "N", "NNE", "NE", "ENE",
    "E", "ESE", "SE", "SSE",
    "S", "SSW", "SW", "WSW",
    "W", "WNW", "NW", "NNW",
];

const WMO_DESCRIPTIONS = {
    0: "Clear sky",
    1: "Mainly clear",
    2: "Partly cloudy",
    3: "Overcast",
    45: "Fog",
    48: "Depositing rime fog",
    51: "Light drizzle",
    53: "Moderate drizzle",
    55: "Dense drizzle",
    56: "Light freezing drizzle",
    57: "Dense freezing drizzle",
    61: "Slight rain",
    63: "Moderate rain",
    65: "Heavy rain",
    66: "Light freezing rain",
    67: "Heavy freezing rain",
    71: "Slight snow fall",
    73: "Moderate snow fall",
    75: "Heavy snow fall",
    77: "Snow grains",
    80: "Slight rain showers",
    81: "Moderate rain showers",
    82: "Violent rain showers",
    85: "Slight snow showers",
    86: "Heavy snow showers",
    95: "Thunderstorm",
    96: "Thunderstorm with slight hail",
    99: "Thunderstorm with heavy hail",
};

function degreesToCompass(deg) {
    if (typeof deg !== "number" || Number.isNaN(deg)) return null;
    const index = Math.round((((deg % 360) + 360) % 360) / 22.5) % 16;
    return WIND_DIRECTIONS[index];
}

function getWeatherDescription(code) {
    return WMO_DESCRIPTIONS[code] || "Clear sky";
}

function detectCondition({ code, temperature, wind, rain, snow }) {
    if (snow > 0 || [71, 73, 75, 77, 85, 86].includes(code)) {
        return "snow";
    }
    if (
        rain > 0 ||
        (code >= 51 && code <= 67) ||
        (code >= 80 && code <= 82) ||
        (code >= 95 && code <= 99)
    ) {
        return "rain";
    }
    if ([45, 48].includes(code)) {
        return "fog";
    }
    if (typeof temperature === "number" && temperature >= 32) {
        return "hot";
    }
    if (typeof wind === "number" && wind >= 25) {
        return "windy";
    }
    if (code >= 1 && code <= 3) {
        return "cloudy";
    }
    return "clear";
}

function detectSeason(latitude, timezone, month) {
    if (timezone === "Asia/Dhaka") {
        const bangladeshSeasons = {
            1: "winter",
            2: "spring",
            3: "spring",
            4: "summer",
            5: "summer",
            6: "monsoon",
            7: "monsoon",
            8: "autumn",
            9: "autumn",
            10: "late-autumn",
            11: "late-autumn",
            12: "winter",
        };
        return bangladeshSeasons[month];
    }

    const hemisphere = latitude >= 0 ? "north" : "south";
    const adjustedMonth =
        hemisphere === "south" ? ((month + 5) % 12) + 1 : month;

    if ([12, 1, 2].includes(adjustedMonth)) return "winter";
    if ([3, 4, 5].includes(adjustedMonth)) return "spring";
    if ([6, 7, 8].includes(adjustedMonth)) return "summer";
    return "autumn";
}

function formatOffsetString(offsetSeconds) {
    if (typeof offsetSeconds !== "number") return "+00:00";
    const sign = offsetSeconds >= 0 ? "+" : "-";
    const abs = Math.abs(offsetSeconds);
    const hours = String(Math.floor(abs / 3600)).padStart(2, "0");
    const minutes = String(Math.floor((abs % 3600) / 60)).padStart(2, "0");
    return `${sign}${hours}:${minutes}`;
}

function formatIsoWithOffset(date, timeZone, offsetStr) {
    const parts = new Intl.DateTimeFormat("en-CA", {
        timeZone,
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hour12: false,
    }).formatToParts(date);

    const map = Object.fromEntries(parts.map((p) => [p.type, p.value]));
    return `${map.year}-${map.month}-${map.day}T${map.hour}:${map.minute}:${map.second}${offsetStr}`;
}

function formatLocalDate(date, timeZone) {
    return new Intl.DateTimeFormat("en-CA", {
        timeZone,
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
    }).format(date);
}

function formatTimeHHMM(isoOrDate, timeZone) {
    if (!isoOrDate) return null;
    const d = new Date(isoOrDate);
    if (Number.isNaN(d.getTime())) return null;
    return new Intl.DateTimeFormat("en-GB", {
        timeZone,
        hour: "2-digit",
        minute: "2-digit",
        hour12: false,
    }).format(d);
}

function formatDayLength(sunriseIso, sunsetIso) {
    if (!sunriseIso || !sunsetIso) return null;
    const diffMs = new Date(sunsetIso).getTime() - new Date(sunriseIso).getTime();
    if (Number.isNaN(diffMs) || diffMs <= 0) return null;
    const totalMinutes = Math.round(diffMs / 60000);
    const h = Math.floor(totalMinutes / 60);
    const m = totalMinutes % 60;
    return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}

function formatSolarNoon(sunriseIso, sunsetIso, timeZone) {
    if (!sunriseIso || !sunsetIso) return null;
    const midMs =
        (new Date(sunriseIso).getTime() + new Date(sunsetIso).getTime()) / 2;
    if (Number.isNaN(midMs)) return null;
    return formatTimeHHMM(new Date(midMs), timeZone);
}

function aqiCategory(aqi) {
    if (typeof aqi !== "number") return null;
    if (aqi <= 50) return "Good";
    if (aqi <= 100) return "Moderate";
    if (aqi <= 150) return "Unhealthy for Sensitive Groups";
    if (aqi <= 200) return "Unhealthy";
    if (aqi <= 300) return "Very Unhealthy";
    return "Hazardous";
}

function buildDisplayConfig({ condition, weatherCode, isDay, wind }) {
    const isThunder = [95, 96, 99].includes(weatherCode);

    let background = isDay ? "clear-day" : "clear-night";
    let animationType = isDay ? "clear-sky" : "night-sky";

    if (condition === "rain") {
        background = isThunder ? "thunderstorm" : "rainy";
        animationType = isThunder ? "storm" : "rain";
    } else if (condition === "snow") {
        background = "snowy";
        animationType = "snow";
    } else if (condition === "fog") {
        background = "foggy";
        animationType = "fog";
    } else if (condition === "cloudy") {
        background = isDay ? "partly-cloudy-day" : "partly-cloudy-night";
        animationType = "clouds";
    } else if (condition === "windy") {
        background = isDay ? "windy-day" : "windy-night";
        animationType = "wind";
    }

    const intensity =
        wind >= 35 || isThunder ? "high" : wind >= 15 ? "medium" : "low";

    return {
        display: {
            theme: "auto",
            background,
            animation: {
                enabled: true,
                type: animationType,
                intensity,
                showClouds:
                    condition === "cloudy" ||
                    condition === "rain" ||
                    condition === "fog" ||
                    isThunder,
                showRain: condition === "rain",
                showSnow: condition === "snow",
                showStars: !isDay && (condition === "clear" || condition === "cloudy"),
                showMoon: !isDay && condition !== "snow",
                showSun: isDay && condition !== "rain" && !isThunder,
                showLightning: isThunder,
                showWind: condition === "windy" || wind >= 20,
            },
            effects: {
                particles: true,
                parallax: true,
                glassEffect: true,
                dynamicBackground: true,
            },
        },
    };
}

function average(nums) {
    const valid = nums.filter((n) => typeof n === "number" && !Number.isNaN(n));
    if (!valid.length) return null;
    return Number((valid.reduce((a, b) => a + b, 0) / valid.length).toFixed(1));
}

function round1(val) {
    return typeof val === "number" && !Number.isNaN(val)
        ? Number(val.toFixed(1))
        : null;
}




export default function useLocalWeather({ forecastDays = 7 , MINUTES_MS = 5 * 60 * 1000 } = {}) {
    const [weatherData, setWeatherData] = useState(null);
    const [displayConfig, setDisplayConfig] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const activeRef = useRef(false);
    const controllerRef = useRef(null);

    async function reverseGeocode(latitude, longitude, signal) {
        try {
            const res = await fetch(
                `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${latitude}&lon=${longitude}`,
                {
                    signal,
                    headers: {
                        "Accept-Language": "en",
                    },
                }
            );

            if (!res.ok) return {};

            const geo = await res.json();
            const addr = geo.address || {};

            const city =
                addr.city ||
                addr.city_district ||
                addr.county ||
                addr.state_district ||
                null;

            const upazila =
                addr.town ||
                addr.municipality ||
                addr.suburb ||
                null;

            const name =
                addr.village ||
                addr.suburb ||
                addr.town ||
                addr.city ||
                upazila ||
                city;

            return {
                name,
                city,
                upazila,
                region: addr.state || null,
                country: addr.country || null,
                countryCode: addr.country_code
                    ? addr.country_code.toUpperCase()
                    : null,
            };
        } catch (err) {
            if (err.name === "AbortError") throw err;
            return {};
        }
    }

    async function getLocation(signal) {
        try {
            const position = await new Promise((resolve, reject) => {
                if (!navigator.geolocation) {
                    reject(new Error("Geolocation unavailable"));
                    return;
                }
                navigator.geolocation.getCurrentPosition(resolve, reject, {
                    enableHighAccuracy: false,
                    timeout: 10000,
                    maximumAge: 600000,
                });
            });

            if (signal.aborted) {
                throw new DOMException("Aborted", "AbortError");
            }

            const latitude = position.coords.latitude;
            const longitude = position.coords.longitude;
            const place = await reverseGeocode(latitude, longitude, signal);

            return {
                name: place.name ?? place.city ?? null,
                city: place.city ?? null,
                region: place.region ?? null,
                country: place.country ?? null,
                countryCode: place.countryCode ?? null,
                latitude,
                longitude,
            };
        } catch (err) {
            if (err.name === "AbortError") throw err;

            const response = await fetch("https://ipwho.is/", { signal });

            if (!response.ok) {
                throw new Error("Unable to detect location");
            }

            const data = await response.json();
            if (!data.success) {
                throw new Error("IP location detection failed");
            }

            return {
                name: data.city || data.region || null,
                city: data.city || null,
                region: data.region || null,
                country: data.country || null,
                countryCode: data.country_code || null,
                latitude: Number(Number(data.latitude).toFixed(2)),
                longitude: Number(Number(data.longitude).toFixed(2)),
            };
        }
    }

    async function getWeather({ isBackground = false } = {}) {
        // Abort any previous in-flight request before starting a new one
        controllerRef.current?.abort();
        const controller = new AbortController();
        controllerRef.current = controller;
        const { signal } = controller;

        try {
            if (!isBackground && activeRef.current) {
                setLoading(true);
            }
            if (activeRef.current) {
                setError(null);
            }

            const loc = await getLocation(signal);

            const forecastParams = new URLSearchParams({
                latitude: loc.latitude,
                longitude: loc.longitude,
                current: [
                    "temperature_2m",
                    "apparent_temperature",
                    "relative_humidity_2m",
                    "dew_point_2m",
                    "precipitation",
                    "rain",
                    "snowfall",
                    "weather_code",
                    "cloud_cover",
                    "pressure_msl",
                    "wind_speed_10m",
                    "wind_direction_10m",
                    "wind_gusts_10m",
                    "is_day",
                ].join(","),
                hourly: [
                    "temperature_2m",
                    "apparent_temperature",
                    "weather_code",
                    "is_day",
                    "relative_humidity_2m",
                    "precipitation_probability",
                    "precipitation",
                    "rain",
                    "snowfall",
                    "cloud_cover",
                    "uv_index",
                    "wind_speed_10m",
                    "wind_direction_10m",
                    "wind_gusts_10m",
                    "visibility",
                    "pressure_msl",
                    "dew_point_2m",
                ].join(","),
                daily: [
                    "weather_code",
                    "temperature_2m_max",
                    "temperature_2m_min",
                    "apparent_temperature_max",
                    "apparent_temperature_min",
                    "precipitation_sum",
                    "rain_sum",
                    "snowfall_sum",
                    "precipitation_probability_max",
                    "wind_speed_10m_max",
                    "wind_gusts_10m_max",
                    "wind_direction_10m_dominant",
                    "uv_index_max",
                    "sunrise",
                    "sunset",
                ].join(","),
                timezone: "auto",
                forecast_days: String(forecastDays),
            });

            const aqParams = new URLSearchParams({
                latitude: loc.latitude,
                longitude: loc.longitude,
                current: [
                    "us_aqi",
                    "pm10",
                    "pm2_5",
                    "carbon_monoxide",
                    "nitrogen_dioxide",
                    "sulphur_dioxide",
                    "ozone",
                ].join(","),
                timezone: "auto",
            });

            const [weatherRes, aqRes] = await Promise.all([
                fetch(`https://api.open-meteo.com/v1/forecast?${forecastParams}`, {
                    signal,
                }),
                fetch(`https://air-quality-api.open-meteo.com/v1/air-quality?${aqParams}`, {
                    signal,
                }).catch((err) => {
                    if (err.name === "AbortError") throw err;
                    return null;
                }),
            ]);

            if (!weatherRes.ok) {
                throw new Error("Weather API request failed");
            }

            const data = await weatherRes.json();
            const aqData = aqRes && aqRes.ok ? await aqRes.json() : null;

            const current = data.current || {};
            const hourly = data.hourly || {};
            const daily = data.daily || {};
            const aqCurrent = aqData?.current || {};

            const timezone = data.timezone || "UTC";
            const offsetStr = formatOffsetString(data.utc_offset_seconds);
            const now = new Date();
            const isoNow = formatIsoWithOffset(now, timezone, offsetStr);
            const nextUpdateIso = formatIsoWithOffset(
                new Date(now.getTime() + MINUTES_MS),
                timezone,
                offsetStr
            );
            const localDate = formatLocalDate(now, timezone);

            const localMonth = Number(
                new Intl.DateTimeFormat("en-US", {
                    timeZone: timezone,
                    month: "numeric",
                }).format(now)
            );

            const hemisphere = loc.latitude >= 0 ? "north" : "south";
            const season = detectSeason(loc.latitude, timezone, localMonth);

            const code = current.weather_code ?? 0;
            const temperature = current.temperature_2m ?? null;
            const windSpeed = current.wind_speed_10m ?? 0;
            const rain = current.rain ?? 0;
            const snow = current.snowfall ?? 0;
            const isDay = current.is_day === 1;

            const condition = detectCondition({
                code,
                temperature,
                wind: windSpeed,
                rain,
                snow,
            });

            // Find current hour index in hourly arrays
            const currentHourPrefix = isoNow.slice(0, 13);
            let currentHourIdx = (hourly.time || []).findIndex((t) =>
                t.startsWith(currentHourPrefix)
            );
            if (currentHourIdx === -1) currentHourIdx = 0;

            const currentVisibilityKm =
                typeof hourly.visibility?.[currentHourIdx] === "number"
                    ? round1(hourly.visibility[currentHourIdx] / 1000)
                    : null;

            const currentUv =
                isDay && typeof hourly.uv_index?.[currentHourIdx] === "number"
                    ? round1(hourly.uv_index[currentHourIdx])
                    : 0;

            const currentPrecipProb =
                hourly.precipitation_probability?.[currentHourIdx] ?? 0;

            // Build Hourly Forecast JSON array (next 24 hours from now)
            const hourlyForecast = [];
            for (let i = 0; i < (hourly.time || []).length; i++) {
                const slotTime = hourly.time[i];
                if (slotTime < isoNow.slice(0, 16)) continue;
                if (hourlyForecast.length >= 24) break;

                const hTemp = hourly.temperature_2m?.[i] ?? null;
                const hCode = hourly.weather_code?.[i] ?? 0;
                const hWind = hourly.wind_speed_10m?.[i] ?? 0;
                const hRain = hourly.rain?.[i] ?? 0;
                const hSnow = hourly.snowfall?.[i] ?? 0;
                const hDeg = hourly.wind_direction_10m?.[i] ?? null;
                const hVis =
                    typeof hourly.visibility?.[i] === "number"
                        ? round1(hourly.visibility[i] / 1000)
                        : null;

                hourlyForecast.push({
                    time: `${slotTime}:00${offsetStr}`.replace(
                        `:00:00${offsetStr}`,
                        `:00${offsetStr}`
                    ),
                    temperature: hTemp,
                    feelsLike: hourly.apparent_temperature?.[i] ?? null,
                    condition: detectCondition({
                        code: hCode,
                        temperature: hTemp,
                        wind: hWind,
                        rain: hRain,
                        snow: hSnow,
                    }),
                    description: getWeatherDescription(hCode),
                    weatherCode: hCode,
                    isDay: hourly.is_day?.[i] === 1,
                    humidity: hourly.relative_humidity_2m?.[i] ?? null,
                    precipitationProbability:
                        hourly.precipitation_probability?.[i] ?? 0,
                    precipitation: hourly.precipitation?.[i] ?? 0,
                    rain: hRain,
                    snow: hSnow,
                    cloudCover: hourly.cloud_cover?.[i] ?? null,
                    uvIndex: round1(hourly.uv_index?.[i] ?? 0),
                    windSpeed: hWind,
                    windDirection: degreesToCompass(hDeg),
                    windDirectionDegrees: hDeg,
                    windGust: hourly.wind_gusts_10m?.[i] ?? null,
                    visibility: hVis,
                    pressure:
                        hourly.pressure_msl?.[i] != null
                            ? Math.round(hourly.pressure_msl[i])
                            : null,
                    dewPoint: hourly.dew_point_2m?.[i] ?? null,
                });
            }

            // Build Daily Forecast JSON array
            const dailyForecast = (daily.time || []).map((dateStr, idx) => {
                const dayHoursTemps = [];
                const dayHoursHumidity = [];
                const dayHoursCloud = [];
                const dayHoursVis = [];
                const dayHoursPressure = [];
                const dayHoursDew = [];

                let morningTemp = null;
                let afternoonTemp = null;
                let eveningTemp = null;
                let nightTemp = null;

                (hourly.time || []).forEach((hTime, hIdx) => {
                    if (!hTime.startsWith(dateStr)) return;
                    const hourOfDay = Number(hTime.slice(11, 13));
                    const tVal = hourly.temperature_2m?.[hIdx];

                    if (typeof tVal === "number") {
                        dayHoursTemps.push(tVal);
                        if (hourOfDay === 9 && morningTemp === null) morningTemp = tVal;
                        if (hourOfDay === 15 && afternoonTemp === null) afternoonTemp = tVal;
                        if (hourOfDay === 18 && eveningTemp === null) eveningTemp = tVal;
                        if (hourOfDay === 21 && nightTemp === null) nightTemp = tVal;
                    }
                    if (typeof hourly.relative_humidity_2m?.[hIdx] === "number") {
                        dayHoursHumidity.push(hourly.relative_humidity_2m[hIdx]);
                    }
                    if (typeof hourly.cloud_cover?.[hIdx] === "number") {
                        dayHoursCloud.push(hourly.cloud_cover[hIdx]);
                    }
                    if (typeof hourly.visibility?.[hIdx] === "number") {
                        dayHoursVis.push(hourly.visibility[hIdx] / 1000);
                    }
                    if (typeof hourly.pressure_msl?.[hIdx] === "number") {
                        dayHoursPressure.push(hourly.pressure_msl[hIdx]);
                    }
                    if (typeof hourly.dew_point_2m?.[hIdx] === "number") {
                        dayHoursDew.push(hourly.dew_point_2m[hIdx]);
                    }
                });

                const dCode = daily.weather_code?.[idx] ?? 0;
                const dMin = daily.temperature_2m_min?.[idx] ?? null;
                const dMax = daily.temperature_2m_max?.[idx] ?? null;
                const dWind = daily.wind_speed_10m_max?.[idx] ?? 0;
                const dRain = daily.rain_sum?.[idx] ?? 0;
                const dSnow = daily.snowfall_sum?.[idx] ?? 0;
                const dDeg = daily.wind_direction_10m_dominant?.[idx] ?? null;
                const sunriseIso = daily.sunrise?.[idx] || null;
                const sunsetIso = daily.sunset?.[idx] || null;

                return {
                    date: dateStr,
                    condition: detectCondition({
                        code: dCode,
                        temperature: dMax,
                        wind: dWind,
                        rain: dRain,
                        snow: dSnow,
                    }),
                    description: getWeatherDescription(dCode),
                    weatherCode: dCode,

                    temperature: {
                        min: dMin,
                        max: dMax,
                        morning: morningTemp ?? average(dayHoursTemps.slice(6, 12)),
                        afternoon: afternoonTemp ?? average(dayHoursTemps.slice(12, 18)),
                        evening: eveningTemp ?? average(dayHoursTemps.slice(18, 22)),
                        night: nightTemp ?? average(dayHoursTemps.slice(21, 24)),
                    },

                    feelsLike: {
                        min: daily.apparent_temperature_min?.[idx] ?? null,
                        max: daily.apparent_temperature_max?.[idx] ?? null,
                    },

                    humidity: {
                        average:
                            dayHoursHumidity.length > 0
                                ? Math.round(average(dayHoursHumidity))
                                : null,
                        min:
                            dayHoursHumidity.length > 0
                                ? Math.min(...dayHoursHumidity)
                                : null,
                        max:
                            dayHoursHumidity.length > 0
                                ? Math.max(...dayHoursHumidity)
                                : null,
                    },

                    precipitation: {
                        probability:
                            daily.precipitation_probability_max?.[idx] ?? 0,
                        total: daily.precipitation_sum?.[idx] ?? 0,
                        rain: dRain,
                        snow: dSnow,
                    },

                    wind: {
                        speed: dWind,
                        direction: degreesToCompass(dDeg),
                        directionDegrees: dDeg,
                        gust: daily.wind_gusts_10m_max?.[idx] ?? null,
                    },

                    uvIndex: {
                        max: round1(daily.uv_index_max?.[idx] ?? null),
                    },

                    cloudCover:
                        dayHoursCloud.length > 0
                            ? Math.round(average(dayHoursCloud))
                            : null,
                    visibility:
                        dayHoursVis.length > 0 ? round1(average(dayHoursVis)) : null,
                    pressure:
                        dayHoursPressure.length > 0
                            ? Math.round(average(dayHoursPressure))
                            : null,
                    dewPoint:
                        dayHoursDew.length > 0 ? round1(average(dayHoursDew)) : null,

                    sun: {
                        sunrise: formatTimeHHMM(sunriseIso, timezone),
                        sunset: formatTimeHHMM(sunsetIso, timezone),
                        dayLength: formatDayLength(sunriseIso, sunsetIso),
                    },

                    moon: {
                        phase: null,
                        illumination: null,
                    },
                };
            });

            const todaySunriseIso = daily.sunrise?.[0] || null;
            const todaySunsetIso = daily.sunset?.[0] || null;
            const sunriseFormatted = formatTimeHHMM(todaySunriseIso, timezone);
            const sunsetFormatted = formatTimeHHMM(todaySunsetIso, timezone);
            const aqiVal = aqCurrent.us_aqi ?? null;

            const completePayload = {
                location: {
                    name: loc.name,
                    city: loc.city,
                    region: loc.region,
                    country: loc.country,
                    countryCode: loc.countryCode,
                    latitude: loc.latitude,
                    longitude: loc.longitude,
                    timezone,
                    timezoneOffset: offsetStr,
                    localTime: isoNow,
                    localDate,
                    hemisphere,
                    elevation: data.elevation ?? null,
                },

                current: {
                    condition,
                    description: getWeatherDescription(code),
                    weatherCode: code,
                    isDay,

                    temperature,
                    feelsLike: current.apparent_temperature ?? null,
                    minTemperature: daily.temperature_2m_min?.[0] ?? null,
                    maxTemperature: daily.temperature_2m_max?.[0] ?? null,

                    humidity: current.relative_humidity_2m ?? null,
                    dewPoint: current.dew_point_2m ?? null,
                    pressure:
                        current.pressure_msl != null
                            ? Math.round(current.pressure_msl)
                            : null,
                    visibility: currentVisibilityKm,
                    cloudCover: current.cloud_cover ?? null,

                    uvIndex: currentUv,

                    wind: {
                        speed: windSpeed,
                        direction: degreesToCompass(current.wind_direction_10m),
                        directionDegrees: current.wind_direction_10m ?? null,
                        gust: current.wind_gusts_10m ?? null,
                    },

                    precipitation: {
                        total: current.precipitation ?? 0,
                        rain,
                        snow,
                        probability: currentPrecipProb,
                    },

                    sun: {
                        sunrise: sunriseFormatted,
                        sunset: sunsetFormatted,
                    },

                    updatedAt: isoNow,
                },

                forecast: {
                    hourly: hourlyForecast,
                    daily: dailyForecast,
                },

                airQuality: {
                    aqi: aqiVal,
                    category: aqiCategory(aqiVal),
                    pm2_5: aqCurrent.pm2_5 ?? null,
                    pm10: aqCurrent.pm10 ?? null,
                    co: aqCurrent.carbon_monoxide ?? null,
                    no2: aqCurrent.nitrogen_dioxide ?? null,
                    so2: aqCurrent.sulphur_dioxide ?? null,
                    o3: aqCurrent.ozone ?? null,
                    updatedAt: aqCurrent.time
                        ? `${aqCurrent.time}:00${offsetStr}`
                        : null,
                },

                astronomy: {
                    sun: {
                        sunrise: sunriseFormatted,
                        sunset: sunsetFormatted,
                        solarNoon: formatSolarNoon(
                            todaySunriseIso,
                            todaySunsetIso,
                            timezone
                        ),
                        dayLength: formatDayLength(todaySunriseIso, todaySunsetIso),
                    },
                    moon: {
                        phase: null,
                        illumination: null,
                        moonrise: null,
                        moonset: null,
                        isMoonUp: null,
                    },
                },

                environment: {
                    season,
                    hemisphere,
                    isDay,
                    uvMax: round1(daily.uv_index_max?.[0] ?? null),
                    pollen: {
                        tree: null,
                        grass: null,
                        weed: null,
                        overall: null,
                    },
                },

                alerts: [],

                units: {
                    temperature: "celsius",
                    windSpeed: "km/h",
                    pressure: "hPa",
                    precipitation: "mm",
                    visibility: "km",
                    humidity: "%",
                    cloudCover: "%",
                    uvIndex: "index",
                    aqi: "index",
                },

                metadata: {
                    provider: "open-meteo",
                    sources: aqData
                        ? ["open-meteo-forecast", "open-meteo-air-quality", "nominatim"]
                        : ["open-meteo-forecast", "nominatim"],
                    lastUpdated: isoNow,
                    nextUpdate: nextUpdateIso,
                    isLive: true,
                },
            };

            const nextDisplay = buildDisplayConfig({
                condition,
                weatherCode: code,
                isDay,
                wind: windSpeed,
            });

            if (activeRef.current && !signal.aborted) {
                setWeatherData(completePayload);
                setDisplayConfig(nextDisplay);
            }
        } catch (err) {
            if (err.name === "AbortError") return;
            if (activeRef.current) {
                setError(err.message || "Failed to fetch weather data");
            }
        } finally {
            if (activeRef.current && !signal.aborted) {
                setLoading(false);
            }
        }
    }

    useEffect(() => {
        activeRef.current = true;

        getWeather({ isBackground: false });

        const interval = setInterval(() => {
            getWeather({ isBackground: true });
        }, MINUTES_MS);

        return () => {
            activeRef.current = false;
            clearInterval(interval);
            controllerRef.current?.abort();
        };
    }, [forecastDays]);

    return { weatherData, displayConfig , MINUTES_MS , loading, error };
}