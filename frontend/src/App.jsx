
import { useEffect, useState } from "react";
import {
  LayoutDashboard,
  FolderKanban,
  CheckSquare,
  BrainCircuit,
  ShieldAlert,
  Settings,
  Bell,
  Plus,
  Clock,
  CheckCircle2,
  ListTodo,
  TrendingUp,
  LogOut,
} from "lucide-react";
import { getProjects,
  createProject,
  getProjectTasks,
  createTask,
  updateTask,
  deleteTask, } from "./services/api";
import RequirementAnalysis from "./components/RequirementAnalysis";
import RiskAnalysis from "./components/RiskAnalysis";
import Login from "./pages/Login";
import Register from "./pages/Register";
import { getCurrentUser } from "./services/api";

function App() {
  const [currentUser, setCurrentUser] = useState(null);
const [authPage, setAuthPage] = useState("checking");

useEffect(() => {
  const token = localStorage.getItem("access_token");

  if (!token) {
    setAuthPage("login");
    return;
  }

  getCurrentUser()
    .then((response) => {
      setCurrentUser(response.data);
      setAuthPage("dashboard");
    })
    .catch(() => {
      localStorage.removeItem("access_token");
      localStorage.removeItem("user");
      setAuthPage("login");
    });
}, []);

const handleLogin = (user) => {
  setCurrentUser(user);
  setAuthPage("dashboard");
};

const handleLogout = () => {
  localStorage.removeItem("access_token");
  localStorage.removeItem("user");
  setCurrentUser(null);
  setAuthPage("login");
};
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showProjectForm, setShowProjectForm] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    start_date: "",
    end_date: "",
    budget: "",
    status: "Planning",
});
  const [selectedProject, setSelectedProject] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [showTaskForm, setShowTaskForm] = useState(false);
  const [taskData, setTaskData] = useState({
  title: "",
  description: "",
  assigned_to: "",
  priority: "Medium",
  status: "To Do",
  start_date: "",
  due_date: "",
  estimated_hours: "",
});
  const [activePage, setActivePage] = useState("Dashboard");
  const [projectProgress, setProjectProgress] = useState({});

  const updateProjectProgress = (projectId, projectTasks) => {
  const totalTasks = projectTasks.length;

  const completedTasks = projectTasks.filter(
    (task) => task.status === "Completed"
  ).length;

  const percentage =
    totalTasks === 0
      ? 0
      : Math.round((completedTasks / totalTasks) * 100);

  setProjectProgress((previous) => ({
    ...previous,
    [projectId]: {
      totalTasks,
      completedTasks,
      percentage,
    },
  }));
};

  useEffect(() => {
    if(authPage !== "dashboard") return;
    async function loadProjects() {
      try {
        const response = await getProjects();

const loadedProjects = response.data.projects;
setProjects(loadedProjects);

await Promise.all(
  loadedProjects.map(async (project) => {
    try {
      const taskResponse = await getProjectTasks(project._id);

      const projectTasks =
        taskResponse.data.tasks ?? taskResponse.data;

      updateProjectProgress(project._id, projectTasks);
    } catch (err) {
      console.error(
        `Could not load tasks for ${project.name}`,
        err
      );
    }
  })
);
      } catch (err) {
        setError("Could not load projects. Please check the backend.");
      } finally {
        setLoading(false);
      }
    }

    loadProjects();
  }, [authPage]);

  const handleProjectSubmit = async (e) => {
    e.preventDefault();

    try{
      const payload = {
        ...formData,
        budget: Number(formData.budget),
      };

      await createProject(payload);

      const response = await getProjects();
      setProjects(response.data.projects);

      setShowProjectForm(false);
      setFormData({
        name: "",
        description: "",
        start_date: "",
        end_date: "",
        budget: "",
        status: "Planning",
      });

      alert("Project created successfully");
    } catch(err){
      alert(err.response?.data?.detail || "Failed to create project.");
    }
  };

  const handleOpenTasks = async (project) => {
    setSelectedProject(project);
    setShowTaskForm(false);

    try{
      const response = await getProjectTasks(project._id);
      const projectTasks = response.data.tasks ?? response.data;
      setTasks(projectTasks);
      updateProjectProgress(project._id,projectTasks);
    } catch(err){
      console.log("Error loading tasks : ",err);
      alert("Could not load project tasks");
    }
  }

       
