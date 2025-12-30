import { QueryClient } from "@tanstack/react-query";

// --- HÀM GỌI API CHUẨN ---
// ⚠️ Đã xóa ": string", ": unknown" ở đây
export async function apiRequest(method, path, body) {
  const url = path.startsWith("/") ? path : `/${path}`;
  const headers = { "Content-Type": "application/json" };

  const token = localStorage.getItem("token");
  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  const res = await fetch(url, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });

  if (!res.ok) {
    const responseText = await res.text();
    let errorMessage = `Lỗi kết nối (${res.status})`;
    try {
      const errorData = JSON.parse(responseText);
      errorMessage = errorData.message || errorData.error || errorMessage;
    } catch (e) {
      if (res.status === 404) errorMessage = "Không tìm thấy đường dẫn API (404).";
    }
    throw new Error(errorMessage);
  }

  if (res.status === 204) return null;
  return res.json();
}

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      queryFn: async ({ queryKey }) => {
        const path = queryKey[0];
        if (typeof path !== "string") throw new Error("Query key không hợp lệ");
        return apiRequest("GET", path);
      },
      retry: false,
      refetchOnWindowFocus: false,
    },
    mutations: { retry: false }
  },
});