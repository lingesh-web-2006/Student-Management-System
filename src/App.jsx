import { useEffect, useState } from "react";

function App() {
    const [students, setStudents] = useState([]);
    const [filteredStudents, setFilteredStudents] = useState([]);
    const [id, setId] = useState("");
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [searchQuery, setSearchQuery] = useState("");
    const [isEditing, setIsEditing] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [errors, setErrors] = useState({});

    // Load all students
    const loadStudents = () => {
        setIsLoading(true);
        fetch("http://localhost:8080/students")
            .then(res => {
                if (!res.ok) throw new Error("Failed to load students");
                return res.json();
            })
            .then(data => {
                setStudents(data);
                setFilteredStudents(data);
                setIsLoading(false);
            })
            .catch(err => {
                console.error(err);
                showToast("❌ Failed to load students", "error");
                setIsLoading(false);
            });
    };

    useEffect(() => {
        loadStudents();
    }, []);

    // Search filter
    useEffect(() => {
        if (searchQuery.trim() === "") {
            setFilteredStudents(students);
        } else {
            const filtered = students.filter(
                s =>
                    s.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                    s.email.toLowerCase().includes(searchQuery.toLowerCase())
            );
            setFilteredStudents(filtered);
        }
    }, [searchQuery, students]);

    // Validation
    const validateForm = () => {
        const newErrors = {};

        if (!name.trim()) {
            newErrors.name = "Name is required";
        } else if (name.trim().length < 2) {
            newErrors.name = "Name must be at least 2 characters";
        }

        if (!email.trim()) {
            newErrors.email = "Email is required";
        } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            newErrors.email = "Please enter a valid email";
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    // Show toast notification
    const showToast = (message, type = "success") => {
        // Simple alert for now - you can implement a proper toast component
        alert(message);
    };

    // Add student
    const addStudent = () => {
        if (!validateForm()) return;

        const student = { name: name.trim(), email: email.trim() };
        setIsLoading(true);

        fetch("http://localhost:8080/students", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(student),
        })
            .then(res => {
                if (!res.ok) throw new Error("Failed to add student");
                return res.json();
            })
            .then(() => {
                showToast("✅ Student added successfully!");
                resetForm();
                loadStudents();
            })
            .catch(err => {
                console.error(err);
                showToast("❌ Failed to add student", "error");
                setIsLoading(false);
            });
    };

    // Delete student with confirmation
    const deleteStudent = (id, studentName) => {
        if (!window.confirm(`Are you sure you want to delete ${studentName}?`)) {
            return;
        }

        setIsLoading(true);
        fetch(`http://localhost:8080/students/${id}`, { method: "DELETE" })
            .then(res => {
                if (!res.ok) throw new Error("Failed to delete student");
                showToast("✅ Student deleted successfully!");
                loadStudents();
            })
            .catch(err => {
                console.error(err);
                showToast("❌ Failed to delete student", "error");
                setIsLoading(false);
            });
    };

    // Edit student (populate form)
    const editStudent = (student) => {
        setId(student.id);
        setName(student.name);
        setEmail(student.email);
        setIsEditing(true);
        setErrors({});
        // Scroll to top
        window.scrollTo({ top: 0, behavior: "smooth" });
    };

    // Update student
    const updateStudent = () => {
        if (!validateForm()) return;

        const student = { name: name.trim(), email: email.trim() };
        setIsLoading(true);

        fetch(`http://localhost:8080/students/${id}`, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(student),
        })
            .then(res => {
                if (!res.ok) throw new Error("Failed to update student");
                return res.json();
            })
            .then(() => {
                showToast("✅ Student updated successfully!");
                resetForm();
                loadStudents();
            })
            .catch(err => {
                console.error(err);
                showToast("❌ Failed to update student", "error");
                setIsLoading(false);
            });
    };

    // Reset form
    const resetForm = () => {
        setId("");
        setName("");
        setEmail("");
        setIsEditing(false);
        setErrors({});
        setIsLoading(false);
    };

    // Get initials for avatar
    const getInitials = (name) => {
        return name
            .split(" ")
            .map(n => n[0])
            .join("")
            .toUpperCase()
            .slice(0, 2);
    };

    return (
        <div className="app-container">
            {/* Header */}
            <header className="app-header">
                <h1 className="app-title">🎓 Student Manager</h1>
                <p className="app-subtitle">Manage your students with style and ease</p>
            </header>

            {/* Form Section */}
            <section className="form-section">
                <h2 className="form-title">
                    {isEditing ? "✏️ Edit Student" : "➕ Add New Student"}
                </h2>

                <div className="form-grid">
                    <div className="input-group">
                        <label className="input-label">Name</label>
                        <input
                            type="text"
                            className={`input-field ${errors.name ? "error" : ""}`}
                            placeholder="Enter student name"
                            value={name}
                            onChange={e => {
                                setName(e.target.value);
                                if (errors.name) setErrors({ ...errors, name: "" });
                            }}
                        />
                        {errors.name && <span className="error-message">{errors.name}</span>}
                    </div>

                    <div className="input-group">
                        <label className="input-label">Email</label>
                        <input
                            type="email"
                            className={`input-field ${errors.email ? "error" : ""}`}
                            placeholder="Enter email address"
                            value={email}
                            onChange={e => {
                                setEmail(e.target.value);
                                if (errors.email) setErrors({ ...errors, email: "" });
                            }}
                        />
                        {errors.email && <span className="error-message">{errors.email}</span>}
                    </div>
                    
                    <div className="input-group">
                        <label className="input-label">Password</label>
                        <input
                            type="password"
                            className={`input-field ${errors.password ? "error" : ""}`}
                            placeholder="Enter password"
                            value={password}
                            onChange={e => {
                                setPassword(e.target.value);
                                if (errors.password) setErrors({ ...errors, password: "" });
                            }}
                        />
                        {errors.password && <span className="error-message">{errors.password}</span>}
                    </div>
                </div>

                <div className="button-group">
                    {isEditing ? (
                        <>
                            <button
                                className="btn-success"
                                onClick={updateStudent}
                                disabled={isLoading}
                            >
                                {isLoading ? <span className="loading-spinner"></span> : "✏️"} Update Student
                            </button>
                            <button
                                className="btn-secondary"
                                onClick={resetForm}
                                disabled={isLoading}
                            >
                                ❌ Cancel
                            </button>
                        </>
                    ) : (
                        <button
                            className="btn-primary"
                            onClick={addStudent}
                            disabled={isLoading}
                        >
                            {isLoading ? <span className="loading-spinner"></span> : "➕"} Add Student
                        </button>
                    )}
                </div>
            </section>

            {/* Search Section */}
            <section className="search-section">
                <input
                    type="text"
                    className="search-input"
                    placeholder="Search students by name or email..."
                    value={searchQuery}
                    onChange={e => setSearchQuery(e.target.value)}
                />
            </section>

            {/* Students List */}
            <section className="students-section">
                <div className="section-header">
                    <h2 className="section-title">
                        👥 All Students
                        <span className="student-count">{filteredStudents.length}</span>
                    </h2>
                </div>

                {isLoading && filteredStudents.length === 0 ? (
                    <div className="empty-state">
                        <div className="empty-icon">⏳</div>
                        <h3 className="empty-title">Loading...</h3>
                        <p className="empty-message">Please wait while we fetch the students</p>
                    </div>
                ) : filteredStudents.length === 0 ? (
                    <div className="empty-state">
                        <div className="empty-icon">📭</div>
                        <h3 className="empty-title">No Students Found</h3>
                        <p className="empty-message">
                            {searchQuery
                                ? "Try adjusting your search query"
                                : "Start by adding your first student above"}
                        </p>
                    </div>
                ) : (
                    <div className="students-grid">
                        {filteredStudents.map(s => (
                            <div key={s.id} className="student-card">
                                <div className="student-avatar">{getInitials(s.name)}</div>
                                <div className="student-info">
                                    <h3 className="student-name">{s.name}</h3>
                                    <p className="student-email">
                                        📧 {s.email}
                                    </p>
                                    <span className="student-id">ID: {s.id}</span>
                                </div>
                                <div className="student-actions">
                                    <button
                                        className="btn-success"
                                        onClick={() => editStudent(s)}
                                        disabled={isLoading}
                                    >
                                        ✏️ Edit
                                    </button>
                                    <button
                                        className="btn-danger"
                                        onClick={() => deleteStudent(s.id, s.name)}
                                        disabled={isLoading}
                                    >
                                        🗑️ Delete
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </section>
        </div>
    );
}

export default App;