const handleTaskSubmit = async (e) => {
  e.preventDefault();

  if (!selectedProject) return;

  try {
    const payload = {
      ...taskData,
      project_id: selectedProject._id,
      assigned_to: taskData.assigned_to || null,
      estimated_hours: Number(taskData.estimated_hours),
    };

    await createTask(payload);

    const response = await getProjectTasks(selectedProject._id);

    const projectTasks = response.data.tasks ?? response.data;

    setTasks(projectTasks);
    updateProjectProgress(selectedProject._id, projectTasks);

    setShowTaskForm(false);
    setTaskData({
      title: "",
      description: "",
      assigned_to: "",
      priority: "Medium",
      status: "To Do",
      start_date: "",
      due_date: "",
      estimated_hours: "",
    });

    alert("Task created successfully!");
  } catch (err) {
    alert(err.response?.data?.detail || "Failed to create task.");
  }
};


const handleTaskStatusChange = async (taskId, newStatus) => {
  try {
    await updateTask(taskId, { status: newStatus });

    const response = await getProjectTasks(selectedProject._id);

    const projectTasks = response.data.tasks ?? response.data;

    setTasks(projectTasks);
    updateProjectProgress(selectedProject._id, projectTasks);
  } catch (err) {
    alert(err.response?.data?.detail || "Failed to update task.");
  }
};

const handleDeleteTask = async (taskId) => {
  if (!window.confirm("Are you sure you want to delete this task?")) {
    return;
  }

  try {
    await deleteTask(taskId);

    setTasks((currentTasks) => {
  const updatedTasks = currentTasks.filter(
    (task) => task._id !== taskId
  );

  updateProjectProgress(selectedProject._id, updatedTasks);

  return updatedTasks;
});
  } catch (err) {
    alert(err.response?.data?.detail || "Failed to delete task.");
  }
};



  const menuItems = [
    { name: "Dashboard", icon: LayoutDashboard },
    { name: "Requirement Analysis", icon: BrainCircuit },
    { name: "Risk Analysis", icon: ShieldAlert },
  ];

  if (authPage === "checking") {
  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-100">
      <p className="text-slate-600">Loading ProjectIQ...</p>
    </div>
  );
}

if (authPage === "login") {
  return (
    <Login
      onLogin={handleLogin}
      onSwitchToRegister={() => setAuthPage("register")}
    />
  );
}

