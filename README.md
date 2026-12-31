# Project 04 — Live Weather Dashboard with Fetch API

A responsive live weather dashboard built with HTML, CSS and vanilla JavaScript. It uses the free Open-Meteo Geocoding and Forecast APIs; no API key is required.

## Features
- Search for a city by name
- Current temperature, weather condition, wind speed and weather code
- Five-day forecast with daily high and low temperatures
- Loading, empty-input, city-not-found and network error messages
- Disables the Search button while loading
- Remembers the last successfully searched city in localStorage
- Responsive layout for mobile and desktop
- Weather code mapping and safe DOM rendering with `textContent`

## Run locally
1. Extract the ZIP.
2. Open this folder in VS Code.
3. Run `index.html` using Live Server.
4. Search for a city such as Kolkata, Contai, London or Pune.
5. Try an unknown city name and an empty search to check error states.

An internet connection is required because the app fetches live data from Open-Meteo.

## How errors are handled
All API requests go through `fetchJson()`. It catches network failures, checks `response.ok` before parsing JSON, and shows a friendly message if the response cannot be read. `findCity()` checks whether geocoding returned a result and throws a City not found message when it did not. The form checks for empty input before making any API request. A `finally` block always re-enables the Search button after loading.

## API endpoints
- Geocoding: `https://geocoding-api.open-meteo.com/v1/search`
- Forecast: `https://api.open-meteo.com/v1/forecast`

## Submission checklist
- Test city search and unknown-city handling.
- Check current conditions and all five forecast cards.
- Test the empty-input and offline/network error messages.
- Publish the project with GitHub Pages and submit the live app link.
- Submit the GitHub repository link and the error-handling note above.
