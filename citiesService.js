import db from "./db.js";
import fetchAllCitiesSingleton from "./getAllCitiesData.js";

const ONE_DAY_MS = 24 * 60 * 60 * 1000;

export function getCitiesFromDB(country) {
  const stmt = db.prepare(
    "SELECT name, pollution, last_updated FROM cities WHERE country = ?"
  );
  return stmt.all(country);
}

export function saveCitiesToDB(country, cities) {
  const insert = db.prepare(`
    INSERT OR REPLACE INTO cities (country, country_code, name, pollution, last_updated)
    VALUES (?, ?, ?, ?, ?)
  `);
  const now = Date.now();
  const tx = db.transaction((rows) => {
    for (const city of rows) {
      insert.run(country.name,country.code, city.name, city.pollution, now);
    }
  });
  tx(cities);
}

export async function getCachedCities(country) {
  const cities = getCitiesFromDB(country);

  if (cities.length > 0) {
    const lastUpdated = cities[0].last_updated || 0;
    if (Date.now() - lastUpdated < ONE_DAY_MS) {
      console.log("Returning cached data from DB");
      return cities;
    }
  }

  console.log("Fetching fresh data...");
  const freshCities = await fetchAllCitiesSingleton.fetch(country);
  saveCitiesToDB(country, freshCities);
  return freshCities;
}
