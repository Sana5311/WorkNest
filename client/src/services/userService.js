import api from "./api";

// Get all users
export const getUsers = async() => {
    const response = await api.get("/users");
    return response.data;
};

// Get available project managers
export const getManagers = async() => {
    const response = await api.get("/users/managers");
    return response.data;
};

// Get available developers
export const getDevelopers = async() => {
    const response = await api.get("/users/developers");
    return response.data;
};