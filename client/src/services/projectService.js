import api from "./api";

// Get all accessible projects
export const getProjects = async() => {
    const response = await api.get("/projects");
    return response.data;
};

// Get a single project
export const getProjectById = async(id) => {
    const response = await api.get(`/projects/${id}`);
    return response.data;
};

// Create a new project
export const createProject = async(projectData) => {
    const response = await api.post(
        "/projects",
        projectData
    );
    return response.data;
};

// Update an existing project
export const updateProject = async(id, projectData) => {
    const response = await api.put(
        `/projects/${id}`,
        projectData
    );
    return response.data;
};

// Delete a project
export const deleteProject = async(id) => {
    const response = await api.delete(`/projects/${id}`);
    return response.data;
};