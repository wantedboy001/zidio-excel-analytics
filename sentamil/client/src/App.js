import React, { useState, useEffect } from 'react';
import axios from 'axios';
import * as XLSX from 'xlsx';
import { useTable } from 'react-table';
import { BrowserRouter as Router, Routes, Route, Link, Navigate } from 'react-router-dom';
import { 
  Chart as ChartJS, 
  CategoryScale, 
  LinearScale, 
  BarElement, 
  Title, 
  Tooltip, 
  Legend,
  ArcElement,
  PointElement,
  LineElement,
  RadialLinearScale,
  Filler
} from 'chart.js';
import { Bar, Pie, Line, Scatter, Doughnut, Radar, PolarArea } from 'react-chartjs-2';

// Register Chart.js components
ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
  PointElement,
  LineElement,
  RadialLinearScale,
  Filler
);

function DataTable({ columns, data }) {
  const { getTableProps, getTableBodyProps, headerGroups, rows, prepareRow } = useTable({ columns, data });
  
  // Limit rows displayed in table for performance
  const maxDisplayRows = 50;
  const displayRows = rows.slice(0, maxDisplayRows);
  
  return (
    <div style={{ position: 'relative', zIndex: 1, backgroundColor: 'white' }}>
      {data.length > maxDisplayRows && (
        <div className="mb-2 text-sm text-gray-600">
          Showing first {maxDisplayRows} rows of {data.length} total rows
        </div>
      )}
      <div style={{ maxHeight: '400px', overflow: 'auto' }}>
        <table {...getTableProps()} className="min-w-full border mt-4 bg-white">
          <thead className="sticky top-0 bg-gray-100">
            {headerGroups.map(headerGroup => {
              const { key, ...restHeaderGroupProps } = headerGroup.getHeaderGroupProps();
              return (
                <tr key={key} {...restHeaderGroupProps}>
                  {headerGroup.headers.map(column => {
                    const { key, ...restHeaderProps } = column.getHeaderProps();
                    return (
                      <th key={key} {...restHeaderProps} className="border px-2 py-1 bg-gray-100 text-xs">{column.render('Header')}</th>
                    );
                  })}
                </tr>
              );
            })}
          </thead>
          <tbody {...getTableBodyProps()}>
            {displayRows.map(row => {
              prepareRow(row);
              const { key, ...restRowProps } = row.getRowProps();
              return (
                <tr key={key} {...restRowProps}>
                  {row.cells.map(cell => {
                    const { key, ...restCellProps } = cell.getCellProps();
                    return (
                      <td key={key} {...restCellProps} className="border px-2 py-1 text-xs">{cell.render('Cell')}</td>
                    );
                  })}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}function AuthPage({ setToken, setRole }) {
  const [isLogin, setIsLogin] = useState(true);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async e => {
    e.preventDefault();
    try {
      const url = isLogin ? '/api/login' : '/api/register';
      const res = await axios.post(url, { username, password });
      if (isLogin) {
        setToken(res.data.token);
        setRole(res.data.role);
      } else {
        setIsLogin(true);
      }
      setError('');
    } catch (err) {
      setError(err.response?.data?.error || 'Error');
    }
  };

  return (
    <div className="max-w-sm mx-auto p-4">
      <h2 className="text-xl font-bold mb-2">{isLogin ? 'Login' : 'Register'}</h2>
      <form onSubmit={handleSubmit} className="flex flex-col gap-2">
        <input value={username} onChange={e => setUsername(e.target.value)} placeholder="Username" className="border p-2" />
        <input value={password} onChange={e => setPassword(e.target.value)} placeholder="Password" type="password" className="border p-2" />
        <button className="bg-blue-500 text-white px-4 py-2 rounded">{isLogin ? 'Login' : 'Register'}</button>
      </form>
      <button className="text-blue-500 mt-2" onClick={() => setIsLogin(!isLogin)}>
        {isLogin ? 'No account? Register' : 'Have an account? Login'}
      </button>
      {error && <div className="text-red-500 mt-2">{error}</div>}
    </div>
  );
}

function Dashboard({ token, role, setToken, setRole }) {
  const [file, setFile] = useState(null);
  const [previewData, setPreviewData] = useState([]);
  const [columns, setColumns] = useState([]);
  const [categoricalColumns, setCategoricalColumns] = useState([]);
  const [numericalColumns, setNumericalColumns] = useState([]);
  const [analysis, setAnalysis] = useState(null);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(false);
  const [aiInsights, setAiInsights] = useState('');
  
  // New chart system state
  const [selectedChartType, setSelectedChartType] = useState('bar');
  const [xAxisColumn, setXAxisColumn] = useState('');
  const [yAxisColumn, setYAxisColumn] = useState('');
  const [chartData, setChartData] = useState(null);

  useEffect(() => {
    if (token) {
      axios.get('/api/history', { headers: { Authorization: `Bearer ${token}` } })
        .then(res => setHistory(res.data.uploads))
        .catch(() => setHistory([]));
    }
  }, [token]);

  const handleFileChange = e => {
    const f = e.target.files[0];
    if (!f) return;
    setFile(f);
    const reader = new FileReader();
    reader.onload = evt => {
      try {
        const bstr = evt.target.result;
        const wb = XLSX.read(bstr, { type: 'binary' });
        const ws = wb.Sheets[wb.SheetNames[0]];
        const jsonData = XLSX.utils.sheet_to_json(ws, { defval: "" });

        const parsedData = jsonData.map(row => {
          const newRow = {};
          for (const key in row) {
            const value = row[key];
            if (typeof value === 'string') {
              const num = Number(value.replace(/,/g, ''));
              if (!isNaN(num) && value.trim() !== '') {
                newRow[key] = num;
              } else {
                newRow[key] = value;
              }
            } else {
              newRow[key] = value;
            }
          }
          return newRow;
        });

        // Limit data for better performance and visualization
        const maxRows = 100; // Limit to 100 rows for charts
        const maxColumns = 10; // Limit to 10 columns for better display
        
        const sampledData = parsedData.slice(0, maxRows);
        
        // If there are too many columns, take the first few that have meaningful data
        let limitedData = sampledData;
        if (sampledData.length > 0) {
          const allKeys = Object.keys(sampledData[0]);
          
          if (allKeys.length > maxColumns) {
            // Select first few columns that have non-empty data
            const usefulKeys = allKeys.slice(0, maxColumns);
            limitedData = sampledData.map(row => {
              const newRow = {};
              usefulKeys.forEach(key => {
                newRow[key] = row[key];
              });
              return newRow;
            });
            
            // Show user that data was limited
            alert(`Data limited to first ${maxRows} rows and ${maxColumns} columns for better visualization. Original file has ${parsedData.length} rows and ${allKeys.length} columns.`);
          }
        }

        setPreviewData(limitedData);
        if (limitedData.length > 0) {
          const keys = Object.keys(limitedData[0]);
          console.log('Data sample:', limitedData[0]);
          console.log('All keys:', keys);
          
          // Categorize columns by data type
          const categoricalCols = keys.filter(key => typeof limitedData[0][key] === 'string');
          const numericalCols = keys.filter(key => typeof limitedData[0][key] === 'number');
          
          setColumns(keys.map(key => ({ Header: key, accessor: key })));
          setCategoricalColumns(categoricalCols);
          setNumericalColumns(numericalCols);
          
          // Auto-select first appropriate columns for chart
          if (categoricalCols.length > 0) setXAxisColumn(categoricalCols[0]);
          if (numericalCols.length > 0) setYAxisColumn(numericalCols[0]);
        }
      } catch (error) {
        console.error("Error processing file:", error);
        alert("Error processing file. Make sure it's a valid Excel file.");
      }
    };
    reader.readAsBinaryString(f);
  };

  const handleUpload = async () => {
    if (!file) return;
    setLoading(true);
    const formData = new FormData();
    formData.append('file', file);
    try {
      const res = await axios.post('/api/upload', formData, { headers: { 'Content-Type': 'multipart/form-data', Authorization: `Bearer ${token}` } });
      setAnalysis(res.data.analysis);
      // Refresh history
      const hist = await axios.get('/api/history', { headers: { Authorization: `Bearer ${token}` } });
      setHistory(hist.data.uploads);
    } catch (err) {
      alert('Upload or analysis failed');
    }
    setLoading(false);
  };

  const handleAIInsights = async () => {
    try {
      const res = await axios.post('/api/ai/insights', { data: previewData }, { headers: { Authorization: `Bearer ${token}` } });
      setAiInsights(res.data.insights);
    } catch (err) {
      setAiInsights('AI insights failed');
    }
  };

  // Generate chart data based on selected columns and chart type
  const generateChartData = () => {
    if (!previewData.length || !xAxisColumn || !yAxisColumn) return null;

    const chartColors = [
      '#FF6384', '#36A2EB', '#FFCE56', '#4BC0C0', '#9966FF', 
      '#FF9F40', '#FF6384', '#C9CBCF', '#4BC0C0', '#FF6384'
    ];

    switch (selectedChartType) {
      case 'bar':
      case 'line':
        // Aggregate data by X-axis categories
        const aggregatedData = previewData.reduce((acc, row) => {
          const xValue = String(row[xAxisColumn] || 'Unknown');
          const yValue = Number(row[yAxisColumn]) || 0;
          
          if (acc[xValue]) {
            acc[xValue] += yValue;
          } else {
            acc[xValue] = yValue;
          }
          return acc;
        }, {});

        const labels = Object.keys(aggregatedData).slice(0, 15); // Limit to 15 categories
        const dataValues = labels.map(label => aggregatedData[label]);

        return {
          labels,
          datasets: [{
            label: yAxisColumn,
            data: dataValues,
            backgroundColor: selectedChartType === 'bar' ? chartColors : 'rgba(54, 162, 235, 0.2)',
            borderColor: selectedChartType === 'bar' ? chartColors.map(color => color + '80') : 'rgba(54, 162, 235, 1)',
            borderWidth: selectedChartType === 'bar' ? 1 : 2,
            fill: selectedChartType === 'line' ? false : true
          }]
        };

      case 'pie':
      case 'doughnut':
        // Count occurrences for categorical data
        const pieData = previewData.reduce((acc, row) => {
          const category = String(row[xAxisColumn] || 'Unknown');
          acc[category] = (acc[category] || 0) + 1;
          return acc;
        }, {});

        const pieLabels = Object.keys(pieData).slice(0, 8); // Limit to 8 slices
        const pieValues = pieLabels.map(label => pieData[label]);

        return {
          labels: pieLabels,
          datasets: [{
            data: pieValues,
            backgroundColor: chartColors.slice(0, pieLabels.length),
            borderColor: chartColors.slice(0, pieLabels.length).map(color => color + '80'),
            borderWidth: 1
          }]
        };

      case 'scatter':
        // Use numerical data for both axes
        const scatterData = previewData
          .filter(row => {
            const x = Number(row[xAxisColumn]);
            const y = Number(row[yAxisColumn]);
            return !isNaN(x) && !isNaN(y);
          })
          .slice(0, 100) // Limit points for performance
          .map(row => ({
            x: Number(row[xAxisColumn]),
            y: Number(row[yAxisColumn])
          }));

        return {
          datasets: [{
            label: `${xAxisColumn} vs ${yAxisColumn}`,
            data: scatterData,
            backgroundColor: 'rgba(255, 99, 132, 0.6)',
            borderColor: 'rgba(255, 99, 132, 1)',
            borderWidth: 1
          }]
        };

      case 'radar':
        // Create radar chart with top categories
        const radarCategories = previewData.reduce((acc, row) => {
          const category = String(row[xAxisColumn] || 'Unknown');
          const value = Number(row[yAxisColumn]) || 0;
          
          if (acc[category]) {
            acc[category] += value;
          } else {
            acc[category] = value;
          }
          return acc;
        }, {});

        const radarLabels = Object.keys(radarCategories).slice(0, 6);
        const radarValues = radarLabels.map(label => radarCategories[label]);

        return {
          labels: radarLabels,
          datasets: [{
            label: yAxisColumn,
            data: radarValues,
            backgroundColor: 'rgba(54, 162, 235, 0.2)',
            borderColor: 'rgba(54, 162, 235, 1)',
            pointBackgroundColor: 'rgba(54, 162, 235, 1)',
            pointBorderColor: '#fff',
            pointHoverBackgroundColor: '#fff',
            pointHoverBorderColor: 'rgba(54, 162, 235, 1)'
          }]
        };

      case 'polarArea':
        // Similar to pie but with different visualization
        const polarData = previewData.reduce((acc, row) => {
          const category = String(row[xAxisColumn] || 'Unknown');
          const value = Number(row[yAxisColumn]) || 0;
          
          if (acc[category]) {
            acc[category] += value;
          } else {
            acc[category] = value;
          }
          return acc;
        }, {});

        const polarLabels = Object.keys(polarData).slice(0, 6);
        const polarValues = polarLabels.map(label => polarData[label]);

        return {
          labels: polarLabels,
          datasets: [{
            data: polarValues,
            backgroundColor: chartColors.slice(0, polarLabels.length),
            borderColor: chartColors.slice(0, polarLabels.length).map(color => color + '80'),
            borderWidth: 1
          }]
        };

      default:
        return null;
    }
  };

  // Update chart data when columns or chart type changes
  useEffect(() => {
    const data = generateChartData();
    setChartData(data);
  }, [selectedChartType, xAxisColumn, yAxisColumn, previewData]);


  return (
    <div className="max-w-4xl mx-auto p-4">
      <div className="flex justify-between items-center mb-4">
        <h1 className="text-2xl font-bold">Dashboard</h1>
        <button className="text-red-500" onClick={() => { setToken(''); setRole(''); }}>Logout</button>
      </div>
      <div className="mb-4">
        <input type="file" accept=".xlsx,.xls" onChange={handleFileChange} className="mb-2" />
        {previewData.length > 0 && (
          <>
            <button onClick={handleUpload} className="bg-blue-500 text-white px-4 py-2 rounded mb-4" disabled={loading}>
              {loading ? 'Uploading...' : 'Upload & Analyze'}
            </button>
            
            {/* Data Table Section */}
            <div className="mt-6 mb-8">
              <h3 className="text-lg font-semibold mb-3">Data Preview</h3>
              <div className="overflow-x-auto">
                <DataTable columns={columns} data={previewData} />
              </div>
            </div>
            
            {/* NEW Advanced Chart Visualization Section */}
            <div className="mt-8 p-6 border-2 border-blue-200 rounded-lg bg-gradient-to-r from-blue-50 to-indigo-50">
              <h3 className="text-xl font-bold mb-6 text-gray-800">📊 Advanced Data Visualization</h3>
              
              {/* Chart Configuration Panel */}
              <div className="bg-white p-4 rounded-lg shadow-sm mb-6">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {/* Chart Type Selector */}
                  <div className="space-y-2">
                    <label className="block text-sm font-medium text-gray-700">Chart Type</label>
                    <select 
                      value={selectedChartType} 
                      onChange={(e) => setSelectedChartType(e.target.value)}
                      className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    >
                      <option value="bar">📊 Bar Chart</option>
                      <option value="line">📈 Line Chart</option>
                      <option value="pie">🥧 Pie Chart</option>
                      <option value="doughnut">🍩 Doughnut Chart</option>
                      <option value="scatter">🔵 Scatter Plot</option>
                      <option value="radar">🕸️ Radar Chart</option>
                      <option value="polarArea">🎯 Polar Area Chart</option>
                    </select>
                  </div>

                  {/* X-Axis Column Selector */}
                  <div className="space-y-2">
                    <label className="block text-sm font-medium text-gray-700">
                      X-Axis {selectedChartType === 'scatter' ? '(Numerical)' : '(Categorical)'}
                    </label>
                    <select 
                      value={xAxisColumn} 
                      onChange={(e) => setXAxisColumn(e.target.value)}
                      className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    >
                      <option value="">Select Column</option>
                      {(selectedChartType === 'scatter' ? numericalColumns : categoricalColumns).map(col => (
                        <option key={col} value={col}>{col}</option>
                      ))}
                    </select>
                  </div>

                  {/* Y-Axis Column Selector */}
                  <div className="space-y-2">
                    <label className="block text-sm font-medium text-gray-700">Y-Axis (Numerical)</label>
                    <select 
                      value={yAxisColumn} 
                      onChange={(e) => setYAxisColumn(e.target.value)}
                      className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    >
                      <option value="">Select Column</option>
                      {numericalColumns.map(col => (
                        <option key={col} value={col}>{col}</option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Chart Info */}
                <div className="mt-4 p-3 bg-blue-50 rounded-md">
                  <p className="text-sm text-blue-800">
                    <strong>Current Selection:</strong> {selectedChartType.charAt(0).toUpperCase() + selectedChartType.slice(1)} chart 
                    {xAxisColumn && yAxisColumn && ` showing ${yAxisColumn} by ${xAxisColumn}`}
                  </p>
                </div>
              </div>

              {/* Chart Display Area */}
              <div className="bg-white p-6 rounded-lg shadow-lg">
                <div className="h-96 flex items-center justify-center">
                  {chartData && xAxisColumn && yAxisColumn ? (
                    <div className="w-full h-full">
                      <ChartComponent 
                        type={selectedChartType} 
                        data={chartData} 
                        title={`${yAxisColumn} by ${xAxisColumn}`}
                      />
                    </div>
                  ) : (
                    <div className="text-center">
                      <div className="text-6xl mb-4">📊</div>
                      <p className="text-gray-500 text-lg">
                        {!xAxisColumn || !yAxisColumn 
                          ? 'Please select both X-axis and Y-axis columns to generate chart'
                          : 'Generating chart...'
                        }
                      </p>
                    </div>
                  )}
                </div>
              </div>

              {/* Chart Statistics */}
              {chartData && (
                <div className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="bg-white p-4 rounded-lg shadow-sm text-center">
                    <div className="text-2xl font-bold text-blue-600">
                      {chartData.labels?.length || chartData.datasets?.[0]?.data?.length || 0}
                    </div>
                    <div className="text-sm text-gray-600">Data Points</div>
                  </div>
                  <div className="bg-white p-4 rounded-lg shadow-sm text-center">
                    <div className="text-2xl font-bold text-green-600">{selectedChartType}</div>
                    <div className="text-sm text-gray-600">Chart Type</div>
                  </div>
                  <div className="bg-white p-4 rounded-lg shadow-sm text-center">
                    <div className="text-2xl font-bold text-purple-600">
                      {previewData.length}
                    </div>
                    <div className="text-sm text-gray-600">Total Rows</div>
                  </div>
                </div>
              )}
            </div>
            
            {/* AI Insights Section */}
            <div className="mt-6">
              <button onClick={handleAIInsights} className="bg-purple-500 text-white px-4 py-2 rounded">Get AI Insights</button>
              {aiInsights && <div className="bg-gray-100 p-4 rounded mt-3">{aiInsights}</div>}
            </div>
          </>
        )}
      </div>
      <div className="mt-6">
        <h2 className="text-lg font-semibold mb-2">Upload & Analysis History</h2>
        {history.length === 0 ? <div>No uploads yet.</div> : (
          <ul className="list-disc pl-6">
            {history.map(h => (
              <li key={h._id} className="mb-2">
                <b>{h.filename}</b> ({new Date(h.uploadedAt).toLocaleString()})
                <pre className="bg-gray-100 p-2 rounded mt-1">{JSON.stringify(h.analysis, null, 2)}</pre>
              </li>
            ))}
          </ul>
        )}
      </div>
      {role === 'admin' && <AdminPanel token={token} />}
    </div>
  );
}

// NEW Chart Component with improved architecture
function ChartComponent({ type, data, title }) {
  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'top',
        labels: {
          font: {
            size: 12
          }
        }
      },
      title: {
        display: true,
        text: title,
        font: {
          size: 16,
          weight: 'bold'
        }
      },
      tooltip: {
        backgroundColor: 'rgba(0, 0, 0, 0.8)',
        titleColor: 'white',
        bodyColor: 'white',
        borderColor: 'rgba(255, 255, 255, 0.3)',
        borderWidth: 1
      }
    },
    scales: type === 'scatter' ? {
      x: {
        type: 'linear',
        position: 'bottom',
        title: {
          display: true,
          text: 'X-Axis'
        }
      },
      y: {
        title: {
          display: true,
          text: 'Y-Axis'
        }
      }
    } : (type === 'radar' || type === 'pie' || type === 'doughnut' || type === 'polarArea') ? {} : {
      x: {
        title: {
          display: true,
          text: 'Categories'
        }
      },
      y: {
        title: {
          display: true,
          text: 'Values'
        },
        beginAtZero: true
      }
    }
  };

  const renderChart = () => {
    switch (type) {
      case 'bar':
        return <Bar data={data} options={chartOptions} />;
      case 'line':
        return <Line data={data} options={chartOptions} />;
      case 'pie':
        return <Pie data={data} options={{...chartOptions, scales: {}}} />;
      case 'doughnut':
        return <Doughnut data={data} options={{...chartOptions, scales: {}}} />;
      case 'scatter':
        return <Scatter data={data} options={chartOptions} />;
      case 'radar':
        return <Radar data={data} options={{...chartOptions, scales: {}}} />;
      case 'polarArea':
        return <PolarArea data={data} options={{...chartOptions, scales: {}}} />;
      default:
        return <div className="text-center text-gray-500">Unsupported chart type</div>;
    }
  };

  return (
    <div className="w-full h-full">
      {renderChart()}
    </div>
  );
}

function AdminPanel({ token }) {
  const [users, setUsers] = useState([]);
  const [error, setError] = useState('');
  useEffect(() => {
    axios.get('/api/admin/users', { headers: { Authorization: `Bearer ${token}` } })
      .then(res => setUsers(res.data.users))
      .catch(() => setError('Failed to load users'));
  }, [token]);
  const updateRole = async (id, role) => {
    await axios.put(`/api/admin/users/${id}/role`, { role }, { headers: { Authorization: `Bearer ${token}` } });
    setUsers(users.map(u => u._id === id ? { ...u, role } : u));
  };
  const deleteUser = async id => {
    await axios.delete(`/api/admin/users/${id}`, { headers: { Authorization: `Bearer ${token}` } });
    setUsers(users.filter(u => u._id !== id));
  };
  return (
    <div className="mt-8 p-4 border rounded">
      <h2 className="text-lg font-bold mb-2">Admin Panel: User Management</h2>
      {error && <div className="text-red-500">{error}</div>}
      <table className="min-w-full border">
        <thead>
          <tr>
            <th className="border px-2">Username</th>
            <th className="border px-2">Role</th>
            <th className="border px-2">Actions</th>
          </tr>
        </thead>
        <tbody>
          {users.map(u => (
            <tr key={u._id}>
              <td className="border px-2">{u.username}</td>
              <td className="border px-2">{u.role}</td>
              <td className="border px-2">
                <select value={u.role} onChange={e => updateRole(u._id, e.target.value)}>
                  <option value="user">user</option>
                  <option value="admin">admin</option>
                </select>
                <button className="ml-2 text-red-500" onClick={() => deleteUser(u._id)}>Delete</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function App() {
  const [token, setToken] = useState(localStorage.getItem('token') || '');
  const [role, setRole] = useState(localStorage.getItem('role') || '');
  useEffect(() => {
    if (token) localStorage.setItem('token', token);
    else localStorage.removeItem('token');
    if (role) localStorage.setItem('role', role);
    else localStorage.removeItem('role');
  }, [token, role]);
  return (
    <Router>
      <nav className="p-4 bg-gray-200 flex gap-4">
        <Link to="/">Home</Link>
        {token ? <button onClick={() => { setToken(''); setRole(''); }}>Logout</button> : <Link to="/auth">Login/Register</Link>}
      </nav>
      <Routes>
        <Route path="/auth" element={token ? <Navigate to="/" /> : <AuthPage setToken={setToken} setRole={setRole} />} />
        <Route path="/" element={token ? <Dashboard token={token} role={role} setToken={setToken} setRole={setRole} /> : <Navigate to="/auth" />} />
      </Routes>
    </Router>
  );
}

export default App; 