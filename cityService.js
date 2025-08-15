import { updateCitiesDescription,getCitiesFromDB } from "./cityDao.js";
import axios from "axios";


export async function fetchCity(country, pageNum, limitNum){
  const { total, cities } = await getCitiesFromDB(country, pageNum, limitNum);
  const enrichedCities = await enrichCities(cities);
  return {
    page: pageNum,
    limit: limitNum,
    total,
    cities: enrichedCities
  };
}

async function enrichCities(cities) {
  const updatedCities = await Promise.all(
    cities.map(async (city) => {
      if (!city.description) {
        try {
          const response = await axios.get(`https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(city.name)}`);
          const description = response.data.extract;
          return { ...city, description };
        } catch (error) {
          console.error(`Error fetching description for ${city.name}: ${error}`);
          return city;
        }
      }
      return city;
    })
  );
  await updateCitiesDescription(updatedCities);
  return updatedCities;
}
