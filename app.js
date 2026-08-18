const form = document.getElementById('search-form');
const cityInput = document.getElementById('city-input');
const statusMsg = document.getElementById('status-message');
const weatherSection = document.getElementById('weather-details');
const cityNameEl = document.getElementById('city-name');
const tempVal = document.getElementById('temp-val');
const humidityVal = document.getElementById('humidity-val');
const windVal = document.getElementById('wind-val');
const searchBtn = document.getElementById('search-btn');

function showMessage(text, type) {
  statusMsg.textContent = text;
  statusMsg.className = `status-msg ${type}`;
}

function clearMessage() {
  statusMsg.textContent = '';
  statusMsg.className = 'status-msg';
}

// Geocoding: Converts city name to latitude & longitude
async function getCoordinates(city) {
  const geoUrl = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=en&format=json`;
  const response = await fetch(geoUrl);
  
  if (!response.ok) {
    throw new Error('Network error while searching city.');
  }

  const data = await response.json();
  if (!data.results || data.results.length === 0) {
    throw new Error(`City "${city}" not found. Please try another name.`);
  }

  return {
    name: `${data.results[0].name}, ${data.results[0].country || ''}`,
    latitude: data.results[0].latitude,
    longitude: data.results[0].longitude
  };
}

// Weather fetch using coordinates
async function fetchWeatherData(lat, lon) {
  const weatherUrl = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,wind_speed_10m`;
  const response = await fetch(weatherUrl);

  if (!response.ok) {
    throw new Error('Network error while retrieving weather metrics.');
  }

  return await response.json();
}

// Form Handler with Async/Await & Error Handling
form.addEventListener('submit', async (e) => {
  e.preventDefault();
  const city = cityInput.value.trim();
  if (!city) return;

  clearMessage();
  weatherSection.classList.add('hidden');
  showMessage('Fetching weather data...', 'loading');
  searchBtn.disabled = true;

  try {
    const geoData = await getCoordinates(city);
    const weatherData = await fetchWeatherData(geoData.latitude, geoData.longitude);

    // Parsing nested JSON response
    const current = weatherData.current;
    cityNameEl.textContent = geoData.name;
    tempVal.textContent = `${Math.round(current.temperature_2m)}°C`;
    humidityVal.textContent = `${current.relative_humidity_2m}%`;
    windVal.textContent = `${current.wind_speed_10m} km/h`;

    clearMessage();
    weatherSection.classList.remove('hidden');
  } catch (err) {
    showMessage(err.message, 'error');
  } finally {
    searchBtn.disabled = false;
  }
});