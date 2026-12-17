/*
let isHandlingUnauthorized = false;

export function handleUnauthorized() {
  if (isHandlingUnauthorized) return;

  isHandlingUnauthorized = true;

  localStorage.removeItem("token");
  localStorage.removeItem("user");

  alert("Your session has expired. Please log in again.");

  window.location.href = "/login/";
}

export async function apiFetch(url, options = {}) {
  const response = await fetch(url, options);

  if (response.status === 401) {
    handleUnauthorized();
    return null;
  }

  return response;
}
  */

export function handleUnauthorized() {
  try {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
  } catch (error) {
    console.error(error);
  }
  window.location.href = "/login/";
}

export async function apiFetch(url, options = {}) {
  try {
    const response = await fetch(url, options);

    if (response.status === 401) {
      handleUnauthorized();
      return null;
    }

    if (!response.ok) {
      throw new Error("Request failed");
    }

    return response;
  } catch (error) {
    console.error(error.message);
  }
}
