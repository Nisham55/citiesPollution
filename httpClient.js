import axios from "axios";
import dotenv from "dotenv";
dotenv.config();
let accessToken = null;
let refreshToken = null;
let tokenExpiry = null;

async function authenticate() {
  const res = await axios.post(`${process.env.API_BASE_URL}/auth/login`, {
    username: process.env.API_USERNAME,
    password: process.env.API_PASSWORD,
  });

  accessToken = res.data.token;
  refreshToken = res.data.refreshToken;
  tokenExpiry = Date.now() + res.data.expiresIn * 1000;
}

async function refreshAccessToken() {
  const res = await axios.post(`${process.env.API_BASE_URL}/auth/refresh`, {
    refresh_token: refreshToken,
  });

  accessToken = res.data.token;
  tokenExpiry = Date.now() + res.data.expiresIn * 1000;
}

async function getAccessToken() {
  if (!accessToken || Date.now() >= tokenExpiry) {
    if (refreshToken) {
      await refreshAccessToken();
    } else {
      await authenticate();
    }
  }
  return accessToken;
}

export  default async function callApi(endpoint) {
  const token = await getAccessToken();

  const res = await axios.get(`${process.env.API_BASE_URL}${endpoint}`, {
    headers: { Authorization: `Bearer ${token}` },
  });

  return res.data;
}
