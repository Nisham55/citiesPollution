import callApi from "./httpClient.js";

const LIMIT = 100;
const DELAY_MS = 2000;

function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

class FetchAllCitiesSingleton {
  constructor() {
    if (!FetchAllCitiesSingleton.instance) {
      this.lastCallTime = 0;
      FetchAllCitiesSingleton.instance = this;
    }
    return FetchAllCitiesSingleton.instance;
  }

  async fetch(country) {
    const now = Date.now();
    const elapsed = now - this.lastCallTime;

    if (elapsed < DELAY_MS) {
      const waitTime = DELAY_MS - elapsed;
      console.log(`Waiting ${waitTime / 1000}s before fetching ${country}...`);
      await delay(waitTime);
    }

    this.lastCallTime = Date.now(); // update for next call

    let page = 1;
    let totalPages = 1;
    const allResults = [];

    while (page <= totalPages) {
      const data = await callApi(
        `/pollution?country=${country}&page=${page}&limit=${LIMIT}`
      );

      if (data?.results) {
        allResults.push(...data.results);
      }

      totalPages = data?.meta?.totalPages || 1;
      page++;

      if (page <= totalPages) {
        await delay(DELAY_MS);
      }
    }

    return allResults;
  }
}

// Ensure a single instance
const singletonInstance = new FetchAllCitiesSingleton();

export default singletonInstance;