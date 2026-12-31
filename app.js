const form = document.getElementById("form");
const cityInput = document.getElementById("city");
const searchButton = document.getElementById("searchButton");
const statusMessage = document.getElementById("status");
const weatherSection = document.getElementById("weather");
const forecastContainer = document.getElementById("forecast");

const GEOCODING_URL = "https://geocoding-api.open-meteo.com/v1/search";
const FORECAST_URL = "https://api.open-meteo.com/v1/forecast";
const LAST_CITY_KEY = "weatherly-last-city";

const weatherDescriptions = {
  0:  { label: "Clear sky", icon: "☀" },
  1:  { label: "Mainly clear", icon: "🌤" },
  2:  { label: "Partly cloudy", icon: "⛅" },
  3:  { label: "Overcast", icon: "☁" },
  45: { label: "Fog", icon: "🌫" },
  48: { label: "Rime fog", icon: "🌫" },
  51: { label: "Light drizzle", icon: "🌦" },
  53: { label: "Drizzle", icon: "🌦" },
  55: { label: "Heavy drizzle", icon: "🌧" },
  56: { label: "Freezing drizzle", icon: "🌧" },
  57: { label: "Heavy freezing drizzle", icon: "🌧" },
  61: { label: "Slight rain", icon: "🌦" },
  63: { label: "Moderate rain", icon: "🌧" },
  65: { label: "Heavy rain", icon: "🌧" },
  66: { label: "Freezing rain", icon: "🌧" },
  67: { label: "Heavy freezing rain", icon: "🌧" },
  71: { label: "Slight snow", icon: "🌨" },
  73: { label: "Moderate snow", icon: "❄" },
  75: { label: "Heavy snow", icon: "❄" },
  77: { label: "Snow grains", icon: "❄" },
  80: { label: "Rain showers", icon: "🌦" },
  81: { label: "Moderate showers", icon: "🌧" },
  82: { label: "Heavy showers", icon: "⛈" },
  85: { label: "Snow showers", icon: "🌨" },
  86: { label: "Heavy snow showers", icon: "🌨" },
  95: { label: "Thunderstorm", icon: "⛈" },
  96: { label: "Thunderstorm with hail", icon: "⛈" },
  99: { label: "Heavy thunderstorm with hail", icon: "⛈" }
};

function describeWeather(code) {
  return weatherDescriptions[code] || { label: "Unknown conditions", icon: "◌" };
}

async function fetchJson(url, fallbackMessage) {
  let response;
  try {
    response = await fetch(url);
  } catch (error) {
    throw new Error("Network problem. Check your internet connection and try again.");
  }

  if (!response.ok) {
    throw new Error(fallbackMessage);
  }

  try {
    return await response.json();
  } catch (error) {
    throw new Error("The weather service returned an unreadable response.");
  }
}

async function findCity(name) {
  const url = `${GEOCODING_URL}?count=1&language=en&format=json&name=${encodeURIComponent(name)}`;
  const data = await fetchJson(url, "The city search service is not responding.");

  if (!data.results || data.results.length === 0) {
    throw new Error("City not found. Check the spelling or try a nearby city.");
  }

  const city = data.results[0];
  return {
    name: city.name,
    country: city.country || "",
    admin: city.admin1 || "",
    latitude: city.latitude,
    longitude: city.longitude
  };
}

async function getWeather(latitude, longitude) {
  const params = new URLSearchParams({
    latitude: String(latitude),
    longitude: String(longitude),
    current: "temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,weather_code,wind_speed_10m",
    daily: "weather_code,temperature_2m_max,temperature_2m_min",
    forecast_days: "5",
    timezone: "auto"
  });

  return fetchJson(`${FORECAST_URL}?${params.toString()}`, "Could not load the weather forecast.");
}

function formatDay(dateString, index) {
  if (index === 0) return "Today";
  const date = new Date(`${dateString}T12:00:00`);
  return date.toLocaleDateString(undefined, { weekday: "short" });
}

function renderWeather(city, data) {
  const current = data.current;
  const details = describeWeather(current.weather_code);

  document.getElementById("location").textContent =
    [city.name, city.admin, city.country].filter(Boolean).join(", ");
  document.getElementById("updated").textContent =
    `Local time · ${new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}`;
  document.getElementById("temperature").textContent = Math.round(current.temperature_2m);
  document.getElementById("condition").textContent = details.label;
  document.getElementById("currentIcon").textContent = details.icon;
  document.getElementById("wind").textContent = `${Math.round(current.wind_speed_10m)} km/h`;
  document.getElementById("code").textContent = current.weather_code;

  forecastContainer.replaceChildren();

  data.daily.time.forEach((date, index) => {
    const description = describeWeather(data.daily.weather_code[index]);
    const card = document.createElement("article");
    card.className = "forecast-card";

    const day = document.createElement("div");
    day.className = "forecast-day";
    day.textContent = formatDay(date, index);

    const icon = document.createElement("div");
    icon.className = "forecast-icon";
    icon.textContent = description.icon;
    icon.setAttribute("aria-label", description.label);

    const condition = document.createElement("div");
    condition.className = "forecast-condition";
    condition.textContent = description.label;

    const temperatures = document.createElement("div");
    temperatures.className = "forecast-temps";

    const high = document.createElement("span");
    high.textContent = `${Math.round(data.daily.temperature_2m_max[index])}°`;

    const low = document.createElement("span");
    low.className = "low";
    low.textContent = `${Math.round(data.daily.temperature_2m_min[index])}°`;

    temperatures.append(high, low);
    card.append(day, icon, condition, temperatures);
    forecastContainer.append(card);
  });

  weatherSection.hidden = false;
}

async function searchWeather(cityName) {
  const cleanName = cityName.trim();

  if (!cleanName) {
    statusMessage.textContent = "Type a city name before searching.";
    statusMessage.classList.add("error");
    cityInput.focus();
    return;
  }

  searchButton.disabled = true;
  searchButton.textContent = "Loading...";
  statusMessage.classList.remove("error");
  statusMessage.textContent = `Finding live weather for ${cleanName}...`;

  try {
    const city = await findCity(cleanName);
    const weather = await getWeather(city.latitude, city.longitude);
    renderWeather(city, weather);
    statusMessage.textContent = `Weather loaded successfully for ${city.name}.`;
    localStorage.setItem(LAST_CITY_KEY, city.name);
  } catch (error) {
    statusMessage.textContent = error.message || "Something went wrong. Please try again.";
    statusMessage.classList.add("error");
    weatherSection.hidden = true;
  } finally {
    searchButton.disabled = false;
    searchButton.innerHTML = 'Search <span>↗</span>';
  }
}

form.addEventListener("submit", event => {
  event.preventDefault();
  searchWeather(cityInput.value);
});

const savedCity = localStorage.getItem(LAST_CITY_KEY);
if (savedCity) {
  cityInput.value = savedCity;
  searchWeather(savedCity);
}
