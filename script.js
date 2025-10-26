// Keep your API key private when publishing
const API_KEY = "780c3a6d4751071455cef4966f16533f";

// Elements
const cityInput = document.getElementById("cityInput");
const searchBtn = document.getElementById("searchBtn");
const geoBtn = document.getElementById("geoBtn");
const dateHighlight = document.getElementById("dateHighlight");
const smallTime = document.getElementById("smallTime");
const suggestionsDiv = document.getElementById("suggestions");
const loader = document.getElementById("loader");
const alertBar = document.getElementById("alertBar");
const alertText = document.getElementById("alertText");
const dismissAlert = document.getElementById("dismissAlert");

const weatherCard = document.getElementById("weatherCard");
const cityName = document.getElementById("cityName");
const temperature = document.getElementById("temperature");
const feelsLike = document.getElementById("feelsLike");
const descriptionEl = document.getElementById("description");
const humidity = document.getElementById("humidity");
const wind = document.getElementById("wind");
const pressure = document.getElementById("pressure");
const uv = document.getElementById("uv");
const weatherIcon = document.getElementById("weatherIcon");
const forecastContainer = document.getElementById("forecastContainer");
const backgroundEffects = document.getElementById("backgroundEffects");

// ---------- Time & Date ----------
function updateTime() {
  const now = new Date();
  smallTime.textContent = now.toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });
}
function updateDate() {
  const now = new Date();
  const options = {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
  };
  dateHighlight.textContent = now.toLocaleString("en-GB", options);
}
updateTime();
setInterval(updateTime, 1000);
updateDate();
setInterval(updateDate, 60000);

// ---------- Suggestions ----------
const cityList = [
  "Chennai",
  "Coimbatore",
  "Madurai",
  "Bangalore",
  "Mumbai",
  "Delhi",
  "Hyderabad",
  "Kolkata",
  "Pune",
  "Trichy",
  "Salem",
];
cityInput.addEventListener("input", () => {
  const val = cityInput.value.trim().toLowerCase();
  suggestionsDiv.innerHTML = "";
  if (!val) {
    suggestionsDiv.classList.add("hidden");
    return;
  }
  const matches = cityList.filter((c) => c.toLowerCase().startsWith(val));
  matches.forEach((c) => {
    const d = document.createElement("div");
    d.textContent = c;
    d.onclick = () => {
      cityInput.value = c;
      suggestionsDiv.classList.add("hidden");
    };
    suggestionsDiv.appendChild(d);
  });
  if (matches.length) suggestionsDiv.classList.remove("hidden");
  else suggestionsDiv.classList.add("hidden");
});

// ---------- Events ----------
searchBtn.addEventListener("click", getWeather);
cityInput.addEventListener("keypress", (e) => {
  if (e.key === "Enter") getWeather();
});
geoBtn.addEventListener("click", () => {
  if (navigator.geolocation) {
    navigator.geolocation.getCurrentPosition(
      (pos) => getWeatherByCoords(pos.coords.latitude, pos.coords.longitude),
      () => alert("Please allow location access.")
    );
  } else alert("Geolocation not supported");
});
if (dismissAlert)
  dismissAlert.addEventListener("click", () => {
    alertBar.classList.add("hidden");
  });

// ---------- Loader ----------
function showLoader(show = true) {
  if (show) loader.classList.remove("hidden");
  else loader.classList.add("hidden");
}

// ---------- Fetch weather ----------
function getWeather() {
  const city = cityInput.value.trim();
  if (!city) return alert("Enter city name");
  showLoader(true);
  fetch(
    `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(
      city
    )}&appid=${API_KEY}&units=metric`
  )
    .then((r) => r.json())
    .then((data) => {
      if (data.cod === "404" || data.cod === 404) {
        alert("City not found");
        showLoader(false);
        return;
      }
      showWeather(data);
      showLoader(false);
    })
    .catch(() => {
      alert("Error fetching weather");
      showLoader(false);
    });
}

function getWeatherByCoords(lat, lon) {
  showLoader(true);
  fetch(
    `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=metric`
  )
    .then((r) => r.json())
    .then((data) => {
      showWeather(data);
      showLoader(false);
    })
    .catch(() => {
      alert("Error fetching weather");
      showLoader(false);
    });
}

function showWeather(data) {
  if (!data || !data.weather) return;
  weatherCard.classList.remove("hidden");
  weatherCard.setAttribute("aria-hidden", "false");
  forecastContainer.classList.remove("hidden");
  forecastContainer.setAttribute("aria-hidden", "false");

  cityName.textContent = `${data.name}, ${data.sys?.country || ""}`;
  temperature.textContent = `${Math.round(data.main.temp)}°C`;
  feelsLike.textContent = `Feels like ${Math.round(data.main.feels_like)}°C`;
  descriptionEl.textContent = data.weather[0].main;
  humidity.textContent = data.main.humidity;
  wind.textContent = data.wind.speed;
  pressure.textContent = data.main.pressure;
  weatherIcon.src = `https://openweathermap.org/img/wn/${data.weather[0].icon}@2x.png`;
  weatherIcon.alt = data.weather[0].description || "weather icon";

  setBackground(data.weather[0].main);
  fetchForecastAndUV(data.coord.lat, data.coord.lon);
  checkAlerts(data);
}

