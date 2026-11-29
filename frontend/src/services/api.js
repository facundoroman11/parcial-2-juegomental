const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3000/api";
export async function request(path, options = {}) {
  const token = localStorage.getItem("dm_token");
  const response = await fetch(API_URL + path, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: "Bearer " + token } : {}),
      ...options.headers,
    },
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok)
    throw new Error(data.error || "No se pudo completar la operación.");
  return data;
}
export const post = (body) => ({ method: "POST", body: JSON.stringify(body) });
