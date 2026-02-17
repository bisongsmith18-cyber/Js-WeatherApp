let isCelsius = true;

const cityInput = document.getElementById("cityInput");
const searchBtn = document.getElementById("searchBtn");
const toggleTempBtn = document.getElementById("toggleTemp");
const clearCityBtn = document.getElementById("clearCity");

const weatherSection = document.getElementById("weather");
const hourlyDiv = document.getElementById("hourly");
const dailyDiv = document.getElementById("daily");
const errorText = document.getElementById("error");

const cityName = document.getElementById("city");
const temperature = document.getElementById("temperature");
const description = document.getElementById("description");
const humidity = document.getElementById("humidity");
const wind = document.getElementById("wind");
const icon = document.getElementById("icon");

// Fetch main weather
async function fetchWeather(city) {
  try {
    errorText.textContent = "";
    const units = isCelsius ? "metric" : "imperial";

    const response = await fetch(
      `https://api.openweathermap.org/data/2.5/weather?q=${city}&units=${units}&appid=${"27290ed4a6707b09a6f6671bf15f9ba7"}`
    );

    if (!response.ok) throw new Error("City not found");

    const data = await response.json();
    renderWeather(data);
    updateBackground(data.weather[0].main);
    saveLastCity(city);
    fetchForecast(city);
  } catch (error) {
    errorText.textContent = error.message;
  }
}

// Render main weather
function renderWeather(data) {
  weatherSection.classList.remove("hidden");
  cityName.textContent = data.name;
  temperature.textContent = `Temperature: ${data.main.temp}° ${isCelsius ? "C" : "F"}`;
  description.textContent = `Condition: ${data.weather[0].description}`;
  humidity.textContent = `Humidity: ${data.main.humidity}%`;
  wind.textContent = `Wind Speed: ${data.wind.speed}`;
  icon.src = `https://openweathermap.org/img/wn/${data.weather[0].icon}@2x.png`;
}

// Update body background
function updateBackground(condition) {
  document.body.className = "";
  if (condition.includes("Rain")) document.body.classList.add("rainy");
  else if (condition.includes("Cloud")) document.body.classList.add("cloudy");
  else if (condition.includes("Snow")) document.body.classList.add("snowy");
  else document.body.classList.add("sunny");
}

// Fetch forecast
async function fetchForecast(city) {
  const response = await fetch(
    `https://api.openweathermap.org/data/2.5/forecast?q=${city}&units=metric&appid=${"27290ed4a6707b09a6f6671bf15f9ba7"}`
  );
  const data = await response.json();

  hourlyDiv.innerHTML = "";
  dailyDiv.innerHTML = "";

  // Hourly forecast - next 6 intervals
  data.list.slice(0, 6).forEach(item => {
    const hour = item.dt_txt.split(" ")[1].slice(0,5);
    const temp = Math.round(item.main.temp);
    const iconUrl = `https://openweathermap.org/img/wn/${item.weather[0].icon}.png`;

    const card = document.createElement("div");
    card.className = "forecast-card";
    card.innerHTML = `<p>${hour}</p><img src="${iconUrl}" alt="Weather icon" /><p>${temp}°C</p>`;
    hourlyDiv.appendChild(card);
  });

  // 5-day forecast - one entry per day
  for (let i = 7; i < data.list.length; i += 8) {
    const date = new Date(data.list[i].dt_txt);
    const day = date.toLocaleDateString("en-US", { weekday: "short" });
    const temp = Math.round(data.list[i].main.temp);
    const iconUrl = `https://openweathermap.org/img/wn/${data.list[i].weather[0].icon}.png`;

    const card = document.createElement("div");
    card.className = "forecast-card";
    card.innerHTML = `<p>${day}</p><img src="${iconUrl}" alt="Weather icon" /><p>${temp}°C</p>`;
    dailyDiv.appendChild(card);
  }
}

// Local storage
function saveLastCity(city) {
  localStorage.setItem("lastCity", city);
}

function loadLastCity() {
  const lastCity = localStorage.getItem("lastCity");
  if (!lastCity) return;
  if (confirm(`Do you want to see the weather for ${lastCity}?`)) {
    fetchWeather(lastCity);
  }
}

function clearSavedCity() {
  localStorage.removeItem("lastCity");
  weatherSection.classList.add("hidden");
  hourlyDiv.innerHTML = "";
  dailyDiv.innerHTML = "";
  cityInput.value = "";
  errorText.textContent = "";
  alert("Saved city has been cleared.");
}

// Event listeners
searchBtn.addEventListener("click", () => {
  const city = cityInput.value.trim();
  if (city) fetchWeather(city);
});

cityInput.addEventListener("keydown", (event) => {
  if (event.key === "Enter") {
    const city = cityInput.value.trim();
    if (city) fetchWeather(city);
  }
});

toggleTempBtn.addEventListener("click", () => {
  isCelsius = !isCelsius;
  if (cityName.textContent) fetchWeather(cityName.textContent);
});

clearCityBtn.addEventListener("click", clearSavedCity);

// Load last city if exists
loadLastCity();
