import api from "./api";

export const getTasks = async() =>
    (await api.get("/tasks")).data;

export const getTaskById = async id =>
    (await api.get(`/tasks/${id}`)).data;

export const createTask = async data =>
    (await api.post("/tasks", data)).data;

export const updateTask = async(id, data) =>
    (await api.put(`/tasks/${id}`, data)).data;

export const deleteTask = async id =>
    (await api.delete(`/tasks/${id}`)).data;

export const startTask = async id =>
    (await api.patch(`/tasks/${id}/start`)).data;

export const updateTaskProgress = async(id, data) =>
    (await api.patch(`/tasks/${id}/progress`, data)).data;

export const submitTask = async id =>
    (await api.patch(`/tasks/${id}/submit`)).data;

export const reviewTask = async(id, data) =>
    (await api.patch(`/tasks/${id}/review`, data)).data;

export const addComment = async(id, data) =>
    (await api.post(`/tasks/${id}/comments`, data)).data;

export const getComments = async id =>
    (await api.get(`/tasks/${id}/comments`)).data;

export const getProgressHistory = async id =>
    (await api.get(`/tasks/${id}/progress-history`)).data;