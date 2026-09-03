import type {
  BestMatchResponse,
  CareerAdviceResponse,
  CareerChatResponse,
  CareerJobMatchesResponse,
  CheckedResumesResponse,
  ChecksResponse,
  Job,
  LoginResponse,
  MatchResult,
  PersonChecksResponse,
  Resume,
  Settings,
  User,
} from "./types";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000/api/v1";

export class ApiError extends Error {
  status: number;

  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

function getToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem("hf_token");
}

async function request<T>(
  path: string,
  options: RequestInit = {},
): Promise<T> {
  const headers = new Headers(options.headers || {});
  const token = getToken();

  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  if (options.body && !(options.body instanceof FormData)) {
    headers.set("Content-Type", "application/json");
  }

  const res = await fetch(`${API_URL}${path}`, {
    ...options,
    headers,
  });

  if (!res.ok) {
    let detail = `Request failed (${res.status})`;
    try {
      const data = await res.json();
      detail = data.detail || detail;
      if (Array.isArray(detail)) {
        detail = detail.map((d: { msg?: string }) => d.msg || String(d)).join(", ");
      }
    } catch {
      /* ignore */
    }
    throw new ApiError(res.status, String(detail));
  }

  if (res.status === 204) {
    return undefined as T;
  }

  return res.json() as Promise<T>;
}

export const api = {
  registerCareerUser(data: {
    full_name: string;
    email: string;
    password: string;
  }) {
    return request<User>("/user-career/register-user", {
      method: "POST",
      body: JSON.stringify(data),
    });
  },

  login(email: string, password: string) {
    return request<LoginResponse>("/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    });
  },

  getJobs(scope: "all" | "my" = "all") {
    const suffix = scope === "my" ? "?scope=my" : "";
    return request<Job[]>(`/jobs${suffix}`);
  },

  getMyJobs() {
    return request<Job[]>("/jobs/my");
  },

  getJob(id: string) {
    return request<Job>(`/jobs/${id}`);
  },

  createJob(data: { title: string; company: string; description: string }) {
    return request<Job>("/jobs", {
      method: "POST",
      body: JSON.stringify(data),
    });
  },

  deleteJob(id: string) {
    return request<{ message: string }>(`/jobs/${id}`, { method: "DELETE" });
  },

  analyzeJob(id: string) {
    return request<{ job_id: string; skills: string[] }>(`/jobs/${id}/analyze`, {
      method: "POST",
    });
  },

  getResumes(scope: "all" | "my" = "all") {
    const suffix = scope === "my" ? "?scope=my" : "";
    return request<Resume[]>(`/resumes${suffix}`);
  },

  getMyResumes() {
    return request<Resume[]>("/resumes/my");
  },

  uploadResume(file: File) {
    const form = new FormData();
    form.append("file", file);
    return request<Resume>("/resumes/upload", {
      method: "POST",
      body: form,
    });
  },

  uploadCareerCv(file: File) {
    const form = new FormData();
    form.append("file", file);
    return request<Resume>("/user-career/upload-cv", {
      method: "POST",
      body: form,
    });
  },

  getCareerResumes() {
    return request<Resume[]>("/user-career/resumes");
  },

  evaluateCareerResume(resumeId: string, option: "existing_jobs" | "ai_career") {
    return request<CareerJobMatchesResponse | CareerAdviceResponse>(
      `/user-career/resumes/${resumeId}/evaluate?option=${option}`,
      { method: "POST" },
    );
  },

  careerChat(data: {
    message: string;
    resume_id?: string;
    history: { role: "user" | "assistant"; content: string }[];
  }) {
    return request<CareerChatResponse>("/user-career/chat", {
      method: "POST",
      body: JSON.stringify(data),
    });
  },

  deleteResume(id: string) {
    return request<{ message: string }>(`/resumes/${id}`, {
      method: "DELETE",
    });
  },

  getMatches(limit = 100) {
    return request<MatchResult[]>(`/match?limit=${limit}`);
  },

  getMatchesByResume(resumeId: string) {
    return request<MatchResult[]>(`/match/by-resume/${resumeId}`);
  },

  getCheckedResumes(limit = 500) {
    return request<CheckedResumesResponse>(`/match/checked?limit=${limit}`);
  },

  getChecks(limit = 500) {
    return request<ChecksResponse>(`/match/checks?limit=${limit}`);
  },

  getPersonChecks(userId: string, limit = 100) {
    return request<PersonChecksResponse>(
      `/match/checks/person/${userId}?limit=${limit}`,
    );
  },

  matchResume(resumeId: string, force = false) {
    return request<BestMatchResponse>(
      `/match/${resumeId}?force=${force}`,
      { method: "POST" },
    );
  },

  matchResumeMyPostedJobs(resumeId: string, force = false) {
    return request<BestMatchResponse>(
      `/match/${resumeId}/my-jobs?force=${force}`,
      { method: "POST" },
    );
  },

  matchResumeWithJob(resumeId: string, jobId: string, force = false) {
    return request<MatchResult>(
      `/match/${resumeId}/${jobId}?force=${force}`,
      { method: "POST" },
    );
  },

  getSettings() {
    return request<Settings>("/admin/settings");
  },

  updateSettings(match_score_threshold: number) {
    return request<Settings>("/admin/settings", {
      method: "PUT",
      body: JSON.stringify({ match_score_threshold }),
    });
  },

  listHrUsers() {
    return request<User[]>("/admin/users");
  },

  createHrUser(data: {
    full_name: string;
    email: string;
    password: string;
  }) {
    return request<User>("/admin/users", {
      method: "POST",
      body: JSON.stringify(data),
    });
  },

  deleteHrUser(id: string) {
    return request<{ message: string }>(`/admin/users/${id}`, {
      method: "DELETE",
    });
  },

  listCareerUsers() {
    return request<User[]>("/admin/career-users");
  },

  getCareerUser(id: string) {
    return request<User>(`/admin/career-users/${id}`);
  },

  createCareerUser(data: {
    full_name: string;
    email: string;
    password: string;
  }) {
    return request<User>("/admin/career-users", {
      method: "POST",
      body: JSON.stringify(data),
    });
  },

  deleteCareerUser(id: string) {
    return request<{ message: string }>(`/admin/career-users/${id}`, {
      method: "DELETE",
    });
  },
};
