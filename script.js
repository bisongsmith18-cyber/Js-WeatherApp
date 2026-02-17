let isCelsius = true;

const cityInput = document.getElementById('city-input');
const searchBtn = document.getElementById('search-btn');
const toggleTempBtn = document.getElementById('toggle-temp');
const clearCityBtn = document.getElementById('clear-city');

const weatherSection = document.getElementById('weather');
const hourlyDiv = document.getElementById('hourly');
const dailyDiv = document.getElementById('daily');
const errorText = document.getElementById('error');

const cityName = document.getElementById('city');
const temperature = document.getElementById('temperature');
const description = document.getElementById('description');
const humidity = document.getElementById('humidity');
const wind = document.getElementById('wind');
const icon = document.getElementById('icon');

async function fetchWeather(city) {
  try {
    errorText.textContent = '';

    if (!city) {
      throw new Error('Please enter a city name');
    }

    const units = isCelsius ? 'metric' : 'imperial';
    const encodedCity = encodeURIComponent(city);

    const response = await fetch(
      `https://api.openweathermap.org/data/2.5/weather?q=${encodedCity}&units=${units}&appid=${"27290ed4a6707b09a6f6671bf15f9ba7"}`
    );

    if (!response.ok) {
      throw new Error('City not found or API request failed');
    }

    const data = await response.json();

    renderWeather(data);
    updateBackground(data.weather[0].main);
    saveLastCity(city);

    await fetchForecast(city);
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Something went wrong';
    errorText.textContent = message;
    weatherSection.classList.add('hidden');
    hourlyDiv.innerHTML = '';
    dailyDiv.innerHTML = '';
  }
}

function renderWeather(data) {
  weatherSection.classList.remove('hidden');
  cityName.textContent = data.name;
  temperature.textContent = `Temperature: ${Math.round(data.main.temp)}° ${isCelsius ? 'C' : 'F'}`;
  description.textContent = `Condition: ${data.weather[0].description}`;
  humidity.textContent = `Humidity: ${data.main.humidity}%`;
  wind.textContent = `Wind Speed: ${data.wind.speed} ${isCelsius ? 'm/s' : 'mph'}`;
  icon.src = `https://openweathermap.org/img/wn/${data.weather[0].icon}@2x.png`;
  icon.alt = data.weather[0].description;
}

function updateBackground(condition) {
  document.body.className = '';
  const text = String(condition).toLowerCase();

  if (text.includes('rain')) document.body.classList.add('rainy');
  else if (text.includes('cloud')) document.body.classList.add('cloudy');
  else if (text.includes('snow')) document.body.classList.add('snowy');
  else document.body.classList.add('sunny');
}

async function fetchForecast(city) {
  const units = isCelsius ? 'metric' : 'imperial';
  const unitSymbol = isCelsius ? 'C' : 'F';
  const encodedCity = encodeURIComponent(city);

  const response = await fetch(
    `https://api.openweathermap.org/data/2.5/forecast?q=${encodedCity}&units=${units}&appid=${"27290ed4a6707b09a6f6671bf15f9ba7"}`
  );

  if (!response.ok) {
    throw new Error('Forecast request failed');
  }

  const data = await response.json();

  hourlyDiv.innerHTML = '';
  dailyDiv.innerHTML = '';

  // Hourly forecast - next 6 intervals
  data.list.slice(0, 6).forEach((item) => {
    const hour = item.dt_txt.split(' ')[1].slice(0, 5);
    const temp = Math.round(item.main.temp);
    const iconUrl = `https://openweathermap.org/img/wn/${item.weather[0].icon}.png`;

    const card = document.createElement('div');
    card.className = 'forecast-card';
    card.innerHTML = `
      <p>${hour}</p>
      <img src="${iconUrl}" alt="${item.weather[0].description}" />
      <p>${temp}°${unitSymbol}</p>
    `;
    hourlyDiv.appendChild(card);
  });

  // 5-day forecast - one entry per day (every ~24h in 3h steps => 8 items)
  for (let i = 7; i < data.list.length; i += 8) {
    const entry = data.list[i];
    const date = new Date(entry.dt_txt);
    const day = date.toLocaleDateString('en-US', { weekday: 'short' });
    const temp = Math.round(entry.main.temp);
    const iconUrl = `https://openweathermap.org/img/wn/${entry.weather[0].icon}.png`;

    const card = document.createElement('div');
    card.className = 'forecast-card';
    card.innerHTML = `
      <p>${day}</p>
      <img src="${iconUrl}" alt="${entry.weather[0].description}" />
      <p>${temp}°${unitSymbol}</p>
    `;
    dailyDiv.appendChild(card);
  }
}

function saveLastCity(city) {
  localStorage.setItem('lastCity', city);
}

function loadLastCity() {
  const lastCity = localStorage.getItem('lastCity');
  if (!lastCity) return;

  if (confirm(`Do you want to see the weather for ${lastCity}?`)) {
    fetchWeather(lastCity);
  }
}

function clearSavedCity() {
  localStorage.removeItem('lastCity');
  weatherSection.classList.add('hidden');
  hourlyDiv.innerHTML = '';
  dailyDiv.innerHTML = '';
  cityInput.value = '';
  errorText.textContent = '';
  alert('Saved city has been cleared.');
}

searchBtn.addEventListener('click', () => {
  const city = cityInput.value.trim();
  if (city) fetchWeather(city);
});

cityInput.addEventListener('keydown', (event) => {
  if (event.key === 'Enter') {
    const city = cityInput.value.trim();
    if (city) fetchWeather(city);
  }
});

toggleTempBtn.addEventListener('click', () => {
  isCelsius = !isCelsius;
  if (cityName.textContent) fetchWeather(cityName.textContent);
});

clearCityBtn.addEventListener('click', clearSavedCity);

loadLastCity();