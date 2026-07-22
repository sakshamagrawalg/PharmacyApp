import type { Medicine, MedicineInput } from "../types/Medicine";

const API_BASE = import.meta.env.VITE_API_BASE_URL ?? "/api";

export class ApiError extends Error {
  status: number;
  fieldErrors?: Record<string, string[]>;

  constructor(message: string, status: number, fieldErrors?: Record<string, string[]>) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.fieldErrors = fieldErrors;
  }
}

async function handleResponse<T>(response: Response): Promise<T> {
  if (response.status === 204) {
    return undefined as T;
  }

  const contentType = response.headers.get("content-type") ?? "";
  const body = contentType.includes("application/json") ? await response.json() : null;

  if (!response.ok) {
    // ASP.NET Core's ValidationProblem shape: { title, errors: { field: [msgs] } }
    const fieldErrors = body?.errors as Record<string, string[]> | undefined;
    const message = body?.title ?? body?.message ?? `Request failed with status ${response.status}`;
    throw new ApiError(message, response.status, fieldErrors);
  }

  return body as T;
}

export const medicineApi = {
  async getAll(search?: string): Promise<Medicine[]> {
    const url = search ? `${API_BASE}/medicines?search=${encodeURIComponent(search)}` : `${API_BASE}/medicines`;
    const response = await fetch(url);
    return handleResponse<Medicine[]>(response);
  },

  async create(input: MedicineInput): Promise<Medicine> {
    const response = await fetch(`${API_BASE}/medicines`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(input),
    });
    return handleResponse<Medicine>(response);
  },

  async update(id: number, input: MedicineInput): Promise<Medicine> {
    const response = await fetch(`${API_BASE}/medicines/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(input),
    });
    return handleResponse<Medicine>(response);
  },

  async remove(id: number): Promise<void> {
    const response = await fetch(`${API_BASE}/medicines/${id}`, { method: "DELETE" });
    return handleResponse<void>(response);
  },
};
