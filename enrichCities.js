import { updateCitiesDescription } from "./citiesService.js";
import axios from "axios";

export async function enrichCities(cities) {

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
