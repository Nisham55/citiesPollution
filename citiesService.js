import db from "./db.js";
import fetchAllCitiesSingleton from "./getAllCitiesData.js";


export function getCitiesFromDB(country, page = 1, limit = 10) {
  const offset = (page - 1) * limit;
  let totalStmt, dataStmt;
  console.log({offset})
  if (country) {
    totalStmt = db.prepare(
      "SELECT COUNT(*) AS total FROM cities WHERE country_code = ? COLLATE NOCASE"
    );
    dataStmt = db.prepare(
      "SELECT country, name, pollution, last_updated, description FROM cities WHERE country_code = ? COLLATE NOCASE ORDER BY pollution DESC LIMIT ? OFFSET ?"
    );

    const total = totalStmt.get(country).total;
    const cities = dataStmt.all(country, limit, offset).map(city => ({
      name: city.name,
      country: city.country,
      pollution: city.pollution,
      description: city.description
    }));

    return {
      page,
      limit,
      total,
      cities
    };
  } else {
    totalStmt = db.prepare("SELECT COUNT(*) AS total FROM cities");
    dataStmt = db.prepare(
      "SELECT country, name, pollution, last_updated, description FROM cities ORDER BY pollution DESC LIMIT ? OFFSET ?"
    );

    const total = totalStmt.get().total;
    const cities = dataStmt.all(limit, offset).map(city => ({
      name: city.name,
      country: city.country,
      pollution: city.pollution,
      description: city.description
    }));

    return {
      page,
      limit,
      total,
      cities
    };
  }
}



export function saveCitiesToDB(country, cities) {
  const insert = db.prepare(`
    INSERT OR REPLACE INTO cities (country, country_code, name, pollution, last_updated, description)
    VALUES (?, ?, ?, ?, ?, ?)
  `);
  const now = Date.now();
  const tx = db.transaction((rows) => {
    for (const city of rows) {
      insert.run(country.name,country.code, city.name, city.pollution, now, city.description);
    }
  });
  tx(cities);
}


export function updateCitiesDescription( cities) {
  const update = db.prepare(`
    UPDATE cities
    SET description = ?
    WHERE country = ? AND name = ?
  `);
  const tx = db.transaction((rows) => {
    for (const city of rows) {
      update.run(
        city.description,
        city.country,
        city.name 
      );
    }
  });

  tx(cities);
}
