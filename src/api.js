// JOB: talks to the backend server.

// The server address. On our PC it is localhost:5000.
const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

// Ask the server for something and return its answer.
// method is "GET", "POST", "PUT" or "DELETE".
export async function askServer(method, path, data) {
  const headers = { "Content-Type": "application/json" };

  // If we are logged in, send the token so the server knows who we are
  const token = localStorage.getItem("stayfit-token");
  if (token) {
    headers.Authorization = "Bearer " + token;
  }

  const options = { method: method, headers: headers };
  if (data) {
    options.body = JSON.stringify(data);
  }

  try {
    const response = await fetch(API_URL + path, options);
    const answer = await response.json();
    if (response.status === 401) {
      answer.expired = true; // the token is old or wrong
    }
    return answer;
  } catch {
    // we get here when the server cannot be reached
    return { error: "Cannot reach the server. Please try again." };
  }
}

// Short way to send data (used by Login and Signup)
export function sendData(path, data) {
  return askServer("POST", path, data);
}
