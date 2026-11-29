
import axios from "axios";

const API = axios.create({
  baseURL: "http://127.0.0.1:8000",
  headers: {
    "Content-Type": "application/json",
  },
});

export const getProjects = () => API.get("/projects/");

export const createProject = (projectData) =>
  API.post("/projects/", projectData);

export const updateProject = (projectId, projectData) =>
  API.put(`/projects/${projectId}`, projectData);

export const deleteProject = (projectId) =>
  API.delete(`/projects/${projectId}`);

export const getProjectTasks = (projectId) =>
  API.get(`/tasks/project/${projectId}`);

export const createTask = (taskData) =>
  API.post("/tasks/", taskData);

export const updateTask = (taskId, taskData) =>
  API.put(`/tasks/${taskId}`, taskData);

export const deleteTask = (taskId) =>
  API.delete(`/tasks/${taskId}`);

export const analyzeRequirements = (requirements) =>
  API.post("/requirements/analyze", { requirements });

export const getAllProjectRisks = () => API.get("/risk/all");

export default API;
