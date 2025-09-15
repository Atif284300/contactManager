import React, { useState, useEffect } from "react";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  useNavigate,
  useParams,
} from "react-router-dom";
import "./App.css";

const API_URL = "http://localhost:5000/api";

const api = {
  getContacts: async (search = "") => {
    const response = await fetch(`${API_URL}/contacts?search=${search}`);
    if (!response.ok) throw new Error("Failed to fetch contacts");
    return response.json();
  },

  getContact: async (id) => {
    const response = await fetch(`${API_URL}/contacts/${id}`);
    if (!response.ok) throw new Error("Failed to fetch contact");
    return response.json();
  },

  createContact: async (contact) => {
    const response = await fetch(`${API_URL}/contacts`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(contact),
    });
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message);
    }
    return response.json();
  },

  updateContact: async (id, contact) => {
    const response = await fetch(`${API_URL}/contacts/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(contact),
    });
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message);
    }
    return response.json();
  },

  deleteContact: async (id) => {
    const response = await fetch(`${API_URL}/contacts/${id}`, {
      method: "DELETE",
    });
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message);
    }
    return response.json();
  },
};

const Navigation = () => {
  const navigate = useNavigate();

  return (
    <nav className="navbar">
      <div className="nav-container">
        <h1 className="nav-title" onClick={() => navigate("/")}>
          Contact Manager
        </h1>
        <div className="nav-buttons">
          <button onClick={() => navigate("/")} className="nav-btn">
            View Contacts
          </button>
          <button onClick={() => navigate("/add")} className="nav-btn">
            Add Contact
          </button>
        </div>
      </div>
    </nav>
  );
};

const ContactList = () => {
  const [contacts, setContacts] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const fetchContacts = async () => {
    setLoading(true);
    try {
      const data = await api.getContacts(searchTerm);
      setContacts(data);
    } catch (error) {
      alert("Error fetching contacts: " + error.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timeoutId = setTimeout(() => {
      fetchContacts();
    }, 300);
    return () => clearTimeout(timeoutId);
  }, [searchTerm]);

  const handleDelete = async (id) => {
    if (window.confirm("Are you sure you want to delete this contact?")) {
      try {
        await api.deleteContact(id);
        fetchContacts();
        alert("Contact deleted successfully!");
      } catch (error) {
        alert("Error deleting contact: " + error.message);
      }
    }
  };

  if (loading) {
    return <div className="loading">Loading contacts...</div>;
  }

  return (
    <div className="container">
      <h2 className="page-title">Contact List</h2>

      <div className="search-container">
        <input
          type="text"
          placeholder="Search contacts..."
          className="search-input"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      <div className="contacts-grid">
        {contacts.length === 0 ? (
          <div className="no-contacts">
            <p>No contacts found.</p>
            <button
              onClick={() => navigate("/add")}
              className="btn btn-primary"
            >
              Add Your First Contact
            </button>
          </div>
        ) : (
          contacts.map((contact) => (
            <div key={contact._id} className="contact-card">
              <div className="contact-info">
                <h3 className="contact-name">
                  {contact.firstName} {contact.lastName}
                </h3>
                <p className="contact-detail">{contact.email}</p>
                <p className="contact-detail">{contact.phone}</p>
                {contact.address && (
                  <p className="contact-address">{contact.address}</p>
                )}
              </div>
              <div className="contact-actions">
                <button
                  onClick={() => navigate(`/edit/${contact._id}`)}
                  className="btn btn-edit"
                >
                  Edit
                </button>
                <button
                  onClick={() => handleDelete(contact._id)}
                  className="btn btn-delete"
                >
                  Delete
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

const ContactForm = ({ isEdit = false }) => {
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    address: "",
  });
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { id } = useParams();

  useEffect(() => {
    if (isEdit && id) {
      const fetchContact = async () => {
        try {
          const contact = await api.getContact(id);
          setFormData(contact);
        } catch (error) {
          alert("Error fetching contact: " + error.message);
          navigate("/");
        }
      };
      fetchContact();
    }
  }, [isEdit, id, navigate]);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async () => {
    if (
      !formData.firstName ||
      !formData.lastName ||
      !formData.email ||
      !formData.phone
    ) {
      alert("Please fill in all required fields");
      return;
    }

    setLoading(true);
    try {
      if (isEdit) {
        await api.updateContact(id, formData);
        alert("Contact updated successfully!");
      } else {
        await api.createContact(formData);
        alert("Contact added successfully!");
      }
      navigate("/");
    } catch (error) {
      alert("Error: " + error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container">
      <div className="form-container">
        <h2 className="page-title">
          {isEdit ? "Edit Contact" : "Add New Contact"}
        </h2>

        <div className="form-group">
          <label className="form-label">First Name *</label>
          <input
            type="text"
            name="firstName"
            value={formData.firstName}
            onChange={handleChange}
            required
            className="form-input"
          />
        </div>

        <div className="form-group">
          <label className="form-label">Last Name *</label>
          <input
            type="text"
            name="lastName"
            value={formData.lastName}
            onChange={handleChange}
            required
            className="form-input"
          />
        </div>

        <div className="form-group">
          <label className="form-label">Email *</label>
          <input
            type="email"
            name="email"
            value={formData.email}
            onChange={handleChange}
            required
            className="form-input"
          />
        </div>

        <div className="form-group">
          <label className="form-label">Phone *</label>
          <input
            type="tel"
            name="phone"
            value={formData.phone}
            onChange={handleChange}
            required
            className="form-input"
          />
        </div>

        <div className="form-group">
          <label className="form-label">Address</label>
          <textarea
            name="address"
            value={formData.address}
            onChange={handleChange}
            rows={3}
            className="form-input"
          />
        </div>

        <div className="form-actions">
          <button
            onClick={handleSubmit}
            disabled={loading}
            className="btn btn-primary"
          >
            {loading ? "Saving..." : isEdit ? "Update Contact" : "Add Contact"}
          </button>
          <button onClick={() => navigate("/")} className="btn btn-secondary">
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
};

function App() {
  return (
    <Router>
      <div className="App">
        <Navigation />
        <main>
          <Routes>
            <Route path="/" element={<ContactList />} />
            <Route path="/add" element={<ContactForm />} />
            <Route path="/edit/:id" element={<ContactForm isEdit={true} />} />
          </Routes>
        </main>
      </div>
    </Router>
  );
}

export default App;
