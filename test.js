import countries from "./country.json" assert { type: "json" };
import { saveCitiesToDB } from "./citiesService.js";
import fetchAllCitiesSingleton from "./getAllCitiesData.js";

import fs from "fs";
import Fuse from "fuse.js";

// --- normalize function ---
function normalizeName(name) {
  return name
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "") // remove accents
    .replace(/\s+/g, " ") // normalize spaces
    .replace(/\s*\([^)]*\)/g, "") // remove parentheses and contents
    .trim()
    .toLowerCase();
}

// --- load cities dataset ---
const citiesData = JSON.parse(fs.readFileSync("./cities.json", "utf8"));

function createCountryFuse(countryCode) {
  const countryEntry = citiesData.find(
    (c) => c.country_code.toLowerCase() === countryCode.toLowerCase()
  );
  if (!countryEntry) {
    throw new Error(`Country code ${countryCode} not found in dataset`);
  }
  const cityObjects = countryEntry.cities.map((city) => ({ city }));

  return new Fuse(cityObjects, {
    keys: ["city"],
    includeScore: true,
    threshold: 0.35,
    ignoreLocation: true,
    minMatchCharLength: 2,
  });
}

function findCityInCountry(countryCode, cities) {
  const fuse = createCountryFuse(countryCode);

  const seen = new Set();
  const validCities = [];

  for (const rec of cities) {
    const normalizedQuery = normalizeName(rec.name);
    const match = fuse.search(normalizedQuery, { limit: 1 })[0];

    if (match) {
      const normalizedMatch = normalizeName(match.item.city);
      if (!seen.has(normalizedMatch)) {
        seen.add(normalizedMatch);
        validCities.push({ name: match.item.city, pollution: rec.pollution });
      }
    }
  }
  return validCities;
}

// --- main flow ---
(async () => {
  for (const country of countries) {
    console.log(`Fetching cities for ${country.code}...`);
    const apiCities = await fetchAllCitiesSingleton.fetch(country.code);

    // Filter & deduplicate
    const validCities = findCityInCountry(country.code, apiCities);

    // Save to DB
    saveCitiesToDB(country, validCities);

    console.log(`Saved ${validCities.length} cities for ${country.name}`);
  }
})();
