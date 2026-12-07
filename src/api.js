// JOB: talks to the backend server.

// The server address. On our PC it is localhost:5000.
const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

// Send data to the server and return its answer
export async function sendData(path, data) {
  let response;
  try {
    response = await fetch(API_URL + path, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data)
    });
  } catch {
    // fetch fails like this when the server cannot be reached
    return { error: "Cannot reach the server. Please try again." };
  }
  return await response.json();
}
