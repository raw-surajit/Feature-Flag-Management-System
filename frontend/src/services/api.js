import axios from "axios";

const API_BASE_URL = "http://localhost:8000";

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json"
  }
});

// Request Interceptor: Automatically attach the Bearer token to every request
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("access_token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

export const getEnvironments = () => {
  return api.get("/environments");
};

export const createEnvironment = (data) => {
  return api.post("/environments", data);
};

export const updateEnvironment = (environmentId, data) => {
  return api.put(`/environments/${environmentId}`, data);
};

export const deleteEnvironment = (environmentId) => {
  return api.delete(`/environments/${environmentId}`);
};

export const getFlags = () => {
  return api.get("/flags");
};

export const createFlag = (data) => {
  return api.post("/flags", data);
};

export const updateFlag = (flagId, data) => {
  return api.put(`/flags/${flagId}`, data);
};

export const deleteFlag = (flagId) => {
  return api.delete(`/flags/${flagId}`);
};

export const getTargetingRules = () => {
  return api.get("/targeting-rules");
};

export const createTargetingRule = (data) => {
  return api.post("/targeting-rules", data);
};

export const updateTargetingRule = (ruleId, data) => {
  return api.put(`/targeting-rules/${ruleId}`, data);
};

export const deleteTargetingRule = (ruleId) => {
  return api.delete(`/targeting-rules/${ruleId}`);
};

export const evaluateFlag = (data) => {
  return api.post("/evaluate", data);
};

export const getAnalytics = () => {
  return api.get("/analytics");
};

export const getAuditLogs = () => {
  return api.get("/audit-logs");
};


// Reverted to sending standard JSON, which matches your FastAPI backend
export const loginAdmin = (data) => {
  return api.post("/auth/login", data);
};

export default api;