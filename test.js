import { getLatitudeAndLongitude } from "./nokiaUtility.mjs";
// Works in the browser (React) and Node 18+ (has global fetch)
async function getCountryFromLatLon(lat, lon) {
  const url = `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${lat}&longitude=${lon}&localityLanguage=en`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Reverse geocode failed: ${res.status}`);
  const data = await res.json();
  // data.countryName (e.g., "India"), data.countryCode (e.g., "IN")
  return {
    name: data.countryName || null,
    iso2: data.countryCode || null,
    raw: data,
  };
}

// Example:
//getCountryFromLatLon(47.48627616952785, 19.07915612501993).then(console.log);
// → { name: "India", iso2: "IN", raw: {...} }

async function isPhoneNumberAllowedToUseTheApp(
  phoneNumber,
  allowedCountries = []
) {
  const response = await getLatitudeAndLongitude(phoneNumber);
  if (response.statusCode !== 200) {
    throw new Error(`Latitude and Longitude API: ${response.statusCode}`);
  }
  const latitude = response?.data?.area?.center?.latitude;
  const longitude = response?.data?.area?.center?.longitude;
  if (!latitude || !longitude) {
    throw new Error(`Latitude and Longitude not found in the response`);
  }
  const country = await getCountryFromLatLon(latitude, longitude);
  if (allowedCountries.includes(country.name)) {
    return true;
  } else {
    return false;
  }
}
