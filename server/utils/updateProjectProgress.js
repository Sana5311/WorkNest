import Task from "../models/Task.js";
import Project from "../models/Project.js";

const updateProjectProgress = async(projectId) => {

    const totalTasks = await Task.countDocuments({
        project: projectId
    });

    const completedTasks = await Task.countDocuments({
        project: projectId,
        status: "Completed"
    });

    const progress = totalTasks === 0 ?
        0 :
        Math.round((completedTasks / totalTasks) * 100);

    const project = await Project.findById(projectId);

    if (!project) return;

    project.progress = progress;

    if (totalTasks > 0 && completedTasks === totalTasks) {

        project.status = "Completed";

    } else if (project.status === "Completed") {

        project.status = "In Progress";

    } else if (
        totalTasks > 0 &&
        project.status === "Not Started"
    ) {

        project.status = "In Progress";
    }

    await project.save();

    return progress;
};

export default updateProjectProgress;