// ---------- Alerts ----------
function checkAlerts(data) {
  if (!data) return;
  const w = data.wind?.speed || 0;
  const t = data.main?.temp || 0;
  const desc = (data.weather[0].main || "").toLowerCase();

  alertBar.classList.remove("hidden", "red", "yellow", "green");
  if (
    desc.includes("storm") ||
    desc.includes("thunder") ||
    w > 15 ||
    t > 45 ||
    t < -10
  ) {
    alertBar.classList.remove("hidden");
    alertBar.classList.add("red");
    alertText.textContent = "Severe weather warning — take care!";
  } else if (desc.includes("rain") || desc.includes("snow") || w > 8) {
    alertBar.classList.remove("hidden");
    alertBar.classList.add("yellow");
    alertText.textContent = "Weather alert — be cautious.";
  } else {
    alertBar.classList.remove("hidden");
    alertBar.classList.add("green");
    alertText.textContent = "No immediate alerts.";
    setTimeout(() => {
      alertBar.classList.add("hidden");
    }, 3000);
  }
}

// ---------- Forecast + UV ----------
function fetchForecastAndUV(lat, lon) {
  forecastContainer.innerHTML = "";
  fetch(
    `https://api.openweathermap.org/data/2.5/onecall?lat=${lat}&lon=${lon}&exclude=minutely,hourly&appid=${API_KEY}&units=metric`
  )
    .then((r) => r.json())
    .then((data) => {
      if (!data) return;
      uv.textContent =
        data.current?.uvi !== undefined ? data.current.uvi : "--";

      (data.daily || []).slice(0, 5).forEach((day) => {
        const card = document.createElement("div");
        card.className = "forecastCard";
        const date = new Date(day.dt * 1000).toLocaleDateString("en-GB", {
          weekday: "short",
          day: "numeric",
        });
        card.innerHTML = `
          <div>${date}</div>
          <img src="https://openweathermap.org/img/wn/${
            day.weather[0].icon
          }@2x.png" alt="${day.weather[0].description}">
          <div>${Math.round(day.temp.day)}°C</div>
          <div style="opacity:0.85">${day.weather[0].main}</div>
        `;
        forecastContainer.appendChild(card);
      });
    })
    .catch(() => {
      console.warn("Forecast fetch failed");
    });
}

// ---------- Background Effects ----------
function clearEffects() {
  backgroundEffects.innerHTML = "";
}

function setBackground(cond) {
  clearEffects();
  cond = (cond || "").toLowerCase();
  const hour = new Date().getHours();
  if (cond.includes("snow")) spawnSnow();
  else if (cond.includes("rain")) spawnRain();
  else if (cond.includes("cloud")) spawnClouds();
  else if (cond.includes("thunder") || cond.includes("storm")) spawnThunder();
  else if (cond.includes("clear")) {
    if (hour >= 18 || hour < 6) spawnNight();
    else spawnDay();
  } else {
    if (hour >= 18 || hour < 6) spawnNight();
    else spawnDay();
  }
}

function spawnRain() {
  document.body.style.background = "linear-gradient(135deg,#283E51,#485563)";
  for (let i = 0; i < 80; i++) {
    const d = document.createElement("div");
    d.className = "raindrop";
    d.style.left = Math.random() * 100 + "vw";
    d.style.top = -20 + "px";
    d.style.animation =
      "fall " + (0.8 + Math.random() * 1.6) + "s linear infinite";
    backgroundEffects.appendChild(d);
  }
}

function spawnClouds() {
  document.body.style.background = "linear-gradient(135deg,#757f9a,#d7dde8)";
  for (let i = 0; i < 3; i++) {
    const c = document.createElement("div");
    c.className = "cloud";
    c.style.top = 30 + i * 70 + "px";
    c.style.left = i * 15 + "vw";
    c.style.animation =
      "cloudMove " + (30 + Math.random() * 40) + "s linear infinite";
    backgroundEffects.appendChild(c);
  }
}

function spawnThunder() {
  spawnClouds();
  const l = document.createElement("div");
  l.className = "lightning";
  l.style.left = "50%";
  l.style.top = "30px";
  l.style.animation = "flash 2s infinite";
  backgroundEffects.appendChild(l);
}

function spawnSnow() {
  document.body.style.background = "linear-gradient(135deg,#5DADE2,#AED6F1)";
  for (let i = 0; i < 80; i++) {
    const s = document.createElement("div");
    s.className = "snowflake";
    s.style.left = Math.random() * 100 + "vw";
    s.style.top = -20 + "px";
    s.style.width = 4 + Math.random() * 3 + "px";
    s.style.height = s.style.width;
    s.style.animation =
      "snowFall " + (2 + Math.random() * 3) + "s linear infinite";
    backgroundEffects.appendChild(s);
  }
}

function spawnNight() {
  document.body.style.background = "linear-gradient(135deg,#0b0c2c,#020312)";
  for (let i = 0; i < 45; i++) {
    const st = document.createElement("div");
    st.className = "snowflake";
    st.style.left = Math.random() * 100 + "vw";
    st.style.top = Math.random() * 100 + "vh";
    st.style.width = 1 + Math.random() * 3 + "px";
    st.style.height = st.style.width;
    backgroundEffects.appendChild(st);
  }
  const moon = document.createElement("div");
  moon.className = "moon";
  moon.style.right = "40px";
  moon.style.top = "40px";
  backgroundEffects.appendChild(moon);
}

function spawnDay() {
  document.body.style.background = "linear-gradient(135deg,#56CCF2,#2F80ED)";
  const sun = document.createElement("div");
  sun.className = "sun";
  sun.style.left = "20px";
  sun.style.top = "20px";
  backgroundEffects.appendChild(sun);
  spawnClouds();
}

// Auto theme by time when no weather-specific override (keeps app pleasant)
function setThemeByTime() {
  const hour = new Date().getHours();
  if (hour >= 18 || hour < 6)
    document.body.style.background =
      "linear-gradient(135deg,var(--accentNight1),var(--accentNight2))";
  else
    document.body.style.background =
      "linear-gradient(135deg,var(--accent2),var(--accent1))";
}
setThemeByTime();
setInterval(setThemeByTime, 60000);

// Start with clear
setBackground("clear");
