import { useState, useEffect } from "react";
import { getTasks } from "../services/taskService";

const useTaskStats = () => {

    const [tasks, setTasks] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {

        let cancelled = false;

        const load = async() => {

            try {

                const data = await getTasks();

                if (!cancelled) {
                    setTasks(data.tasks || []);
                }

            } catch (error) {
                setError(
                    (error.response &&
                        error.response.data &&
                        error.response.data.message) ||
                    "Unable to load task statistics"
                );
            } finally {
                setLoading(false);
            }
        };
        load();

        return () => {
            cancelled = true;
        };

    }, []);

    const today = new Date().toISOString().slice(0, 10);

    const stats = {

        total: tasks.length,

        pending: tasks.filter(
            task => task.status !== "Completed"
        ).length,

        inProgress: tasks.filter(
            task => task.status === "In Progress"
        ).length,

        review: tasks.filter(
            task => task.status === "Review"
        ).length,

        completed: tasks.filter(
            task => task.status === "Completed"
        ).length,

        overdue: tasks.filter(
            task =>
            task.status !== "Completed" &&
            task.deadline &&
            task.deadline.slice(0, 10) < today
        ).length
    };

    return { tasks, stats, loading, error };
};

export default useTaskStats;