if (authPage === "register") {
  return (
    <Register
      onSwitchToLogin={() => setAuthPage("login")}
    />
  );
}

  return (
    <div className="min-h-screen bg-slate-100 text-slate-800 flex">
      <aside className="w-64 bg-slate-950 text-white p-6 hidden md:block">
        <h1 className="text-xl font-bold mb-2">ProjectIQ</h1>
        <p className="text-xs text-slate-400 mb-10">
          Intelligent Project Management
        </p>

        <nav className="space-y-2">
          {menuItems.map((item, index) => {
            const Icon = item.icon;
            return (
              <div
                key={item.name}
                type="button"
                onClick={(() => setActivePage(item.name))}
                className={`w-full text-left flex items-center gap-3 px-4 py-3 rounded-lg text-sm ${
                  activePage === item.name
                    ? "bg-blue-600 text-white"
                    : "text-slate-400 hover:bg-slate-800"
                }`}
              >
                <Icon size={18} />
                {item.name}
              </div>
            );
          })}
        </nav>

<div className="mt-12 border-t border-slate-800 pt-5">
  <p className="text-sm font-semibold text-white">
    {currentUser?.name}
  </p>

  <p className="text-xs text-slate-400 mt-1">
    {currentUser?.role}
  </p>

  <button
    onClick={handleLogout}
    className="mt-5 w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm text-red-400 hover:bg-slate-800"
  >
    <LogOut size={18} />
    Logout
  </button>
</div>
      </aside>

      <main className="flex-1 p-6 md:p-9">
        <header className="flex justify-between items-center mb-9">
          <div>
            <h2 className="text-2xl font-bold">{activePage}</h2>
            <p className="text-sm text-slate-500 mt-1">
              Monitor your software projects in one place.
            </p>
          </div>
          <button className="p-3 bg-white rounded-xl shadow-sm">
            <Bell size={19} />
          </button>
        </header>

        {activePage === "Requirement Analysis" ? (
          <RequirementAnalysis/>
        ) : activePage === "Risk Analysis" ? (
          <RiskAnalysis/>
        ) : (
          <>

        <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5 mb-8">
          {[
            { label: "Total Projects", value: projects.length, icon: FolderKanban },
            { label: "Active Projects", value: projects.filter(p => p.status === "In Progress").length, icon: TrendingUp },
            { label: "Planning", value: projects.filter(p => p.status === "Planning").length, icon: Clock },
            { label: "Completed", value: projects.filter(p => p.status === "Completed").length, icon: CheckCircle2 },
          ].map((stat) => {
            const Icon = stat.icon;
            return (
              <div key={stat.label} className="bg-white p-5 rounded-2xl shadow-sm border border-slate-200">
                <div className="flex justify-between items-center">
                  <p className="text-sm text-slate-500">{stat.label}</p>
                  <Icon size={20} className="text-blue-600" />
                </div>
                <p className="text-3xl font-bold mt-4">{stat.value}</p>
              </div>
            );
          })}
        </section>


{showProjectForm && (
  <section className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 mb-6">
    <div className="flex justify-between items-center mb-5">
      <h3 className="text-lg font-semibold">Create New Project</h3>
      <button
        onClick={() => setShowProjectForm(false)}
        className="text-slate-500 hover:text-red-600"
      >
        Cancel
      </button>
    </div>

    <form onSubmit={handleProjectSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
      <input
        required
        minLength={3}
        placeholder="Project Name"
        className="border rounded-lg p-3"
        value={formData.name}
        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
      />

      <input
        required
        type="number"
        min="0.01"
        step="0.01"
        placeholder="Budget"
        className="border rounded-lg p-3"
        value={formData.budget}
        onChange={(e) => setFormData({ ...formData, budget: e.target.value })}
      />

      <textarea
        required
        minLength={10}
        placeholder="Project Description"
        className="border rounded-lg p-3 md:col-span-2"
        value={formData.description}
        onChange={(e) => setFormData({ ...formData, description: e.target.value })}
      />

      <div>
        <label className="text-sm text-slate-500">Start Date</label>
        <input
          required
          type="date"
          className="border rounded-lg p-3 w-full"
          value={formData.start_date}
          onChange={(e) => setFormData({ ...formData, start_date: e.target.value })}
        />
      </div>

      <div>
        <label className="text-sm text-slate-500">End Date</label>
        <input
          required
          type="date"
          className="border rounded-lg p-3 w-full"
          value={formData.end_date}
          onChange={(e) => setFormData({ ...formData, end_date: e.target.value })}
        />
      </div>

      <div>
        <label className="text-sm text-slate-500">Status</label>
        <select
          className="border rounded-lg p-3 w-full"
          value={formData.status}
          onChange={(e) => setFormData({ ...formData, status: e.target.value })}
        >
          <option>Planning</option>
          <option>In Progress</option>
          <option>On Hold</option>
          <option>Completed</option>
        </select>
      </div>

      <div className="flex items-end">
        <button
          type="submit"
          className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg w-full"
        >
          Create Project
        </button>
      </div>
    </form>
  </section>
)}


        <section className="bg-white rounded-2xl border border-slate-200 shadow-sm">
          <div className="p-6 border-b border-slate-100 flex justify-between items-center">
            <div>
              <h3 className="font-semibold text-lg">Recent Projects</h3>
              <p className="text-sm text-slate-500 mt-1">
                Projects stored in your database
              </p>
            </div>
            <button onClick={() => setShowProjectForm(true)} className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm flex items-center gap-2">
              <Plus size={16} />
              New Project
            </button>
          </div>

          <div className="p-6">
            {loading ? (
              <p className="text-slate-500">Loading projects...</p>
            ) : error ? (
              <p className="text-red-600">{error}</p>
            ) : projects.length === 0 ? (
              <div className="text-center py-10">
                <ListTodo size={35} className="mx-auto text-slate-300 mb-3" />
                <p className="font-medium">No projects yet</p>
                <p className="text-sm text-slate-500 mt-1">
                  Create your first project to get started.
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead className="text-slate-500 border-b">
                    <tr>
                      <th className="py-3">Project</th>
                      <th className="py-3">Status</th>
                      <th className="py-3">Start Date</th>
                      <th className="py-3">Deadline</th>
                      <th className="py-3">Progress</th>
                      <th className="py-3">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {projects.map((project) => (
                      <tr key={project._id} className="border-b last:border-0">
                        <td className="py-4 font-medium">{project.name}</td>
                        <td className="py-4">{project.status}</td>
                        <td className="py-4">{project.start_date}</td>
                        <td className="py-4">{project.end_date}</td>
                        <td className="py-4 min-w-[160px]">
  {(() => {
    const progress = projectProgress[project._id] || {
      totalTasks: 0,
      completedTasks: 0,
      percentage: 0,
    };

    return (
      <div>
        <div className="flex justify-between text-xs mb-1">
          <span className="text-slate-500">
            {progress.completedTasks}/{progress.totalTasks} tasks
          </span>
          <span className="font-semibold">
            {progress.percentage}%
          </span>
        </div>

        <div className="w-full bg-slate-200 rounded-full h-2">
          <div
            className="bg-green-500 h-2 rounded-full transition-all"
            style={{ width: `${progress.percentage}%` }}
          />
        </div>
      </div>
    );
  })()}
</td>
                        <td className="py-4">
                           <button
                             onClick={() => handleOpenTasks(project)}
                               className="text-blue-600 hover:text-blue-800 font-medium"
                            >
                                View Tasks
                            </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </section>

{selectedProject && (
  <section className="bg-white rounded-2xl border border-slate-200 shadow-sm mt-6">
    <div className="p-6 border-b border-slate-100 flex justify-between items-center">
      <div>
        <h3 className="font-semibold text-lg">Task Management</h3>
        <p className="text-sm text-slate-500 mt-1">
          {selectedProject.name}
        </p>
      </div>

      <button
        onClick={() => setShowTaskForm(!showTaskForm)}
        className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm"
      >
        <Plus size={16} className="inline mr-2" />
        Add Task
      </button>
    </div>


{showTaskForm && (
  <form
    onSubmit={handleTaskSubmit}
    className="p-6 grid grid-cols-1 md:grid-cols-2 gap-4 border-b"
  >
    <input
      required
      minLength={3}
      placeholder="Task Title"
      className="border rounded-lg p-3"
      value={taskData.title}
      onChange={(e) =>
        setTaskData({ ...taskData, title: e.target.value })
      }
    />

    <input
      placeholder="Assigned To (optional)"
      className="border rounded-lg p-3"
      value={taskData.assigned_to}
      onChange={(e) =>
        setTaskData({ ...taskData, assigned_to: e.target.value })
      }
    />

    <textarea
      required
      minLength={5}
      placeholder="Task Description"
      className="border rounded-lg p-3 md:col-span-2"
      value={taskData.description}
      onChange={(e) =>
        setTaskData({ ...taskData, description: e.target.value })
      }
    />

    <div>
      <label className="text-sm text-slate-500">Start Date</label>
      <input
        required
        type="date"
        className="border rounded-lg p-3 w-full"
        value={taskData.start_date}
        onChange={(e) =>
          setTaskData({ ...taskData, start_date: e.target.value })
        }
      />
    </div>

    <div>
      <label className="text-sm text-slate-500">Due Date</label>
      <input
        required
        type="date"
        className="border rounded-lg p-3 w-full"
        value={taskData.due_date}
        onChange={(e) =>
          setTaskData({ ...taskData, due_date: e.target.value })
        }
      />
    </div>

    <select
      className="border rounded-lg p-3"
      value={taskData.priority}
      onChange={(e) =>
        setTaskData({ ...taskData, priority: e.target.value })
      }
    >
      <option>Low</option>
      <option>Medium</option>
      <option>High</option>
      <option>Critical</option>
    </select>

    <select
      className="border rounded-lg p-3"
      value={taskData.status}
      onChange={(e) =>
        setTaskData({ ...taskData, status: e.target.value })
      }
    >
      <option>To Do</option>
      <option>In Progress</option>
      <option>Under Review</option>
      <option>Completed</option>
    </select>

    <input
      required
      type="number"
      min="0.1"
      step="0.1"
      placeholder="Estimated Hours"
      className="border rounded-lg p-3"
      value={taskData.estimated_hours}
      onChange={(e) =>
        setTaskData({ ...taskData, estimated_hours: e.target.value })
      }
    />

    <div className="flex gap-3">
      <button
        type="submit"
        className="bg-blue-600 text-white px-5 py-3 rounded-lg"
      >
        Save Task
      </button>
      <button
        type="button"
        onClick={() => setShowTaskForm(false)}
        className="border px-5 py-3 rounded-lg"
      >
        Cancel
      </button>
    </div>
  </form>
)}


    <div className="p-6">
      {tasks.length === 0 ? (
        <p className="text-slate-500 text-center py-6">
          No tasks found. Add your first task.
        </p>
      ) : (
        <div className="space-y-3">
          {tasks.map((task) => (
            <div
              key={task._id}
              className="border rounded-xl p-4 flex justify-between items-center"
            >
              <div>
                <h4 className="font-medium">{task.title}</h4>
                <p className="text-sm text-slate-500">
                  Priority: {task.priority} | Due: {task.due_date}
                </p>
              </div>

              
<div className="flex items-center gap-3">
  <select
    value={task.status}
    onChange={(e) =>
      handleTaskStatusChange(task._id, e.target.value)
    }
    className="border rounded-lg px-3 py-2 text-sm"
  >
    <option>To Do</option>
    <option>In Progress</option>
    <option>Under Review</option>
    <option>Completed</option>
  </select>

  <button
    onClick={() => handleDeleteTask(task._id)}
    className="text-red-500 hover:text-red-700 text-sm font-medium"
  >
    Delete
  </button>
</div>

            </div>
          ))}
        </div>
      )}
    </div>
  </section>
)}

  </>
        )}

      </main>
    </div>
  );
}

export default App;
