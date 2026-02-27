/* =========================================
   CONFIG
========================================= */

const CONFIG = {
  API_KEY: "27290ed4a6707b09a6f6671bf15f9ba7",
  BASE_URL: "https://api.openweathermap.org/data/2.5/",
  GEO_URL: "https://api.openweathermap.org/geo/1.0/"
};

/* =========================================
   STATE
========================================= */

const state = {
  isCelsius: true,
  currentCity: null
};

/* =========================================
   DOM REFERENCES
========================================= */

const UI = {
  form: document.getElementById("search-form"),
  input: document.getElementById("city-input"),
  autocomplete: document.getElementById("autocomplete-list"),
  detectBtn: document.getElementById("detect-location"),

  weatherSection: document.getElementById("weather"),
  city: document.getElementById("city"),
  temperature: document.getElementById("temperature"),
  description: document.getElementById("description"),
  humidity: document.getElementById("humidity"),
  wind: document.getElementById("wind"),
  icon: document.getElementById("icon"),

  hourly: document.getElementById("hourly"),
  daily: document.getElementById("daily"),

  toggleBtn: document.getElementById("toggle-temp"),
  error: document.getElementById("error")
};

/* =========================================
   UTILITIES
========================================= */

function getUnits() {
  return state.isCelsius ? "metric" : "imperial";
}

function unitSymbol() {
  return state.isCelsius ? "°C" : "°F";
}

function showError(message) {
  UI.error.textContent = message;
}

function clearError() {
  UI.error.textContent = "";
}

function clearForecast() {
  UI.hourly.innerHTML = "";
  UI.daily.innerHTML = "";
}

/* =========================================
   API CALLS
========================================= */

async function fetchWeatherByCity(city) {
  const url = `${CONFIG.BASE_URL}weather?q=${city}&units=${getUnits()}&appid=${CONFIG.API_KEY}`;
  const res = await fetch(url);
  if (!res.ok) throw new Error("City not found");
  return res.json();
}

async function fetchForecast(city) {
  const url = `${CONFIG.BASE_URL}forecast?q=${city}&units=${getUnits()}&appid=${CONFIG.API_KEY}`;
  const res = await fetch(url);
  if (!res.ok) throw new Error("Forecast error");
  return res.json();
}

/* =========================================
   MAIN LOAD FUNCTION
========================================= */

async function loadWeather(city) {
  try {
    clearError();
    if (!city) throw new Error("Enter a city name");

    const [weatherData, forecastData] = await Promise.all([
      fetchWeatherByCity(city),
      fetchForecast(city)
    ]);

    state.currentCity = weatherData.name;

    renderCurrent(weatherData);
    renderForecast(forecastData);
    updateAccent(weatherData.main.temp);
    updateBackground(weatherData.weather[0].main);

  } catch (err) {
    showError(err.message);
  }
}

/* =========================================
   RENDER CURRENT WEATHER
========================================= */

function renderCurrent(data) {
  UI.weatherSection.classList.remove("hidden");

  // Fade animation restart
  UI.weatherSection.classList.remove("fade-in");
  void UI.weatherSection.offsetWidth;
  UI.weatherSection.classList.add("fade-in");

  UI.city.textContent = data.name;
  UI.description.textContent = data.weather[0].description;
  UI.humidity.textContent = `Humidity: ${data.main.humidity}%`;
  UI.wind.textContent = `Wind: ${data.wind.speed} ${state.isCelsius ? "m/s" : "mph"}`;

  UI.icon.src = `https://openweathermap.org/img/wn/${data.weather[0].icon}@2x.png`;

  animateTemperature(Math.round(data.main.temp));
}

/* =========================================
   TEMPERATURE COUNTER
========================================= */

