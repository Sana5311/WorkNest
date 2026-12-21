import { useEffect, useState } from "react";
import { getProjects } from "../services/projectService";

const useProjectStats = () => {

    const [projects, setProjects] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {

        let cancelled = false;

        const fetchData = async() => {

            try {

                const data = await getProjects();

                if (!cancelled) {
                    setProjects(data.projects || []);
                }

            } catch (error) {
                setError(
                    (error.response &&
                        error.response.data &&
                        error.response.data.message) ||
                    "Failed to fetch project statistics"
                );
            } finally {
                setLoading(false);
            }
        };

        fetchData();

        return () => {
            cancelled = true;
        };

    }, []);

    const today = new Date().toISOString().slice(0, 10);

    const stats = {

        total: projects.length,

        active: projects.filter(
            p => p.status === "In Progress"
        ).length,

        completed: projects.filter(
            p => p.status === "Completed"
        ).length,

        overdue: projects.filter(
            p => p.status !== "Completed" &&
            p.deadline &&
            p.deadline.slice(0, 10) < today
        ).length,

        notStarted: projects.filter(
            p => p.status === "Not Started"
        ).length,

        onHold: projects.filter(
            p => p.status === "On Hold"
        ).length

    };

    return {
        projects,
        stats,
        loading,
        error
    };
};

export default useProjectStats;