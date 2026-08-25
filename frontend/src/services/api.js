import axios from "axios";

const API_BASE_URL = "http://localhost:8000";

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json"
  }
});

export const getEnvironments = () => {
  return api.get("/environments");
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

export const loginAdmin = (data) => {
  return api.post("/auth/login", data);
};

export default api;