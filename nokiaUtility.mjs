import axios from "axios";
import "dotenv/config";
// is sim swapped allowed
async function isSimSwapped(phoneNumber) {
  try {
    if (!phoneNumber) {
      throw new Error("Phone number is required");
    }
    const options = {
      method: "POST",
      url: "https://network-as-code.p-eu.rapidapi.com/passthrough/camara/v1/sim-swap/sim-swap/v0/check",
      headers: {
        "x-rapidapi-key": process.env.RAPIDAPI_KEY,
        "x-rapidapi-host": "network-as-code.nokia.rapidapi.com",
        "Content-Type": "application/json",
      },
      data: {
        phoneNumber: phoneNumber,
        maxAge: 240,
      },
    };

    const response = await axios.request(options);

    return response?.data?.swapped;
  } catch (error) {
    console.error(error);
    throw new Error("Error:", error);
  }
}

// is device swapped allowed
async function getSimSwapDate(phoneNumber) {
  try {
    if (!phoneNumber) {
      throw new Error("Phone number is required");
    }
    const options = {
      method: "POST",
      url: "https://network-as-code.p-eu.rapidapi.com/passthrough/camara/v1/sim-swap/sim-swap/v0/retrieve-date",
      headers: {
        "x-rapidapi-key": process.env.RAPIDAPI_KEY,
        "x-rapidapi-host": "network-as-code.nokia.rapidapi.com",
        "Content-Type": "application/json",
      },
      data: {
        phoneNumber: phoneNumber,
      },
    };

    const response = await axios.request(options);
    const latestSimChange = response?.data?.latestSimChange;
    const target = new Date(latestSimChange);
    const now = new Date(); // current time (local)
    const diffMs = now.getTime() - target.getTime(); // milliseconds difference
    const diffHours = diffMs / (1000 * 60 * 60); // convert to hours

    //console.log(diffHours); // may be positive (future) or negative (past)
    return diffHours;
  } catch (error) {
    console.error("Error:", error);
    throw new Error("Error:", error);
  }
}

// is device swapped allowed
async function isDeviceSwapped(phoneNumber) {
  try {
    if (!phoneNumber) {
      throw new Error("Phone number is required");
    }
    const options = {
      method: "POST",
      url: "https://network-as-code.p-eu.rapidapi.com/passthrough/camara/v1/device-swap/device-swap/v1/check",
      headers: {
        "x-rapidapi-key": process.env.RAPIDAPI_KEY,
        "x-rapidapi-host": "network-as-code.nokia.rapidapi.com",
        "Content-Type": "application/json",
      },
      data: {
        phoneNumber: phoneNumber,
        maxAge: 120,
      },
    };

    const response = await axios.request(options);
    return response?.data?.swapped;
  } catch (error) {
    console.error("Error:", error);
    throw new Error("Error:", error);
  }
}

// get device swap date
async function getDeviceSwapDate(phoneNumber) {
  try {
    if (!phoneNumber) {
      throw new Error("Phone number is required");
    }

    const options = {
      method: "POST",
      url: "https://network-as-code.p-eu.rapidapi.com/passthrough/camara/v1/device-swap/device-swap/v1/retrieve-date",
      headers: {
        "x-rapidapi-key": process.env.RAPIDAPI_KEY,
        "x-rapidapi-host": "network-as-code.nokia.rapidapi.com",
        "Content-Type": "application/json",
      },
      data: {
        phoneNumber: phoneNumber,
      },
    };

    const response = await axios.request(options);
    const latestDeviceChange = response?.data?.latestDeviceChange;
    const target = new Date(latestDeviceChange);
    const now = new Date(); // current time (local)
    const diffMs = now.getTime() - target.getTime(); // milliseconds difference
    const diffHours = diffMs / (1000 * 60 * 60); // convert to hours

    //console.log(diffHours); // may be positive (future) or negative (past)
    return diffHours;
  } catch (error) {
    console.error("Error:", error);
    throw new Error("Error:", error);
  }
}

async function getRoamingStatus(phoneNumber) {
  try {
    if (!phoneNumber) {
      throw new Error("Phone number is required");
    }
    const options = {
      method: "POST",
      url: "https://network-as-code.p-eu.rapidapi.com/device-status/v0/roaming",
      headers: {
        "x-rapidapi-key": process.env.RAPIDAPI_KEY,
        "x-rapidapi-host": "network-as-code.nokia.rapidapi.com",
        "Content-Type": "application/json",
      },
      data: {
        device: {
          phoneNumber: phoneNumber,
        },
      },
    };

    const response = await axios.request(options);
    return response?.data;
  } catch (error) {
    console.error("Error:", error);
    throw new Error("Error:", error);
  }
}

// const simSwapped = await isSimSwapped("+99999991000");
// console.log("✅ Sim Swapped:", simSwapped);

// const simSwapDate = await getSimSwapDate("+99999991000");
// console.log("✅ Sim Swap Date:", simSwapDate);

// const deviceSwapped = await isDeviceSwapped("+99999991000");
// console.log("✅ Device Swapped:", deviceSwapped);

// const deviceSwapDate = await getDeviceSwapDate("+99999991000");
// console.log("✅ Device Swap Date:", deviceSwapDate);

// // get roaming status
// const roamingStatus = await getRoamingStatus("+99999991000");
// console.log("✅ Roaming Status:", roamingStatus);

export {
  isSimSwapped,
  getSimSwapDate,
  isDeviceSwapped,
  getDeviceSwapDate,
  getRoamingStatus,
};
