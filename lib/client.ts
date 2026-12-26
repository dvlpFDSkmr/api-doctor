// Sends a request to my own API. Throws an error if it did not work.
export async function send(method: string, path: string, body: object = {}) {
  const response = await fetch(path, {
    method,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (response.status === 500) throw new Error("Something went wrong");

  const data = await response.json();
  if (!response.ok) throw new Error(data.error);
  return data;
}

export function formatDate(date: string) {
  return new Date(date).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Kolkata" });
}
