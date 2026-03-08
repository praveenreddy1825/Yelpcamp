require("dotenv").config();

const maptilerClient = require("@maptiler/client");
maptilerClient.config.apiKey = process.env.MAPTILER_API_KEY;
async function findcoordinates() {
  const geoData = await maptilerClient.geocoding.forward("Los Angeles");
  console.log(geoData);
}
findcoordinates();
