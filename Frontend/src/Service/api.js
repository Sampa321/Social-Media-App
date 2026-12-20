
const API_URL = import.meta.env.VITE_BACKEND_URL;

export async function apiRequest(endpoint, options = {}) {
    if (!API_URL) {
        throw new Error("Backend URL is not configured. Check your .env file.");
    }

    const isFormData = options.body instanceof FormData;

    const response = await fetch(`${API_URL}${endpoint}`, {
        ...options,
        credentials: "include",
        headers: {
            ...(isFormData ? {} : {"Content-Type": "application/json"}),
      
            ...options.headers
        }
    });

    const text = await response.text();

let data;

try {
    data = JSON.parse(text);
} catch {
    throw new Error("Backend returned an invalid response. Check the backend terminal.");
}

    if (!response.ok) {
        throw new Error(data.message || "Something went wrong");
    }

    return data;
}
