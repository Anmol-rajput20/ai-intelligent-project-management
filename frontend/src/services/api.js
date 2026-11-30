
import axios from "axios";

const API = axios.create({
  baseURL: "http://127.0.0.1:8000",
  headers: {
    "Content-Type": "application/json",
  },
});

// Automatically attach JWT token to every API request
API.interceptors.request.use((config) => {
  const token = localStorage.getItem("access_token");

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

// Authentication APIs
export const registerUser = (userData) =>
  API.post("/auth/register", userData);

export const loginUser = (email, password) => {
  const formData = new URLSearchParams();
  formData.append("username", email);
  formData.append("password", password);

  return API.post("/auth/login", formData, {
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
    },
  });
};

export const getCurrentUser = () => API.get("/auth/me");

// Project APIs
export const getProjects = () => API.get("/projects/");

export const createProject = (projectData) =>
  API.post("/projects/", projectData);

export const updateProject = (projectId, projectData) =>
  API.put(`/projects/${projectId}`, projectData);

export const deleteProject = (projectId) =>
  API.delete(`/projects/${projectId}`);

// Task APIs
export const getProjectTasks = (projectId) =>
  API.get(`/tasks/project/${projectId}`);

export const createTask = (taskData) =>
  API.post("/tasks/", taskData);

export const updateTask = (taskId, taskData) =>
  API.put(`/tasks/${taskId}`, taskData);

export const deleteTask = (taskId) =>
  API.delete(`/tasks/${taskId}`);

// Requirement Analysis
export const analyzeRequirements = (requirements) =>
  API.post("/requirements/analyze", { requirements });

// Risk Analysis
export const getAllProjectRisks = () => API.get("/risk/all");

export default API;