function animateTemperature(target) {
  const duration = 700;
  const startTime = performance.now();

  function update(currentTime) {
    const progress = Math.min((currentTime - startTime) / duration, 1);
    const value = Math.floor(progress * target);
    UI.temperature.textContent = `${value}${unitSymbol()}`;
    if (progress < 1) requestAnimationFrame(update);
  }

  requestAnimationFrame(update);
}

/* =========================================
   FORECAST RENDER
========================================= */

function renderForecast(data) {
  clearForecast();

  data.list.slice(0, 6).forEach(item => {
    UI.hourly.appendChild(createCard(
      item.dt_txt.split(" ")[1].slice(0,5),
      Math.round(item.main.temp),
      item.weather[0].icon
    ));
  });

  for (let i = 7; i < data.list.length; i += 8) {
    const entry = data.list[i];
    const day = new Date(entry.dt_txt)
      .toLocaleDateString("en-US", { weekday: "short" });

    UI.daily.appendChild(createCard(
      day,
      Math.round(entry.main.temp),
      entry.weather[0].icon
    ));
  }
}

function createCard(label, temp, icon) {
  const card = document.createElement("div");
  card.className = "forecast-card";

  card.innerHTML = `
    <p>${label}</p>
    <img src="https://openweathermap.org/img/wn/${icon}.png" />
    <p>${temp}${unitSymbol()}</p>
  `;

  return card;
}

/* =========================================
   ACCENT COLOR
========================================= */

function updateAccent(temp) {
  let color;

if (temp <= 5) color = "#3b82f6"; 
  else if (temp <= 20) color = "#1053b9";
  else if (temp <= 30) color = "#f59e0b";
  else color = "#efb344";

  document.documentElement.style.setProperty("--accent", color);
}

/* =========================================
   BACKGROUND
========================================= */

function updateBackground(condition) {
  const text = condition.toLowerCase();

  if (text.includes("rain")) {
    document.body.style.backgroundImage =
      "url('https://images.unsplash.com/photo-1501594907352-04cda38ebc29')";
  } else if (text.includes("cloud")) {
    document.body.style.backgroundImage =
      "url('https://images.unsplash.com/photo-1499346030926-9a72daac6c63')";
  } else {
    document.body.style.backgroundImage =
      "url('https://images.unsplash.com/photo-1501973801540-537f08ccae7b')";
  }
}

/* =========================================
   GEOLOCATION
========================================= */

UI.detectBtn.addEventListener("click", () => {
  if (!navigator.geolocation) {
    showError("Geolocation not supported");
    return;
  }

  navigator.geolocation.getCurrentPosition(async pos => {
    const { latitude, longitude } = pos.coords;

    const res = await fetch(
      `${CONFIG.BASE_URL}weather?lat=${latitude}&lon=${longitude}&units=${getUnits()}&appid=${CONFIG.API_KEY}`
    );

    const data = await res.json();
    loadWeather(data.name);
  });
});

/* =========================================
   AUTOCOMPLETE
========================================= */

UI.input.addEventListener("input", async e => {
  const query = e.target.value.trim();
  if (query.length < 3) {
    UI.autocomplete.innerHTML = "";
    return;
  }

  const res = await fetch(
    `${CONFIG.GEO_URL}direct?q=${query}&limit=5&appid=${CONFIG.API_KEY}`
  );

  const data = await res.json();
  UI.autocomplete.innerHTML = "";

  data.forEach(city => {
    const li = document.createElement("li");
    li.textContent = `${city.name}, ${city.country}`;
    li.addEventListener("click", () => {
      UI.input.value = city.name;
      UI.autocomplete.innerHTML = "";
      loadWeather(city.name);
    });
    UI.autocomplete.appendChild(li);
  });
});

/* =========================================
   EVENTS
========================================= */

UI.form.addEventListener("submit", e => {
  e.preventDefault();
  loadWeather(UI.input.value.trim());
});

UI.toggleBtn.addEventListener("click", () => {
  state.isCelsius = !state.isCelsius;
  if (state.currentCity) loadWeather(state.currentCity);
});