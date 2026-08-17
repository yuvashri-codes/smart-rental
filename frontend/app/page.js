'use client';

import { useState, useEffect } from 'react';

const API_BASE = 'http://localhost:8000/api';

export default function Home() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [userRole, setUserRole] = useState('user'); // admin or user
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState('');

  const [activeTab, setActiveTab] = useState('dashboard'); // dashboard, customers, assets, rentals, history, usage

  // State arrays
  const [stats, setStats] = useState({
    total_assets: 0,
    available_assets: 0,
    checked_out_assets: 0,
    overdue_assets: 0,
    overdue_rentals: []
  });
  const [assets, setAssets] = useState([]);
  const [rentals, setRentals] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [usageLogs, setUsageLogs] = useState([]);
  const [forecasts, setForecasts] = useState([]);
  const [anomalies, setAnomalies] = useState([]);
  const [maintenances, setMaintenances] = useState([]);

  // Maintenance Form State
  const [maintenanceForm, setMaintenanceForm] = useState({
    equipment_id: '',
    maintenance_date: '',
    maintenance_type: '',
    description: '',
    maintenance_cost: '',
    status: 'Pending'
  });
  const [editingMaintenanceId, setEditingMaintenanceId] = useState(null);
  const [showMaintenanceForm, setShowMaintenanceForm] = useState(false);


  // Form states
  // Asset Form
  const [assetForm, setAssetForm] = useState({
    equipment_id: '',
    equipment_name: '',
    type: '',
    site_id: '',
    status: 'Available'
  });
  const [editingAssetId, setEditingAssetId] = useState(null); // null if adding new
  const [showAssetForm, setShowAssetForm] = useState(false);

  // Customer Form
  const [customerForm, setCustomerForm] = useState({
    name: '',
    phone: '',
    email: '',
    company_name: ''
  });
  const [editingCustomerId, setEditingCustomerId] = useState(null); // null if adding new
  const [showCustomerForm, setShowCustomerForm] = useState(false);

  // Rental Check-out Form
  const [rentalForm, setRentalForm] = useState({
    equipment_id: '',
    operator_name: '',
    check_out_date: '',
    customer_id: ''
  });

  // Usage Log Form
  const [usageForm, setUsageForm] = useState({
    equipment_id: '',
    site_id: '',
    engine_hours_per_day: '',
    idle_hours_per_day: '',
    rental_days: '',
    last_operator_id: ''
  });

  // Unified API fetcher wrapping standard credentials
  const apiFetch = async (url, options = {}) => {
    const config = {
      ...options,
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
        ...options.headers
      }
    };
    return fetch(url, config);
  };

  // Check login state on mount
  useEffect(() => {
    const loggedInFlag = typeof window !== 'undefined' ? localStorage.getItem('isLoggedIn') : null;
    const role = typeof window !== 'undefined' ? localStorage.getItem('userRole') : null;
    if (loggedInFlag === 'true') {
      setIsLoggedIn(true);
      setUserRole(role || 'user');
    }
  }, []);

  // Fetch data depending on activeTab or login state
  useEffect(() => {
    if (isLoggedIn) {
      fetchDashboardData();
      fetchAssetsData();
      fetchRentalsData();
      fetchCustomersData();
      fetchMaintenancesData();
      if (userRole === 'admin') {
        fetchUsageData();
        fetchForecastData();
        fetchAnomaliesData();
      }
    }
  }, [isLoggedIn, activeTab, userRole]);

  // Fetchers
  const fetchDashboardData = async () => {
    try {
      const res = await apiFetch(`${API_BASE}/dashboard/`);
      if (res.status === 401) {
        handleLogout();
        return;
      }
      const data = await res.json();
      setStats(data);
    } catch (e) {
      console.error("Error fetching stats", e);
    }
  };

  const fetchAssetsData = async () => {
    try {
      const res = await apiFetch(`${API_BASE}/assets/`);
      if (res.status === 401) {
        handleLogout();
        return;
      }
      const data = await res.json();
      setAssets(data);
    } catch (e) {
      console.error("Error fetching assets", e);
    }
  };

  const fetchRentalsData = async () => {
    try {
      const res = await apiFetch(`${API_BASE}/rentals/`);
      if (res.status === 401) {
        handleLogout();
        return;
      }
      const data = await res.json();
      setRentals(data);
    } catch (e) {
      console.error("Error fetching rentals", e);
    }
  };

  const fetchCustomersData = async () => {
    try {
      const res = await apiFetch(`${API_BASE}/customers/`);
      if (res.status === 401) {
        handleLogout();
        return;
      }
      const data = await res.json();
      setCustomers(data);
    } catch (e) {
      console.error("Error fetching customers", e);
    }
  };

  const fetchUsageData = async () => {
    try {
      const res = await apiFetch(`${API_BASE}/usage/`);
      if (res.status === 401) {
        handleLogout();
        return;
      }
      const data = await res.json();
      setUsageLogs(data);
    } catch (e) {
      console.error("Error fetching usage logs", e);
    }
  };

  const fetchForecastData = async () => {
    try {
      const res = await apiFetch(`${API_BASE}/forecast/`);
      if (res.status === 401) {
        handleLogout();
        return;
      }
      const data = await res.json();
      setForecasts(data);
    } catch (e) {
      console.error("Error fetching forecast", e);
    }
  };

  const fetchAnomaliesData = async () => {
    try {
      const res = await apiFetch(`${API_BASE}/anomalies/`);
      if (res.status === 401) {
        handleLogout();
        return;
      }
      const data = await res.json();
      setAnomalies(data);
    } catch (e) {
      console.error("Error fetching anomalies", e);
    }
  };

  const fetchMaintenancesData = async () => {
    try {
      const res = await apiFetch(`${API_BASE}/maintenances/`);
      if (res.status === 401) {
        handleLogout();
        return;
      }
      const data = await res.json();
      setMaintenances(data);
    } catch (e) {
      console.error("Error fetching maintenances", e);
    }
  };

  // Auth handler
  const handleLogin = async (e) => {
    e.preventDefault();
    setLoginError('');
    try {
      const res = await apiFetch(`${API_BASE}/login/`, {
        method: 'POST',
        body: JSON.stringify({ username, password })
      });
      const data = await res.json();
      if (res.ok && data.status === 'success') {
        localStorage.setItem('isLoggedIn', 'true');
        localStorage.setItem('userRole', data.role);
        setUserRole(data.role);
        setIsLoggedIn(true);
        setActiveTab('dashboard');
      } else {
        setLoginError(data.message || 'Login failed');
      }
    } catch (err) {
      setLoginError('Could not connect to Django backend. Make sure the backend server is running!');
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('isLoggedIn');
    localStorage.removeItem('userRole');
    setUserRole('user');
    setIsLoggedIn(false);
  };

  // Asset handlers
  const handleAssetSubmit = async (e) => {
    e.preventDefault();
    const method = editingAssetId ? 'PUT' : 'POST';
    const url = editingAssetId 
      ? `${API_BASE}/assets/${editingAssetId}/` 
      : `${API_BASE}/assets/`;

    try {
      const res = await apiFetch(url, {
        method,
        body: JSON.stringify(assetForm)
      });
      const data = await res.json();
      if (res.ok && data.status === 'success') {
        setAssetForm({ equipment_id: '', equipment_name: '', type: '', site_id: '', status: 'Available' });
        setEditingAssetId(null);
        setShowAssetForm(false);
        fetchAssetsData();
        fetchDashboardData();
      } else {
        alert(data.message || 'Error saving asset');
      }
    } catch (err) {
      alert('Network error');
    }
  };

  const startEditAsset = (asset) => {
    setEditingAssetId(asset.equipment_id);
    setAssetForm({
      equipment_id: asset.equipment_id,
      equipment_name: asset.equipment_name,
      type: asset.type,
      site_id: asset.site_id,
      status: asset.status
    });
    setShowAssetForm(true);
  };

  const deleteAsset = async (equipment_id) => {
    if (!confirm(`Are you sure you want to delete asset ${equipment_id}?`)) return;
    try {
      const res = await apiFetch(`${API_BASE}/assets/${equipment_id}/`, {
        method: 'DELETE'
      });
      const data = await res.json();
      if (res.ok && data.status === 'success') {
        fetchAssetsData();
        fetchDashboardData();
      } else {
        alert(data.message || 'Error deleting asset');
      }
    } catch (err) {
      alert('Network error');
    }
  };

  // Customer Handlers
  const handleCustomerSubmit = async (e) => {
    e.preventDefault();
    const method = editingCustomerId ? 'PUT' : 'POST';
    const url = editingCustomerId 
      ? `${API_BASE}/customers/${editingCustomerId}/` 
      : `${API_BASE}/customers/`;

    try {
      const res = await apiFetch(url, {
        method,
        body: JSON.stringify(customerForm)
      });
      const data = await res.json();
      if (res.ok && data.status === 'success') {
        setCustomerForm({ name: '', phone: '', email: '', company_name: '' });
        setEditingCustomerId(null);
        setShowCustomerForm(false);
        fetchCustomersData();
      } else {
        alert(data.message || 'Error saving customer');
      }
    } catch (err) {
      alert('Network error');
    }
  };

  const startEditCustomer = (customer) => {
    setEditingCustomerId(customer.id);
    setCustomerForm({
      name: customer.name,
      phone: customer.phone,
      email: customer.email,
      company_name: customer.company_name
    });
    setShowCustomerForm(true);
  };

  const deleteCustomer = async (id) => {
    if (!confirm(`Are you sure you want to delete this customer?`)) return;
    try {
      const res = await apiFetch(`${API_BASE}/customers/${id}/`, {
        method: 'DELETE'
      });
      const data = await res.json();
      if (res.ok && data.status === 'success') {
        fetchCustomersData();
      } else {
        alert(data.message || 'Error deleting customer');
      }
    } catch (err) {
      alert('Network error');
    }
  };

  // Rental handlers
  const handleCheckOut = async (e) => {
    e.preventDefault();
    try {
      const res = await apiFetch(`${API_BASE}/rentals/`, {
        method: 'POST',
        body: JSON.stringify(rentalForm)
      });
      const data = await res.json();
      if (res.ok && data.status === 'success') {
        setRentalForm({ equipment_id: '', operator_name: '', check_out_date: '', customer_id: '' });
        fetchRentalsData();
        fetchAssetsData();
        fetchDashboardData();
        alert('Equipment checked out successfully!');
      } else {
        alert(data.message || 'Error checking out equipment');
      }
    } catch (err) {
      alert('Network error');
    }
  };

  const handleCheckIn = async (rental_id) => {
    try {
      const res = await apiFetch(`${API_BASE}/rentals/`, {
        method: 'PUT',
        body: JSON.stringify({ rental_id })
      });
      const data = await res.json();
      if (res.ok && data.status === 'success') {
        fetchRentalsData();
        fetchAssetsData();
        fetchDashboardData();
        alert('Equipment returned (checked in) successfully!');
      } else {
        alert(data.message || 'Error checking in');
      }
    } catch (err) {
      alert('Network error');
    }
  };

  // Usage Log handlers
  const handleUsageSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await apiFetch(`${API_BASE}/usage/`, {
        method: 'POST',
        body: JSON.stringify(usageForm)
      });
      const data = await res.json();
      if (res.ok && data.status === 'success') {
        setUsageForm({ equipment_id: '', site_id: '', engine_hours_per_day: '', idle_hours_per_day: '', rental_days: '', last_operator_id: '' });
        fetchUsageData();
        fetchAnomaliesData();
        fetchForecastData();
        alert('Usage log recorded successfully!');
      } else {
        alert(data.message || 'Error logging usage');
      }
    } catch (err) {
      alert('Network error');
    }
  };
  // Maintenance handlers
  const handleMaintenanceSubmit = async (e) => {
    e.preventDefault();
    const method = editingMaintenanceId ? 'PUT' : 'POST';
    const url = editingMaintenanceId 
      ? `${API_BASE}/maintenances/${editingMaintenanceId}/` 
      : `${API_BASE}/maintenances/`;

    try {
      const res = await apiFetch(url, {
        method,
        body: JSON.stringify(maintenanceForm)
      });
      const data = await res.json();
      if (res.ok && data.status === 'success') {
        setMaintenanceForm({
          equipment_id: '',
          maintenance_date: '',
          maintenance_type: '',
          description: '',
          maintenance_cost: '',
          status: 'Pending'
        });
        setEditingMaintenanceId(null);
        setShowMaintenanceForm(false);
        fetchMaintenancesData();
      } else {
        alert(data.message || 'Error saving maintenance record');
      }
    } catch (err) {
      alert('Network error');
    }
  };

  const startEditMaintenance = (record) => {
    setEditingMaintenanceId(record.id);
    setMaintenanceForm({
      equipment_id: record.equipment_id,
      maintenance_date: record.maintenance_date,
      maintenance_type: record.maintenance_type,
      description: record.description || '',
      maintenance_cost: record.maintenance_cost.toString(),
      status: record.status
    });
    setShowMaintenanceForm(true);
  };

  const deleteMaintenance = async (id) => {
    if (!confirm(`Are you sure you want to delete maintenance record #${id}?`)) return;
    try {
      const res = await apiFetch(`${API_BASE}/maintenances/${id}/`, {
        method: 'DELETE'
      });
      const data = await res.json();
      if (res.ok && data.status === 'success') {
        fetchMaintenancesData();
      } else {
        alert(data.message || 'Error deleting maintenance record');
      }
    } catch (err) {
      alert('Network error');
    }
  };

  if (!isLoggedIn) {
    return (
      <div className="login-wrapper">
        <div className="login-card">
          <div className="login-logo">
            <div className="login-logo-icon">SR</div>
            <h1 className="login-title">Smart Rental Tracking System</h1>
            <p className="login-subtitle">Construction Equipment Rental Management</p>
          </div>
          {loginError && <div className="login-error">{loginError}</div>}
          <form onSubmit={handleLogin}>
            <div className="form-group" style={{ marginBottom: '1.25rem' }}>
              <label>Username</label>
              <input 
                type="text" 
                className="form-control" 
                value={username} 
                onChange={(e) => setUsername(e.target.value)} 
                required 
                placeholder="admin or user"
              />
            </div>
            <div className="form-group" style={{ marginBottom: '2rem' }}>
              <label>Password</label>
              <input 
                type="password" 
                className="form-control" 
                value={password} 
                onChange={(e) => setPassword(e.target.value)} 
                required 
                placeholder="admin123 or user123"
              />
            </div>
            <button type="submit" className="btn" style={{ width: '100%', justifyContent: 'center' }}>
              Sign In to System
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="app-container">
      {/* Sidebar Navigation */}
      <aside className="sidebar">
        <div className="logo-section">
          <div className="logo-icon">SR</div>
          <span className="logo-text">Smart Rental</span>
        </div>
        <nav className="nav-links">
          <button 
            className={`nav-btn ${activeTab === 'dashboard' ? 'active' : ''}`} 
            onClick={() => setActiveTab('dashboard')}
          >
            📊 Dashboard
          </button>
          {userRole === 'admin' && (
            <button 
              className={`nav-btn ${activeTab === 'customers' ? 'active' : ''}`} 
              onClick={() => setActiveTab('customers')}
            >
              👥 Customers
            </button>
          )}
          {userRole === 'admin' && (
            <button 
              className={`nav-btn ${activeTab === 'assets' ? 'active' : ''}`} 
              onClick={() => setActiveTab('assets')}
            >
              🚜 Asset Management
            </button>
          )}
          <button 
            className={`nav-btn ${activeTab === 'rentals' ? 'active' : ''}`} 
            onClick={() => setActiveTab('rentals')}
          >
            🔑 Check-In/Check-Out
          </button>
          <button 
            className={`nav-btn ${activeTab === 'history' ? 'active' : ''}`} 
            onClick={() => setActiveTab('history')}
          >
            📜 Rental History
          </button>
          <button 
            className={`nav-btn ${activeTab === 'maintenance' ? 'active' : ''}`} 
            onClick={() => setActiveTab('maintenance')}
          >
            🔧 Maintenance Management
          </button>
          {userRole === 'admin' && (
            <button 
              className={`nav-btn ${activeTab === 'usage' ? 'active' : ''}`} 
              onClick={() => setActiveTab('usage')}
            >
              📉 Usage & Analytics
            </button>
          )}
        </nav>
        <div className="logout-section">
          <div style={{ padding: '0 1rem 1rem 1rem', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
            Logged in as: <strong style={{ color: 'var(--primary-color)' }}>{userRole.toUpperCase()}</strong>
          </div>
          <button className="nav-btn" onClick={handleLogout} style={{ width: '100%' }}>
            🚪 Logout
          </button>
        </div>
      </aside>

      {/* Main Panel */}
      <main className="main-content">
        <div className="app-banner">
          <img src="/construction_banner.png" alt="Construction Equipment Banner" />
        </div>
        
        {/* TAB 1: DASHBOARD */}
        {activeTab === 'dashboard' && (
          <div>
            <header className="page-header">
              <div className="page-title">
                <h1>Rental System Dashboard</h1>
                <p>Real-time overview of college equipment and assets</p>
              </div>
            </header>

            <div className="stats-grid">
              <div className="stat-card total">
                <div className="stat-title">Total Assets</div>
                <div className="stat-value">{stats.total_assets}</div>
              </div>
              <div className="stat-card available">
                <div className="stat-title">Available Assets</div>
                <div className="stat-value">{stats.available_assets}</div>
              </div>
              <div className="stat-card checked-out">
                <div className="stat-title">Checked Out</div>
                <div className="stat-value">{stats.checked_out_assets}</div>
              </div>
              <div className="stat-card overdue">
                <div className="stat-title">Overdue Assets</div>
                <div className="stat-value">{stats.overdue_assets}</div>
              </div>
            </div>

            <section className="dashboard-section">
              <h2>⚠️ Overdue Alerts</h2>
              {stats.overdue_rentals && stats.overdue_rentals.length > 0 ? (
                <div className="alerts-list">
                  {stats.overdue_rentals.map((r) => (
                    <div className="alert-item" key={r.id}>
                      <div className="alert-info">
                        <h4>{r.equipment_name} ({r.equipment_id}) is OVERDUE</h4>
                        <p>Checked out by Operator: <strong>{r.operator_name}</strong> • Return deadline was: <span style={{color: '#f43f5e', fontWeight: 'bold'}}>{r.check_out_date}</span></p>
                      </div>
                      <span className="badge danger">Overdue</span>
                    </div>
                  ))}
                </div>
              ) : (
                <p style={{color: 'var(--text-muted)'}}>No overdue assets at this moment. Everything is running smoothly!</p>
              )}
            </section>

            {/* Read-Only Asset View for standard Users */}
            {userRole === 'user' && (
              <section className="dashboard-section" style={{ marginTop: '2.5rem' }}>
                <h2>🚜 Equipment Status Catalog</h2>
                <div className="table-container">
                  <table className="custom-table">
                    <thead>
                      <tr>
                        <th>Equipment ID</th>
                        <th>Equipment Name</th>
                        <th>Type</th>
                        <th>Site ID</th>
                        <th>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {assets.map((asset) => (
                        <tr key={asset.equipment_id}>
                          <td><strong>{asset.equipment_id}</strong></td>
                          <td>{asset.equipment_name}</td>
                          <td>{asset.type}</td>
                          <td>{asset.site_id}</td>
                          <td>
                            <span className={`badge ${
                              asset.status === 'Available' ? 'success' : 
                              asset.status === 'Checked Out' ? 'warning' : 'danger'
                            }`}>
                              {asset.status}
                            </span>
                          </td>
                        </tr>
                      ))}
                      {assets.length === 0 && (
                        <tr>
                          <td colSpan="5" style={{textAlign: 'center', color: 'var(--text-muted)', padding: '2rem'}}>No assets registered in the system.</td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </section>
            )}
          </div>
        )}

        {/* TAB 2: CUSTOMERS (Admin Only) */}
        {activeTab === 'customers' && userRole === 'admin' && (
          <div>
            <header className="page-header">
              <div className="page-title">
                <h1>Customer Management</h1>
                <p>Manage database profiles for equipment renting customers</p>
              </div>
              <button className="btn" onClick={() => { setShowCustomerForm(!showCustomerForm); setEditingCustomerId(null); setCustomerForm({ name: '', phone: '', email: '', company_name: '' }); }}>
                {showCustomerForm ? 'Hide Form' : '➕ Register New Customer'}
              </button>
            </header>

            {showCustomerForm && (
              <div className="form-container">
                <h3 className="form-title">{editingCustomerId ? '✏️ Edit Customer Profile' : '👥 Register Customer'}</h3>
                <form onSubmit={handleCustomerSubmit}>
                  <div className="form-grid">
                    <div className="form-group">
                      <label>Customer Name</label>
                      <input 
                        type="text" 
                        className="form-control" 
                        placeholder="e.g. Alice Smith" 
                        value={customerForm.name}
                        onChange={(e) => setCustomerForm({...customerForm, name: e.target.value})}
                        required 
                      />
                    </div>
                    <div className="form-group">
                      <label>Phone Number</label>
                      <input 
                        type="text" 
                        className="form-control" 
                        placeholder="e.g. +1 555-0199" 
                        value={customerForm.phone}
                        onChange={(e) => setCustomerForm({...customerForm, phone: e.target.value})}
                        required 
                      />
                    </div>
                    <div className="form-group">
                      <label>Email Address</label>
                      <input 
                        type="email" 
                        className="form-control" 
                        placeholder="e.g. alice@company.com" 
                        value={customerForm.email}
                        onChange={(e) => setCustomerForm({...customerForm, email: e.target.value})}
                        required 
                      />
                    </div>
                    <div className="form-group">
                      <label>Company Name</label>
                      <input 
                        type="text" 
                        className="form-control" 
                        placeholder="e.g. Prime Constructors Ltd" 
                        value={customerForm.company_name}
                        onChange={(e) => setCustomerForm({...customerForm, company_name: e.target.value})}
                        required 
                      />
                    </div>
                  </div>
                  <button type="submit" className="btn">Save Customer</button>
                  <button type="button" className="btn btn-secondary" style={{marginLeft: '10px'}} onClick={() => setShowCustomerForm(false)}>Cancel</button>
                </form>
              </div>
            )}

            <div className="dashboard-section">
              <h2>Registered Customers ({customers.length})</h2>
              <div className="table-container">
                <table className="custom-table">
                  <thead>
                    <tr>
                      <th>Customer ID</th>
                      <th>Customer Name</th>
                      <th>Phone Number</th>
                      <th>Email</th>
                      <th>Company Name</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {customers.map((c) => (
                      <tr key={c.id}>
                        <td><strong>#C-{c.id}</strong></td>
                        <td>{c.name}</td>
                        <td>{c.phone}</td>
                        <td>{c.email}</td>
                        <td>{c.company_name}</td>
                        <td>
                          <button className="btn btn-secondary btn-sm" style={{marginRight: '8px'}} onClick={() => startEditCustomer(c)}>Edit</button>
                          <button className="btn btn-danger btn-sm" onClick={() => deleteCustomer(c.id)}>Delete</button>
                        </td>
                      </tr>
                    ))}
                    {customers.length === 0 && (
                      <tr>
                        <td colSpan="6" style={{textAlign: 'center', color: 'var(--text-muted)', padding: '2rem'}}>No customers registered. Register a customer to associate with rentals.</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: ASSETS (Admin Only) */}
        {activeTab === 'assets' && userRole === 'admin' && (
          <div>
            <header className="page-header">
              <div className="page-title">
                <h1>Asset Management</h1>
                <p>Register, edit, view and remove equipment from the system</p>
              </div>
              <button className="btn" onClick={() => { setShowAssetForm(!showAssetForm); setEditingAssetId(null); setAssetForm({ equipment_id: '', equipment_name: '', type: '', site_id: '', status: 'Available' }); }}>
                {showAssetForm ? 'Hide Form' : '➕ Add New Asset'}
              </button>
            </header>

            {showAssetForm && (
              <div className="form-container">
                <h3 className="form-title">{editingAssetId ? '✏️ Edit Asset' : '🆕 Add Asset'}</h3>
                <form onSubmit={handleAssetSubmit}>
                  <div className="form-grid">
                    <div className="form-group">
                      <label>Equipment ID (Unique)</label>
                      <input 
                        type="text" 
                        className="form-control" 
                        placeholder="e.g. EQ-001" 
                        value={assetForm.equipment_id}
                        onChange={(e) => setAssetForm({...assetForm, equipment_id: e.target.value})}
                        disabled={editingAssetId !== null}
                        required 
                      />
                    </div>
                    <div className="form-group">
                      <label>Equipment Name</label>
                      <input 
                        type="text" 
                        className="form-control" 
                        placeholder="e.g. Excavator Model X" 
                        value={assetForm.equipment_name}
                        onChange={(e) => setAssetForm({...assetForm, equipment_name: e.target.value})}
                        required 
                      />
                    </div>
                    <div className="form-group">
                      <label>Type</label>
                      <input 
                        type="text" 
                        className="form-control" 
                        placeholder="e.g. Heavy Excavator" 
                        value={assetForm.type}
                        onChange={(e) => setAssetForm({...assetForm, type: e.target.value})}
                        required 
                      />
                    </div>
                    <div className="form-group">
                      <label>Site ID</label>
                      <input 
                        type="text" 
                        className="form-control" 
                        placeholder="e.g. SITE-04" 
                        value={assetForm.site_id}
                        onChange={(e) => setAssetForm({...assetForm, site_id: e.target.value})}
                        required 
                      />
                    </div>
                    <div className="form-group">
                      <label>Status</label>
                      <select 
                        className="form-control"
                        value={assetForm.status}
                        onChange={(e) => setAssetForm({...assetForm, status: e.target.value})}
                      >
                        <option value="Available">Available</option>
                        <option value="Checked Out">Checked Out</option>
                        <option value="Damaged">Damaged</option>
                      </select>
                    </div>
                  </div>
                  <button type="submit" className="btn">Save Asset</button>
                  <button type="button" className="btn btn-secondary" style={{marginLeft: '10px'}} onClick={() => setShowAssetForm(false)}>Cancel</button>
                </form>
              </div>
            )}

            <div className="dashboard-section">
              <h2>Registered Assets ({assets.length})</h2>
              <div className="table-container">
                <table className="custom-table">
                  <thead>
                    <tr>
                      <th>Equipment ID</th>
                      <th>Equipment Name</th>
                      <th>Type</th>
                      <th>Site ID</th>
                      <th>Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {assets.map((asset) => (
                      <tr key={asset.equipment_id}>
                        <td><strong>{asset.equipment_id}</strong></td>
                        <td>{asset.equipment_name}</td>
                        <td>{asset.type}</td>
                        <td>{asset.site_id}</td>
                        <td>
                          <span className={`badge ${
                            asset.status === 'Available' ? 'success' : 
                            asset.status === 'Checked Out' ? 'warning' : 'danger'
                          }`}>
                            {asset.status}
                          </span>
                        </td>
                        <td>
                          <button className="btn btn-secondary btn-sm" style={{marginRight: '8px'}} onClick={() => startEditAsset(asset)}>Edit</button>
                          <button className="btn btn-danger btn-sm" onClick={() => deleteAsset(asset.equipment_id)}>Delete</button>
                        </td>
                      </tr>
                    ))}
                    {assets.length === 0 && (
                      <tr>
                        <td colSpan="6" style={{textAlign: 'center', color: 'var(--text-muted)', padding: '2rem'}}>No assets registered yet. Add some assets to begin tracking.</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* TAB 4: RENTALS */}
        {activeTab === 'rentals' && (
          <div>
            <header className="page-header">
              <div className="page-title">
                <h1>Check-In / Check-Out Management</h1>
                <p>Process equipment rental check-outs and return transactions</p>
              </div>
            </header>

            {userRole === 'admin' && (
              <div className="form-container">
                <h3 className="form-title">🔑 Check-Out Equipment</h3>
                <form onSubmit={handleCheckOut}>
                  <div className="form-grid">
                    <div className="form-group">
                      <label>Select Available Asset</label>
                      <select 
                        className="form-control"
                        value={rentalForm.equipment_id}
                        onChange={(e) => setRentalForm({...rentalForm, equipment_id: e.target.value})}
                        required
                      >
                        <option value="">-- Choose Asset --</option>
                        {assets.filter(a => a.status === 'Available').map(asset => (
                          <option key={asset.equipment_id} value={asset.equipment_id}>
                            {asset.equipment_id} - {asset.equipment_name}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="form-group">
                      <label>Select Customer Profile</label>
                      <select 
                        className="form-control"
                        value={rentalForm.customer_id}
                        onChange={(e) => setRentalForm({...rentalForm, customer_id: e.target.value})}
                        required
                      >
                        <option value="">-- Choose Customer --</option>
                        {customers.map(c => (
                          <option key={c.id} value={c.id}>
                            {c.name} ({c.company_name})
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="form-group">
                      <label>Operator Name</label>
                      <input 
                        type="text" 
                        className="form-control" 
                        placeholder="e.g. John Doe"
                        value={rentalForm.operator_name}
                        onChange={(e) => setRentalForm({...rentalForm, operator_name: e.target.value})}
                        required 
                      />
                    </div>
                    <div className="form-group">
                      <label>Return Due Date</label>
                      <input 
                        type="date" 
                        className="form-control"
                        value={rentalForm.check_out_date}
                        onChange={(e) => setRentalForm({...rentalForm, check_out_date: e.target.value})}
                        required 
                      />
                    </div>
                  </div>
                  <button type="submit" className="btn">Check-Out Asset</button>
                </form>
              </div>
            )}

            <div className="dashboard-section">
              <h2>Active Rental Log</h2>
              <div className="table-container">
                <table className="custom-table">
                  <thead>
                    <tr>
                      <th>ID</th>
                      <th>Equipment</th>
                      <th>Customer</th>
                      <th>Operator</th>
                      <th>Checkout (Due Date)</th>
                      <th>Checkin Date</th>
                      <th>Status</th>
                      {userRole === 'admin' && <th>Actions</th>}
                    </tr>
                  </thead>
                  <tbody>
                    {rentals.map((r) => (
                      <tr key={r.id}>
                        <td>#{r.id}</td>
                        <td><strong>{r.equipment_name}</strong> ({r.equipment_id})</td>
                        <td>{r.customer_name}</td>
                        <td>{r.operator_name}</td>
                        <td>{r.check_out_date}</td>
                        <td>{r.check_in_date || <span style={{color: 'var(--text-muted)'}}>Not Returned</span>}</td>
                        <td>
                          {r.check_in_date ? (
                            <span className="badge success">Returned</span>
                          ) : r.is_overdue ? (
                            <span className="badge danger">Overdue</span>
                          ) : (
                            <span className="badge warning">Active</span>
                          )}
                        </td>
                        {userRole === 'admin' && (
                          <td>
                            {!r.check_in_date && (
                              <button className="btn btn-sm" onClick={() => handleCheckIn(r.id)}>Check In (Return)</button>
                            )}
                          </td>
                        )}
                      </tr>
                    ))}
                    {rentals.length === 0 && (
                      <tr>
                        <td colSpan={userRole === 'admin' ? "8" : "7"} style={{textAlign: 'center', color: 'var(--text-muted)', padding: '2rem'}}>No rental history found.</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* TAB 5: RENTAL HISTORY */}
        {activeTab === 'history' && (
          <div>
            <header className="page-header">
              <div className="page-title">
                <h1>Complete Rental History</h1>
                <p>View complete ledger of check-in and check-out logs</p>
              </div>
            </header>

            <div className="dashboard-section">
              <h2>Historical Rental Log</h2>
              <div className="table-container">
                <table className="custom-table">
                  <thead>
                    <tr>
                      <th>Rental ID</th>
                      <th>Equipment ID</th>
                      <th>Equipment Name</th>
                      <th>Customer Name</th>
                      <th>Check-Out Date</th>
                      <th>Check-In Date</th>
                      <th>Rental Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {rentals.map((r) => (
                      <tr key={r.id}>
                        <td><strong>#R-{r.id}</strong></td>
                        <td>{r.equipment_id}</td>
                        <td>{r.equipment_name}</td>
                        <td>{r.customer_name}</td>
                        <td>{r.check_out_date}</td>
                        <td>{r.check_in_date || <span style={{color: 'var(--text-dark)'}}>Active</span>}</td>
                        <td>
                          {r.check_in_date ? (
                            <span className="badge success">Returned</span>
                          ) : r.is_overdue ? (
                            <span className="badge danger">Overdue</span>
                          ) : (
                            <span className="badge warning">Active</span>
                          )}
                        </td>
                      </tr>
                    ))}
                    {rentals.length === 0 && (
                      <tr>
                        <td colSpan="7" style={{textAlign: 'center', color: 'var(--text-muted)', padding: '2rem'}}>No rental records found.</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* TAB 6: USAGE (Admin Only) */}
        {activeTab === 'usage' && userRole === 'admin' && (
          <div>
            <header className="page-header">
              <div className="page-title">
                <h1>Usage History, Anomaly Detection & Forecasting</h1>
                <p>Register daily logs, view automated demand forecasts, and detect engine hour anomalies</p>
              </div>
            </header>

            <div className="form-container">
              <h3 className="form-title">📝 Log Daily Equipment Usage</h3>
              <form onSubmit={handleUsageSubmit}>
                <div className="form-grid">
                  <div className="form-group">
                    <label>Select Equipment</label>
                    <select 
                      className="form-control"
                      value={usageForm.equipment_id}
                      onChange={(e) => setUsageForm({...usageForm, equipment_id: e.target.value})}
                      required
                    >
                      <option value="">-- Choose Asset --</option>
                      {assets.map(asset => (
                        <option key={asset.equipment_id} value={asset.equipment_id}>
                          {asset.equipment_id} - {asset.equipment_name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="form-group">
                    <label>Site ID</label>
                    <input 
                      type="text" 
                      className="form-control" 
                      placeholder="e.g. SITE-10" 
                      value={usageForm.site_id}
                      onChange={(e) => setUsageForm({...usageForm, site_id: e.target.value})}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label>Engine Hours per Day</label>
                    <input 
                      type="number" 
                      step="0.1"
                      className="form-control" 
                      placeholder="e.g. 10.5" 
                      value={usageForm.engine_hours_per_day}
                      onChange={(e) => setUsageForm({...usageForm, engine_hours_per_day: e.target.value})}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label>Idle Hours per Day</label>
                    <input 
                      type="number" 
                      step="0.1"
                      className="form-control" 
                      placeholder="e.g. 4.2" 
                      value={usageForm.idle_hours_per_day}
                      onChange={(e) => setUsageForm({...usageForm, idle_hours_per_day: e.target.value})}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label>Rental Days</label>
                    <input 
                      type="number" 
                      className="form-control" 
                      placeholder="e.g. 12" 
                      value={usageForm.rental_days}
                      onChange={(e) => setUsageForm({...usageForm, rental_days: e.target.value})}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label>Last Operator ID</label>
                    <input 
                      type="text" 
                      className="form-control" 
                      placeholder="e.g. OP-1004" 
                      value={usageForm.last_operator_id}
                      onChange={(e) => setUsageForm({...usageForm, last_operator_id: e.target.value})}
                    />
                  </div>
                </div>
                <button type="submit" className="btn">Record Usage Log</button>
              </form>
            </div>

            <div className="analytics-grid">
              
              {/* Demand Forecasting Panel */}
              <div className="dashboard-section">
                <h2>📈 Simple Demand Forecasting</h2>
                <div className="info-banner">
                  Rule-based forecast calculated by counting total historical rentals per asset type.
                </div>
                <div className="table-container">
                  <table className="custom-table">
                    <thead>
                      <tr>
                        <th>Equipment Type</th>
                        <th>Total Rentals</th>
                        <th>Forecasted Demand</th>
                      </tr>
                    </thead>
                    <tbody>
                      {forecasts.map((f, i) => (
                        <tr key={i}>
                          <td><strong>{f.type}</strong></td>
                          <td>{f.rental_count} rentals</td>
                          <td>
                            <span className={`badge ${
                              f.demand === 'High Demand' ? 'danger' : 
                              f.demand === 'Medium Demand' ? 'warning' : 'success'
                            }`}>
                              {f.demand}
                            </span>
                          </td>
                        </tr>
                      ))}
                      {forecasts.length === 0 && (
                        <tr>
                          <td colSpan="3" style={{textAlign: 'center', color: 'var(--text-muted)'}}>No types found. Add assets and create rentals to see forecasts.</td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Anomaly Detection Alerts Panel */}
              <div className="dashboard-section">
                <h2>🚨 Simple Anomaly Detection</h2>
                <div className="info-banner">
                  Triggers flags if Idle Hours &gt; 8, Rental Days &gt; 20, or if the asset has a "Damaged" status.
                </div>
                <div className="table-container">
                  <table className="custom-table">
                    <thead>
                      <tr>
                        <th>Equipment</th>
                        <th>Site</th>
                        <th>Anomaly Flag</th>
                      </tr>
                    </thead>
                    <tbody>
                      {anomalies.map((a) => (
                        <tr key={a.id}>
                          <td><strong>{a.equipment_name}</strong> ({a.equipment_id})</td>
                          <td>{a.site_id}</td>
                          <td>
                            <span className="badge danger" title={a.reasons}>
                              ⚠️ ANOMALY: {a.reasons}
                            </span>
                          </td>
                        </tr>
                      ))}
                      {anomalies.length === 0 && (
                        <tr>
                          <td colSpan="3" style={{textAlign: 'center', color: 'var(--text-muted)'}}>No anomalies detected. Everything meets safe operation rules.</td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

            </div>

            {/* Global Usage Log History Table */}
            <div className="dashboard-section" style={{marginTop: '2rem'}}>
              <h2>All Daily Usage Log Entries ({usageLogs.length})</h2>
              <div className="table-container">
                <table className="custom-table">
                  <thead>
                    <tr>
                      <th>Equipment</th>
                      <th>Site</th>
                      <th>Engine Hours</th>
                      <th>Idle Hours</th>
                      <th>Rental Days</th>
                      <th>Operator ID</th>
                      <th>Safety Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {usageLogs.map((log) => (
                      <tr key={log.id}>
                        <td><strong>{log.equipment_name}</strong> ({log.equipment_id})</td>
                        <td>{log.site_id}</td>
                        <td>{log.engine_hours_per_day} hrs/day</td>
                        <td>{log.idle_hours_per_day} hrs/day</td>
                        <td>{log.rental_days} days</td>
                        <td>{log.last_operator_id || <em style={{color: 'var(--text-dark)'}}>N/A</em>}</td>
                        <td>
                          {log.is_anomaly ? (
                            <span className="badge danger" style={{cursor: 'pointer'}} title={log.anomaly_reasons}>
                              ⚠️ Anomaly
                            </span>
                          ) : (
                            <span className="badge success">Normal</span>
                          )}
                        </td>
                      </tr>
                    ))}
                    {usageLogs.length === 0 && (
                      <tr>
                        <td colSpan="7" style={{textAlign: 'center', color: 'var(--text-muted)', padding: '2rem'}}>No usage entries recorded yet. Use the form above to log data.</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>

          </div>
        )}

        {/* TAB 7: MAINTENANCE MANAGEMENT */}
        {activeTab === 'maintenance' && (
          <div>
            <header className="page-header">
              <div className="page-title">
                <h1>Maintenance Management</h1>
                <p>Register, view, edit and delete equipment maintenance records</p>
              </div>
              {userRole === 'admin' && (
                <button className="btn" onClick={() => { setShowMaintenanceForm(!showMaintenanceForm); setEditingMaintenanceId(null); setMaintenanceForm({ equipment_id: '', maintenance_date: '', maintenance_type: '', description: '', maintenance_cost: '', status: 'Pending' }); }}>
                  {showMaintenanceForm ? 'Hide Form' : '➕ Add Maintenance Record'}
                </button>
              )}
            </header>

            {showMaintenanceForm && userRole === 'admin' && (
              <div className="form-container">
                <h3 className="form-title">{editingMaintenanceId ? '✏️ Edit Maintenance Record' : '🔧 Record Equipment Maintenance'}</h3>
                <form onSubmit={handleMaintenanceSubmit}>
                  <div className="form-grid">
                    <div className="form-group">
                      <label>Select Equipment</label>
                      <select 
                        className="form-control"
                        value={maintenanceForm.equipment_id}
                        onChange={(e) => setMaintenanceForm({...maintenanceForm, equipment_id: e.target.value})}
                        required
                      >
                        <option value="">-- Choose Asset --</option>
                        {assets.map(asset => (
                          <option key={asset.equipment_id} value={asset.equipment_id}>
                            {asset.equipment_id} - {asset.equipment_name}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="form-group">
                      <label>Maintenance Date</label>
                      <input 
                        type="date" 
                        className="form-control"
                        value={maintenanceForm.maintenance_date}
                        onChange={(e) => setMaintenanceForm({...maintenanceForm, maintenance_date: e.target.value})}
                        required 
                      />
                    </div>
                    <div className="form-group">
                      <label>Maintenance Type</label>
                      <select 
                        className="form-control"
                        value={maintenanceForm.maintenance_type}
                        onChange={(e) => setMaintenanceForm({...maintenanceForm, maintenance_type: e.target.value})}
                        required
                      >
                        <option value="">-- Choose Type --</option>
                        <option value="Routine Service">Routine Service</option>
                        <option value="Repair">Repair</option>
                        <option value="Inspection">Inspection</option>
                        <option value="Oil Change">Oil Change</option>
                        <option value="Other">Other</option>
                      </select>
                    </div>
                    <div className="form-group">
                      <label>Maintenance Cost ($)</label>
                      <input 
                        type="number" 
                        step="0.01"
                        min="0"
                        className="form-control" 
                        placeholder="e.g. 250.00"
                        value={maintenanceForm.maintenance_cost}
                        onChange={(e) => setMaintenanceForm({...maintenanceForm, maintenance_cost: e.target.value})}
                        required 
                      />
                    </div>
                    <div className="form-group">
                      <label>Status</label>
                      <select 
                        className="form-control"
                        value={maintenanceForm.status}
                        onChange={(e) => setMaintenanceForm({...maintenanceForm, status: e.target.value})}
                        required
                      >
                        <option value="Pending">Pending</option>
                        <option value="In Progress">In Progress</option>
                        <option value="Completed">Completed</option>
                      </select>
                    </div>
                    <div className="form-group" style={{ gridColumn: 'span 2' }}>
                      <label>Description</label>
                      <textarea 
                        className="form-control" 
                        placeholder="Provide a detailed description of the maintenance activity..."
                        style={{ minHeight: '80px', fontFamily: 'inherit' }}
                        value={maintenanceForm.description}
                        onChange={(e) => setMaintenanceForm({...maintenanceForm, description: e.target.value})}
                      />
                    </div>
                  </div>
                  <button type="submit" className="btn">Save Record</button>
                  <button type="button" className="btn btn-secondary" style={{marginLeft: '10px'}} onClick={() => setShowMaintenanceForm(false)}>Cancel</button>
                </form>
              </div>
            )}

            <div className="dashboard-section">
              <h2>Equipment Maintenance Log ({maintenances.length})</h2>
              <div className="table-container">
                <table className="custom-table">
                  <thead>
                    <tr>
                      <th>Maintenance ID</th>
                      <th>Equipment ID</th>
                      <th>Equipment Name</th>
                      <th>Maintenance Date</th>
                      <th>Type</th>
                      <th>Description</th>
                      <th>Cost</th>
                      <th>Status</th>
                      {userRole === 'admin' && <th>Actions</th>}
                    </tr>
                  </thead>
                  <tbody>
                    {maintenances.map((m) => (
                      <tr key={m.id}>
                        <td><strong>#M-{m.id}</strong></td>
                        <td>{m.equipment_id}</td>
                        <td>{m.equipment_name}</td>
                        <td>{m.maintenance_date}</td>
                        <td>{m.maintenance_type}</td>
                        <td>{m.description || <em style={{color: 'var(--text-muted)'}}>No description</em>}</td>
                        <td>${parseFloat(m.maintenance_cost).toFixed(2)}</td>
                        <td>
                          <span className={`badge ${
                            m.status === 'Completed' ? 'success' : 
                            m.status === 'In Progress' ? 'warning' : 'danger'
                          }`}>
                            {m.status}
                          </span>
                        </td>
                        {userRole === 'admin' && (
                          <td>
                            <button className="btn btn-secondary btn-sm" style={{marginRight: '8px'}} onClick={() => startEditMaintenance(m)}>Edit</button>
                            <button className="btn btn-danger btn-sm" onClick={() => deleteMaintenance(m.id)}>Delete</button>
                          </td>
                        )}
                      </tr>
                    ))}
                    {maintenances.length === 0 && (
                      <tr>
                        <td colSpan={userRole === 'admin' ? "9" : "8"} style={{textAlign: 'center', color: 'var(--text-muted)', padding: '2rem'}}>No maintenance records found.</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

      </main>
    </div>
  );
}
