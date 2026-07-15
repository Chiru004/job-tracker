import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Bell,
  BriefcaseBusiness,
  CalendarCheck,
  CircleCheckBig,
  CircleX,
  Plus,
  Search,
  TrendingUp,
  Trash2,
  Pencil,
  X,
} from "lucide-react";

import {
  Area,
  AreaChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import "./App.css";

const API_URL = "http://localhost:8080/api/jobs";

const pieColors = ["#168cff", "#8b5cf6", "#22c55e", "#ef4444"];

const normalizeStatus = (status) =>
  String(status || "").trim().toLowerCase();

function App() {
  const [jobs, setJobs] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [editingJob, setEditingJob] = useState(null);
  const [jobToDelete, setJobToDelete] = useState(null);
  const [showNotifications, setShowNotifications] = useState(false);
  const [hasUnreadNotifications, setHasUnreadNotifications] = useState(false);
  const [toast, setToast] = useState(null);
  const showToast = (message, type = "success") => {
    setToast({
      message,
      type,
    });

    setTimeout(() => {
      setToast(null);
    }, 3000);
  };

  const [form, setForm] = useState({
    companyName: "",
    jobRole: "",
    status: "Applied",
    appliedDate: "",
  });

  const fetchJobs = async () => {
    try {
      const response = await fetch(API_URL);
      const data = await response.json();

      console.log("DATABASE JOBS:", data);

      setJobs(data);
	
    } catch (error) {
      console.error("Failed to load jobs:", error);
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => {
    fetchJobs();
  }, []);

  const handleChange = (event) => {
    setForm({
      ...form,
      [event.target.name]: event.target.value,
    });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    const application = {
      companyName: form.companyName.trim(),
      jobRole: form.jobRole.trim(),
      status: form.status.trim(),
      appliedDate: form.appliedDate,
    };

    try {
      const response = await fetch(API_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(application),
      });

      if (!response.ok) {
        throw new Error("Failed to add application");
      }

      await fetchJobs();
	  setHasUnreadNotifications(true);
	  showToast("Application added successfully")

      setForm({
        companyName: "",
        jobRole: "",
        status: "Applied",
        appliedDate: "",
      });

      setIsModalOpen(false);
    } catch (error) {
      console.error("SAVE ERROR:", error);
	  showToast("Failed to add application", "error");
    }
  };
  const handleEditSubmit = async (event) => {
    event.preventDefault();

    try {
      const response = await fetch(`${API_URL}/${editingJob.id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(editingJob),
      });

      if (!response.ok) {
        throw new Error("Failed to update application");
      }

      await fetchJobs();
	  showToast("Application updated successfully");
	  setHasUnreadNotifications(true);
      setEditingJob(null);
    } catch (error) {
      console.error(error);
	  showToast("Failed to update application", "error");
    }
  };

  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this application?"
    );

    if (!confirmed) return;

    try {
      const response = await fetch(`${API_URL}/${id}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        throw new Error("Failed to delete application");
      }

      await fetchJobs();
	  setHasUnreadNotifications(true);
	  showToast("Application deleted successfully");
    } catch (error) {
      console.error(error);
	  showToast("Failed to delete application", "error");
    }
  };

  const stats = useMemo(() => {
    const interviews = jobs.filter(
      (job) => normalizeStatus(job.status) === "interview"
    ).length;

    const offers = jobs.filter(
      (job) => normalizeStatus(job.status) === "offer"
    ).length;

    const rejected = jobs.filter(
      (job) => normalizeStatus(job.status) === "rejected"
    ).length;

    return [
      {
        title: "Total Applications",
        value: jobs.length,
        icon: BriefcaseBusiness,
      },
      {
        title: "Interviews",
        value: interviews,
        icon: CalendarCheck,
      },
      {
        title: "Offers",
        value: offers,
        icon: CircleCheckBig,
      },
      {
        title: "Rejected",
        value: rejected,
        icon: CircleX,
      },
    ];
  }, [jobs]);

  const statusData = useMemo(() => {
    const statuses = ["Applied", "Interview", "Offer", "Rejected"];

    return statuses.map((status) => ({
      name: status,
      value: jobs.filter(
        (job) =>
          normalizeStatus(job.status) === normalizeStatus(status)
      ).length,
    }));
  }, [jobs]);

  const chartData = useMemo(() => {
    const months = [
      "Jan",
      "Feb",
      "Mar",
      "Apr",
      "May",
      "Jun",
      "Jul",
      "Aug",
      "Sep",
      "Oct",
      "Nov",
      "Dec",
    ];

    return months.map((month, index) => ({
      month,
      applications: jobs.filter((job) => {
        if (!job.appliedDate) {
          return false;
        }

        const date = new Date(`${job.appliedDate}T00:00:00`);

        return date.getMonth() === index;
      }).length,
    }));
  }, [jobs]);

  const filteredJobs = jobs.filter((job) => {
    const value = search.trim().toLowerCase();

    return (
      job.companyName?.toLowerCase().includes(value) ||
      job.jobRole?.toLowerCase().includes(value) ||
      normalizeStatus(job.status).includes(value)
    );
  });

  return (
    <main className="dashboard">
      <div className="ambient ambient-one" />
      <div className="ambient ambient-two" />

      <section className="dashboard-shell">
        <header className="topbar">
          <div>
            <p className="eyebrow">CAREER COMMAND CENTER</p>

            <h1>Job Tracker</h1>

            <p className="subtitle">
              Track applications. Measure progress. Land the offer.
            </p>
          </div>

          <div className="topbar-actions">
		  <button
		    className="icon-button notification-button"
			onClick={() => {
			  setShowNotifications(!showNotifications);
			  setHasUnreadNotifications(false);
			}}
		  >
		    <Bell size={19} />

			{hasUnreadNotifications && (
			  <span className="notification-dot" />
			)}
		  </button>
		  {showNotifications && (
		    <motion.div
		      className="notification-panel"
		      initial={{ opacity: 0, y: -10, scale: 0.95 }}
		      animate={{ opacity: 1, y: 0, scale: 1 }}
		    >
		      <div className="notification-header">
		        <div>
		          <p className="card-label">ACTIVITY CENTER</p>
		          <h3>Notifications</h3>
		        </div>

		        <button onClick={() => setShowNotifications(false)}>
		          <X size={18} />
		        </button>
		      </div>

		      <div className="notification-list">
		        {jobs.length === 0 ? (
		          <p className="notification-empty">
		            No recent activity.
		          </p>
		        ) : (
		          jobs.slice(0, 5).map((job) => (
		            <div
		              className="notification-item"
		              key={job.id}
		            >
		              <div className="notification-item-icon">
		                <BriefcaseBusiness size={18} />
		              </div>

		              <div>
		                <strong>{job.companyName}</strong>

		                <p>
		                  {job.jobRole} is currently{" "}
		                  <span>{job.status}</span>
		                </p>

		                <small>{job.appliedDate}</small>
		              </div>
		            </div>
		          ))
		        )}
		      </div>
		    </motion.div>
		  )}

            <button
              className="add-button"
              onClick={() => setIsModalOpen(true)}
            >
              <Plus size={19} />

              Add Application
            </button>
          </div>
        </header>

        <section className="stats-grid">
          {stats.map((stat, index) => {
            const Icon = stat.icon;

            return (
              <motion.article
                className="glass-card stat-card"
                key={stat.title}
                initial={{
                  opacity: 0,
                  y: 18,
                }}
                animate={{
                  opacity: 1,
                  y: 0,
                }}
                transition={{
                  delay: index * 0.08,
                }}
                whileHover={{
                  y: -5,
                }}
              >
                <div className="stat-icon">
                  <Icon size={22} />
                </div>

                <p>{stat.title}</p>

                <h2>{stat.value}</h2>

                <span>
                  <TrendingUp size={14} />

                  Live database data
                </span>
              </motion.article>
            );
          })}
        </section>

        <section className="analytics-grid">
          <article className="glass-card chart-card">
            <div className="card-heading">
              <div>
                <p className="card-label">
                  APPLICATION VELOCITY
                </p>

                <h3>Applications Over Time</h3>
              </div>

              <span className="live-pill">
                Live overview
              </span>
            </div>

            <div className="chart-wrapper">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData}>
                  <defs>
                    <linearGradient
                      id="applicationGlow"
                      x1="0"
                      y1="0"
                      x2="0"
                      y2="1"
                    >
                      <stop
                        offset="5%"
                        stopColor="#168cff"
                        stopOpacity={0.5}
                      />

                      <stop
                        offset="95%"
                        stopColor="#168cff"
                        stopOpacity={0}
                      />
                    </linearGradient>
                  </defs>

                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke="#18314f"
                  />

                  <XAxis
                    dataKey="month"
                    stroke="#6f87a4"
                  />

                  <YAxis
                    stroke="#6f87a4"
                    allowDecimals={false}
                  />

                  <Tooltip />

                  <Area
                    type="monotone"
                    dataKey="applications"
                    stroke="#168cff"
                    strokeWidth={3}
                    fill="url(#applicationGlow)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </article>

          <article className="glass-card status-card">
            <div className="card-heading">
              <div>
                <p className="card-label">
                  PIPELINE
                </p>

                <h3>Application Status</h3>
              </div>
            </div>

            <div className="pie-wrapper">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={statusData}
                    dataKey="value"
                    innerRadius={70}
                    outerRadius={98}
                    paddingAngle={5}
                  >
                    {statusData.map((item, index) => (
                      <Cell
                        key={item.name}
                        fill={pieColors[index]}
                      />
                    ))}
                  </Pie>

                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>

              <div className="pie-center">
                <strong>{jobs.length}</strong>

                <span>Total</span>
              </div>
            </div>

            <div className="status-legend">
              {statusData.map((item, index) => (
                <div key={item.name}>
                  <i
                    style={{
                      background: pieColors[index],
                    }}
                  />

                  <span>{item.name}</span>

                  <strong>{item.value}</strong>
                </div>
              ))}
            </div>
          </article>
        </section>

        <section className="glass-card jobs-card">
          <div className="jobs-header">
            <div>
              <p className="card-label">
                RECENT ACTIVITY
              </p>

              <h3>Recent Applications</h3>
            </div>

            <div className="search-box">
              <Search size={17} />

              <input
                placeholder="Search applications..."
                value={search}
                onChange={(event) =>
                  setSearch(event.target.value)
                }
              />
            </div>
          </div>

          <div className="job-table">
            <div className="job-row job-table-head">
              <span>Company</span>
              <span>Role</span>
              <span>Status</span>
              <span>Applied Date</span>
            </div>

            {loading ? (
              <p className="empty-message">
                Loading applications...
              </p>
            ) : filteredJobs.length === 0 ? (
              <p className="empty-message">
                No applications found. Add your first one.
              </p>
            ) : (
              filteredJobs.map((job) => (
                <motion.div
                  className="job-row"
                  key={job.id}
                  whileHover={{
                    x: 5,
                  }}
                >
                  <strong>
                    {job.companyName}
                  </strong>

                  <span>
                    {job.jobRole}
                  </span>

                  <span>
                    <b
                      className={`status-badge ${normalizeStatus(
                        job.status
                      )}`}
                    >
                      {job.status}
                    </b>
                  </span>
				  <div className="job-actions">
				    <span>{job.appliedDate}</span>

				    <div className="action-buttons">
				      <button onClick={() => setEditingJob(job)}>
				        <Pencil size={17} />
				      </button>

					  <button onClick={() => setJobToDelete(job)}>
					    <Trash2 size={17} />
					  </button>
				    </div>
				  </div>
                </motion.div>
              ))
            )}
          </div>
        </section>
      </section>

      <AnimatePresence>
        {isModalOpen && (
          <motion.div
            className="modal-overlay"
            initial={{
              opacity: 0,
            }}
            animate={{
              opacity: 1,
            }}
            exit={{
              opacity: 0,
            }}
          >
            <motion.div
              className="application-modal"
              initial={{
                opacity: 0,
                scale: 0.9,
                y: 30,
              }}
              animate={{
                opacity: 1,
                scale: 1,
                y: 0,
              }}
              exit={{
                opacity: 0,
                scale: 0.9,
                y: 30,
              }}
            >
              <div className="modal-header">
                <div>
                  <p className="card-label">
                    NEW OPPORTUNITY
                  </p>

                  <h2>Add Application</h2>
                </div>

                <button
                  className="modal-close"
                  onClick={() =>
                    setIsModalOpen(false)
                  }
                >
                  <X size={20} />
                </button>
              </div>

              <form onSubmit={handleSubmit}>
                <div className="form-group">
                  <label>Company Name</label>

                  <input
                    name="companyName"
                    value={form.companyName}
                    onChange={handleChange}
                    placeholder="Example: TCS"
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Job Role</label>

                  <input
                    name="jobRole"
                    value={form.jobRole}
                    onChange={handleChange}
                    placeholder="Example: Software Engineer"
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Status</label>

                  <select
                    name="status"
                    value={form.status}
                    onChange={handleChange}
                  >
                    <option value="Applied">
                      Applied
                    </option>

                    <option value="Interview">
                      Interview
                    </option>

                    <option value="Offer">
                      Offer
                    </option>

                    <option value="Rejected">
                      Rejected
                    </option>
                  </select>
                </div>

                <div className="form-group">
                  <label>Applied Date</label>

                  <input
                    type="date"
                    name="appliedDate"
                    value={form.appliedDate}
                    onChange={handleChange}
                    required
                  />
                </div>

                <button
                  className="submit-application"
                  type="submit"
                >
                  <Plus size={18} />

                  Save Application
                </button>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
	  <AnimatePresence>
	    {editingJob && (
	      <motion.div
	        className="modal-overlay"
	        initial={{ opacity: 0 }}
	        animate={{ opacity: 1 }}
	        exit={{ opacity: 0 }}
	      >
	        <motion.div
	          className="application-modal"
	          initial={{ opacity: 0, scale: 0.9, y: 30 }}
	          animate={{ opacity: 1, scale: 1, y: 0 }}
	          exit={{ opacity: 0, scale: 0.9, y: 30 }}
	        >
	          <div className="modal-header">
	            <div>
	              <p className="card-label">UPDATE OPPORTUNITY</p>
	              <h2>Edit Application</h2>
	            </div>

	            <button
	              className="modal-close"
	              onClick={() => setEditingJob(null)}
	            >
	              <X size={20} />
	            </button>
	          </div>

	          <form onSubmit={handleEditSubmit}>
	            <div className="form-group">
	              <label>Company Name</label>
	              <input
	                value={editingJob.companyName}
	                onChange={(event) =>
	                  setEditingJob({
	                    ...editingJob,
	                    companyName: event.target.value,
	                  })
	                }
	                required
	              />
	            </div>

	            <div className="form-group">
	              <label>Job Role</label>
	              <input
	                value={editingJob.jobRole}
	                onChange={(event) =>
	                  setEditingJob({
	                    ...editingJob,
	                    jobRole: event.target.value,
	                  })
	                }
	                required
	              />
	            </div>

	            <div className="form-group">
	              <label>Status</label>
	              <select
	                value={editingJob.status}
	                onChange={(event) =>
	                  setEditingJob({
	                    ...editingJob,
	                    status: event.target.value,
	                  })
	                }
	              >
	                <option>Applied</option>
	                <option>Interview</option>
	                <option>Offer</option>
	                <option>Rejected</option>
	              </select>
	            </div>

	            <div className="form-group">
	              <label>Applied Date</label>
	              <input
	                type="date"
	                value={editingJob.appliedDate}
	                onChange={(event) =>
	                  setEditingJob({
	                    ...editingJob,
	                    appliedDate: event.target.value,
	                  })
	                }
	                required
	              />
	            </div>

	            <button className="submit-application" type="submit">
	              <Pencil size={18} />
	              Update Application
	            </button>
	          </form>
	        </motion.div>
	      </motion.div>
	    )}
		{jobToDelete && (
		  <motion.div
		    className="modal-overlay"
		    initial={{ opacity: 0 }}
		    animate={{ opacity: 1 }}
		    exit={{ opacity: 0 }}
		  >
		    <motion.div
		      className="delete-modal"
		      initial={{ opacity: 0, scale: 0.9, y: 20 }}
		      animate={{ opacity: 1, scale: 1, y: 0 }}
		      exit={{ opacity: 0, scale: 0.9, y: 20 }}
		    >
		      <div className="delete-icon">
		        <Trash2 size={26} />
		      </div>

		      <h2>Delete Application?</h2>

		      <p>
		        Are you sure you want to delete{" "}
		        <strong>
		          {jobToDelete.companyName} – {jobToDelete.jobRole}
		        </strong>
		        ?
		      </p>

		      <div className="delete-actions">
		        <button
		          className="cancel-delete"
		          onClick={() => setJobToDelete(null)}
		        >
		          Cancel
		        </button>

		        <button
		          className="confirm-delete"
		          onClick={async () => {
		            await handleDelete(jobToDelete.id);
		            setJobToDelete(null);
		          }}
		        >
		          <Trash2 size={17} />
		          Delete Application
		        </button>
		      </div>
		    </motion.div>
		  </motion.div>
		)}
	  </AnimatePresence>
	  <AnimatePresence>
	    {toast && (
	      <motion.div
	        className={`toast-message ${toast.type}`}
	        initial={{ opacity: 0, y: -30, scale: 0.9 }}
	        animate={{ opacity: 1, y: 0, scale: 1 }}
	        exit={{ opacity: 0, y: -20, scale: 0.9 }}
	      >
	        {toast.type === "success" ? (
	          <CircleCheckBig size={20} />
	        ) : (
	          <CircleX size={20} />
	        )}

	        <span>{toast.message}</span>
	      </motion.div>
	    )}
	  </AnimatePresence>
    </main>
  );
}

export default App;
