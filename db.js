import Database from "better-sqlite3";

const db = new Database("citiesData.db");

// Create table if not exists
db.prepare(
  `
CREATE TABLE IF NOT EXISTS cities (
  country TEXT,
  country_code TEXT,
  name TEXT,
  pollution REAL,
  last_updated INTEGER,
  description TEXT,
  PRIMARY KEY (country_code, name)
)
`
).run();

export default db;
