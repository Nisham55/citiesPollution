import countries from "./country.json" assert { type: "json" };
import { saveCitiesToDB } from "./citiesService.js";
import fetchAllCities from "./getAllCitiesData.js";
(async () => {
  for (const country of countries) {
    console.log(`Fetching cities for ${country.code}...`);
    const cities = await fetchAllCities(country.code);
    sanitize(cities);
    saveCitiesToDB(country,cities);
  }
})();
import fs from "fs";
import Fuse from "fuse.js";

// Load array of city names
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

// Search function
export function findCityInCountry(countryCode, cities) {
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

console.log(
  findCityInCountry("pl", [
    { name: "Warsaw", pollution: 58.2 },
    { name: "waRsaw ", pollution: 58 },
    { name: "Kraków", pollution: 57.1 },
    { name: "štátion 104 - Siłesîa", pollution: 55.9 },
  ])
);



function normalizeName(name) {
  return name
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/\s+/g, " ")
    .replace(/\s*\([^)]*\)/g, "")
    .trim()
    .toLowerCase();
}


console.log(normalizeName("Chorzów (Area)"));