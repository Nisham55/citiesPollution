# Cities Population API

This project provides an API to fetch city population and pollution data with pagination and optional country filtering.  
It is designed for scenarios where city data is relatively static and API updates are infrequent.

---

## **Overview**

- Provides an API endpoint to retrieve cities, supporting:
  - Pagination
  - Optional filtering by country
- City data is pre-populated and stored locally for fast retrieval
- Wikipedia is used as a secondary source to fetch city descriptions
- Description data is cached once fetched, to avoid repeated API calls

---

## **Assumptions**

1. Only a predefined list of countries is supported  
2. Data from the source API changes infrequently  
3. City list is relatively static and stored in a database or JSON file  
4. Descriptions are fetched dynamically from Wikipedia if not already present in cache 
5. City database must be updated manually 

---

## **Limitations**

1. **Country Scope**  
   - Only cities from predefined countries are supported  
   - Adding new countries requires manual updates to the country data JSON

2. **Description Fetching**  
   - Wikipedia is the sole source for descriptions  
   - No fallback if Wikipedia API is unavailable  
   - Challenges with:
     - City name variations
     - Non-English names
     - Missing Wikipedia entries

3. **Data Updates**  
   - No real-time updates from the source API  
   - City database must be updated manually

---

## **City Determination Logic**

1. City names are **normalized**:
   - Remove bracketed text (e.g., "(Area)", "(District)")
   - Trim and lowercase names

2. **Fuzzy Search Validation**:
   - Compare normalized city name with the known city list for that country
   - A match is considered valid if it achieves a score ≥ 65% (Fuse.js threshold ≈ 0.35)

---

## **How to Run the Project**

### **1. Install Dependencies**
```bash
npm install
```

### **2. Populate the Database with Cities**
This script fetches pollution data and stores it in the local SQLite database:
```bash
npm run fetchCities
```

### **3. Start the Server**

- **Development Mode** (auto-restarts on file changes using `nodemon`):
```bash
npm run dev
```
