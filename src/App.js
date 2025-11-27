import React, { useState, useEffect, useMemo, useCallback } from 'react';
// NOTE: For local development, you must install this package: npm install lucide-react
import { Bug, CheckCircle, Clock, Send, Users, Settings, PlusCircle } from 'lucide-react';

// Define the Status types and corresponding colors/styles
const STATUS_OPTIONS = {
  New: { text: 'text-blue-600', bg: 'bg-blue-100', border: 'border-blue-600' },
  Accepted: { text: 'text-purple-600', bg: 'bg-purple-100', border: 'border-purple-600' },
  'In Process': { text: 'text-yellow-600', bg: 'bg-yellow-100', border: 'border-yellow-600' },
  Done: { text: 'text-green-600', bg: 'bg-green-100', border: 'border-green-600' },
};

// Utility function to format timestamp
const formatTimestamp = (timestamp) => {
  if (!timestamp) return 'N/A';
  const date = new Date(timestamp);
  return date.toLocaleDateString() + ' ' + date.toLocaleTimeString();
};

/**
 * Main application component for the Maintenance Issue Portal.
 * Uses in-memory state and localStorage (as a fallback) for data persistence.
 */
const App = () => {
  const LOCAL_STORAGE_KEY = 'maintenance_issues_mock';
  const [issues, setIssues] = useState([]);
  const [userId] = useState('LOCAL_MOCK_USER_123'); // Mock user ID for local mode

  // Load issues from localStorage on initial render
  useEffect(() => {
    try {
      const storedIssues = localStorage.getItem(LOCAL_STORAGE_KEY);
      if (storedIssues) {
        setIssues(JSON.parse(storedIssues));
      } else {
        // Populate with initial mock data if none exists
        setIssues(MOCK_INITIAL_ISSUES);
      }
    } catch (e) {
      console.error("Failed to load issues from localStorage:", e);
      setIssues(MOCK_INITIAL_ISSUES);
    }
  }, []);

  // Save issues to localStorage whenever the issues state changes
  useEffect(() => {
    try {
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(issues));
    } catch (e) {
      console.error("Failed to save issues to localStorage:", e);
    }
  }, [issues]);

  // Issue Submission Handler
  const handleIssueSubmit = useCallback((newIssue) => {
    const issueId = crypto.randomUUID(); // Generate a unique ID
    const newIssueWithMetadata = {
      id: issueId,
      ...newIssue,
      status: 'New', // Default status on submission
      submitterId: userId,
      timestamp: Date.now(),
    };
    
    // Add the new issue to the beginning of the list (newest first)
    setIssues(prevIssues => [newIssueWithMetadata, ...prevIssues]);
  }, [userId]);

  // Status Update Handler
  const handleStatusUpdate = useCallback((issueId, newStatus) => {
    setIssues(prevIssues => 
      prevIssues.map(issue => 
        issue.id === issueId ? { ...issue, status: newStatus } : issue
      )
    );
  }, []);

  // Status Count Logic
  const statusCounts = useMemo(() => {
    if (!issues.length) {
      return { Total: 0, New: 0, Accepted: 0, 'In Process': 0, Done: 0 };
    }
    const counts = { Total: issues.length, New: 0, Accepted: 0, 'In Process': 0, Done: 0 };
    issues.forEach(issue => {
      if (counts.hasOwnProperty(issue.status)) {
        counts[issue.status]++;
      }
    });
    return counts;
  }, [issues]);

  return (
    <div style={styles.appContainer}>
      <style>{generateCss()}</style>
      <header style={styles.header}>
        <h1 style={styles.h1}>
          <Bug style={styles.bugIcon} />
          Maintenance Issue Portal (Local/Mock Mode)
        </h1>
        <p style={styles.userIdText}>
          <Users style={styles.userIcon} />
          User ID: <span style={styles.userIdSpan}>{userId}</span>
        </p>
        <p style={styles.noteText}>
            Note: This application stores data only in your browser's local storage and does not use a real database.
        </p>
      </header>

      <StatusDashboard counts={statusCounts} />

      <main style={styles.mainGrid}>
        <div style={styles.formCol}>
          <IssueForm onSubmit={handleIssueSubmit} />
        </div>
        <div style={styles.listCol}>
          <IssueList
            issues={issues}
            onStatusUpdate={handleStatusUpdate}
          />
        </div>
      </main>
    </div>
  );
};


// --- Mock Initial Data ---
const MOCK_INITIAL_ISSUES = [
    { 
        id: 'mock-1', 
        title: 'Server room A/C failure', 
        description: 'The main HVAC unit for the server room is blowing hot air. Critical issue.', 
        status: 'In Process', 
        submitterId: 'MOCK_USER_A', 
        timestamp: Date.now() - 3600000 
    },
    { 
        id: 'mock-2', 
        title: 'Projector bulb replacement (Conf Room 3)', 
        description: 'The projector bulb has dimmed significantly and needs replacement.', 
        status: 'New', 
        submitterId: 'MOCK_USER_B', 
        timestamp: Date.now() - 7200000 
    },
    { 
        id: 'mock-3', 
        title: 'Broken chair in break room', 
        description: 'One of the rolling chairs has a broken wheel and is unstable.', 
        status: 'Done', 
        submitterId: 'MOCK_USER_C', 
        timestamp: Date.now() - 86400000 
    },
];


// --- Sub-Components ---

// Component for the status count dashboard
const StatusDashboard = ({ counts }) => {
  const statusItems = [
    { title: 'Total Issues', count: counts.Total, icon: <Bug style={{ width: 24, height: 24, color: '#4b5563' }} />, color: '#e5e7eb', countColor: '#111827' },
    { title: 'New Submissions', count: counts.New, icon: <Send style={{ width: 24, height: 24, color: '#2563eb' }} />, color: '#bfdbfe', countColor: '#111827' },
    { title: 'Accepted', count: counts.Accepted, icon: <CheckCircle style={{ width: 24, height: 24, color: '#7c3aed' }} />, color: '#f3e8ff', countColor: '#111827' },
    { title: 'In Process', count: counts['In Process'], icon: <Clock style={{ width: 24, height: 24, color: '#d97706' }} />, color: '#fef3c7', countColor: '#111827' },
    { title: 'Done', count: counts.Done, icon: <Settings style={{ width: 24, height: 24, color: '#10b981' }} />, color: '#d1fae5', countColor: '#111827' },
  ];

  return (
    <div style={styles.dashboardGrid}>
      {statusItems.map((item, index) => (
        <div
          key={index}
          style={{ ...styles.dashboardItem, backgroundColor: item.color }}
          className="dashboard-item" // Class for hover effect
        >
          <div style={styles.dashboardItemHeader}>
            <h3 style={styles.dashboardItemTitle}>{item.title}</h3>
            {item.icon}
          </div>
          <div style={styles.dashboardItemBody}>
            <p style={{ ...styles.dashboardItemCount, color: item.countColor }}>
              {item.count}
            </p>
          </div>
        </div>
      ))}
    </div>
  );
};


// Component for submitting a new issue
const IssueForm = ({ onSubmit }) => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [message, setMessage] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title || !description) return;

    setIsSubmitting(true);
    setMessage('');
    
    // Simulate submission delay
    await new Promise(resolve => setTimeout(resolve, 500)); 

    onSubmit({ title, description });
    
    setTitle('');
    setDescription('');
    setIsSubmitting(false);
    setMessage('Issue submitted successfully!');
    setTimeout(() => setMessage(''), 3000); // Clear message after 3 seconds
  };

  return (
    <div style={styles.card}>
      <h2 style={styles.formTitle}>Submit New Issue</h2>
      
      <form onSubmit={handleSubmit}>
        <div style={styles.formGroup}>
          <label htmlFor="title" style={styles.label}>
            Issue Title
          </label>
          <input
            type="text"
            id="title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            style={styles.input}
            placeholder="e.g., Leaky faucet in kitchen"
            required
            disabled={isSubmitting}
          />
        </div>
        <div style={styles.formGroup}>
          <label htmlFor="description" style={styles.label}>
            Description
          </label>
          <textarea
            id="description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows="4"
            style={{ ...styles.input, resize: 'none', height: 'auto' }}
            placeholder="Provide details about the issue location and severity."
            required
            disabled={isSubmitting}
          ></textarea>
        </div>
        <button
          type="submit"
          style={isSubmitting ? styles.submitButtonDisabled : styles.submitButton}
          disabled={isSubmitting}
        >
          {isSubmitting ? (
            'Submitting...'
          ) : (
            <div style={styles.submitContent}>
                <PlusCircle style={{ width: 20, height: 20, marginRight: 8 }} /> 
                Submit Issue
            </div>
          )}
        </button>
        {message && <p style={styles.successMessage}>{message}</p>}
      </form>
    </div>
  );
};


// Component to display the list of issues
const IssueList = ({ issues, onStatusUpdate }) => {
  return (
    <div style={styles.card}>
      <h2 style={styles.listTitle}>Recent Issues ({issues.length})</h2>

      {issues.length === 0 ? (
        <p style={styles.emptyListText}>No maintenance issues have been submitted yet.</p>
      ) : (
        <div style={styles.issueListContainer}>
          {issues.map((issue) => (
            <IssueItem key={issue.id} issue={issue} onStatusUpdate={onStatusUpdate} />
          ))}
        </div>
      )}
    </div>
  );
};


// Individual Issue Item
const IssueItem = ({ issue, onStatusUpdate }) => {
  const statusConfig = STATUS_OPTIONS[issue.status] || STATUS_OPTIONS.New;
  const statusKeys = Object.keys(STATUS_OPTIONS);

  const handleSelectChange = (e) => {
    onStatusUpdate(issue.id, e.target.value);
  };
  
  const statusTagStyle = {
    padding: '4px 12px',
    fontSize: '12px',
    fontWeight: 600,
    borderRadius: '9999px',
    borderWidth: '1px',
    flexShrink: 0,
    marginTop: 4,
    ...getStyleFromTailwindClass(statusConfig.text),
    ...getStyleFromTailwindClass(statusConfig.bg),
    ...getStyleFromTailwindClass(statusConfig.border),
  };
  
  return (
    <div style={styles.issueItem}>
      <div style={styles.issueItemHeader}>
        <h3 style={styles.issueItemTitle}>{issue.title}</h3>
        <span style={statusTagStyle}>
          {issue.status}
        </span>
      </div>
      <p style={styles.issueItemDescription}>{issue.description}</p>
      <div style={styles.issueItemMeta}>
        <p>Submitted: {formatTimestamp(issue.timestamp)}</p>
        <p>By: <span style={styles.issueItemSubmitter}>{issue.submitterId}</span></p>
      </div>

      <div style={styles.issueItemFooter}>
        <label htmlFor={`status-select-${issue.id}`} style={styles.issueItemLabel}>
          Change Status:
        </label>
        <select
          id={`status-select-${issue.id}`}
          value={issue.status}
          onChange={handleSelectChange}
          style={{ ...styles.issueItemSelect, ...statusTagStyle, marginTop: 0, marginBottom: 0 }}
          className="status-select"
        >
          {statusKeys.map((status) => (
            <option key={status} value={status}>
              {status}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
};


// --- Style Definitions and Conversion Utilities ---

/**
 * Utility to convert simple Tailwind classes to inline React styles.
 * This is highly simplified and only covers classes used in the original app.
 */
const getStyleFromTailwindClass = (className) => {
    const map = {
        'text-blue-600': { color: '#2563eb' },
        'bg-blue-100': { backgroundColor: '#dbeafe' },
        'border-blue-600': { borderColor: '#2563eb' },
        'text-purple-600': { color: '#7c3aed' },
        'bg-purple-100': { backgroundColor: '#f3e8ff' },
        'border-purple-600': { borderColor: '#7c3aed' },
        'text-yellow-600': { color: '#d97706' },
        'bg-yellow-100': { backgroundColor: '#fef3c7' },
        'border-yellow-600': { borderColor: '#d97706' },
        'text-green-600': { color: '#10b981' },
        'bg-green-100': { backgroundColor: '#d1fae5' },
        'border-green-600': { borderColor: '#10b981' },
    };
    return map[className] || {};
};

// CSS styles to replicate Tailwind look and responsiveness
const styles = {
    appContainer: {
        minHeight: '100vh',
        backgroundColor: '#f9fafb', // bg-gray-50
        padding: '16px', // p-4
        fontFamily: 'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, "Noto Sans", sans-serif',
    },
    header: {
        marginBottom: '32px', // mb-8
        padding: '16px', // p-4
        backgroundColor: 'white',
        boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -2px rgba(0, 0, 0, 0.1)', // shadow-lg
        borderRadius: '12px', // rounded-xl
    },
    h1: {
        fontSize: '1.875rem', // text-3xl
        fontWeight: '700', // font-bold
        color: '#1f2937', // text-gray-800
        display: 'flex',
        alignItems: 'flex-start', // sm:items-start -> this will be overridden by CSS media query
    },
    bugIcon: {
        width: 32, 
        height: 32, 
        marginRight: 12, 
        color: '#ef4444', // text-red-500
        flexShrink: 0, 
        marginTop: 4, // mt-1 
    },
    userIdText: {
        fontSize: '0.875rem', // text-sm
        color: '#6b7280', // text-gray-500
        marginTop: '8px', // mt-2
        display: 'flex',
        alignItems: 'center',
        flexWrap: 'wrap',
    },
    userIcon: {
        width: 16, 
        height: 16, 
        marginRight: 4, 
        flexShrink: 0,
    },
    userIdSpan: {
        fontFamily: 'monospace',
        fontSize: '0.75rem', // text-xs
        marginLeft: '4px',
        padding: '4px',
        backgroundColor: '#f3f4f6', // bg-gray-100
        borderRadius: '4px',
        wordBreak: 'break-all',
    },
    noteText: {
        fontSize: '0.75rem', // text-xs
        color: '#f97316', // text-orange-500
        marginTop: '8px', // mt-2
    },
    dashboardGrid: {
        display: 'grid',
        gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', // grid-cols-2
        gap: '16px', // gap-4
    },
    dashboardItem: {
        padding: '16px', // p-4
        borderRadius: '12px', // rounded-xl
        boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)', // shadow-md
        transition: 'all 0.3s',
    },
    dashboardItemHeader: {
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
    },
    dashboardItemTitle: {
        fontSize: '0.875rem', // text-sm
        fontWeight: '500', // font-medium
        color: '#4b5563', // text-gray-600
        textTransform: 'uppercase',
        overflow: 'hidden',
        textOverflow: 'ellipsis',
        whiteSpace: 'nowrap',
        marginRight: '8px',
    },
    dashboardItemBody: {
        marginTop: '4px', // mt-1
    },
    dashboardItemCount: {
        fontSize: '1.875rem', // text-3xl
        fontWeight: '700', // font-bold
    },
    mainGrid: {
        display: 'grid',
        gridTemplateColumns: '1fr', // grid-cols-1
        gap: '32px', // gap-8
        marginTop: '40px', // mt-10
    },
    card: {
        backgroundColor: 'white',
        padding: '24px', // p-6
        borderRadius: '12px', // rounded-xl
        boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -4px rgba(0, 0, 0, 0.1)', // shadow-lg
        height: '100%',
    },
    formCol: {
        gridColumn: 'span 1 / span 1', // lg:col-span-1
    },
    listCol: {
        gridColumn: 'span 1 / span 1', // lg:col-span-2
    },
    formTitle: {
        fontSize: '1.5rem', // text-2xl
        fontWeight: '600', // font-semibold
        marginBottom: '16px', // mb-4
        color: '#1f2937', // text-gray-800
        borderBottom: '1px solid #e5e7eb', // border-b pb-2
        paddingBottom: '8px',
    },
    formGroup: {
        marginBottom: '16px', // mb-4/mb-6
    },
    label: {
        display: 'block',
        fontSize: '0.875rem', // text-sm
        fontWeight: '500', // font-medium
        color: '#374151', // text-gray-700
        marginBottom: '4px', // mb-1
    },
    input: {
        width: '100%',
        padding: '12px', // p-3
        border: '1px solid #d1d5db', // border border-gray-300
        borderRadius: '8px', // rounded-lg
        transition: 'border-color 0.15s, box-shadow 0.15s',
    },
    submitButton: {
        width: '100%',
        backgroundColor: '#dc2626', // bg-red-600
        color: 'white',
        fontWeight: '600', // font-semibold
        padding: '12px 16px', // py-3 px-4
        borderRadius: '8px', // rounded-lg
        boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)', // shadow-md
        cursor: 'pointer',
        transition: 'background-color 0.2s',
        border: 'none',
    },
    submitButtonDisabled: {
        width: '100%',
        backgroundColor: '#9ca3af', // disabled:bg-gray-400
        color: 'white',
        fontWeight: '600',
        padding: '12px 16px',
        borderRadius: '8px',
        boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
        cursor: 'not-allowed',
        border: 'none',
    },
    submitContent: {
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
    },
    successMessage: {
        marginTop: '12px', // mt-3
        textAlign: 'center',
        color: '#059669', // text-green-600
    },
    listTitle: {
        fontSize: '1.5rem', // text-2xl
        fontWeight: '600', // font-semibold
        marginBottom: '16px', // mb-4
        color: '#1f2937', // text-gray-800
        borderBottom: '1px solid #e5e7eb', // border-b pb-2
        paddingBottom: '8px',
    },
    emptyListText: {
        color: '#6b7280', // text-gray-500
        padding: '40px 0', // py-10
        textAlign: 'center',
    },
    issueListContainer: {
        display: 'flex',
        flexDirection: 'column',
        gap: '16px', // space-y-4
    },
    issueItem: {
        padding: '16px', // p-4
        border: '1px solid #e5e7eb', // border border-gray-200
        borderRadius: '8px', // rounded-lg
        boxShadow: '0 1px 2px 0 rgba(0, 0, 0, 0.05)', // shadow-sm
        transition: 'box-shadow 0.15s',
    },
    issueItemHeader: {
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        flexWrap: 'wrap',
    },
    issueItemTitle: {
        fontSize: '1.125rem', // text-lg
        fontWeight: '700', // font-bold
        color: '#1f2937', // text-gray-800
        wordBreak: 'break-word',
        paddingRight: '8px',
    },
    issueItemDescription: {
        fontSize: '0.875rem', // text-sm
        color: '#4b5563', // text-gray-600
        marginTop: '8px', // mt-2
    },
    issueItemMeta: {
        marginTop: '12px', // mt-3
        fontSize: '0.75rem', // text-xs
        color: '#9ca3af', // text-gray-400
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        flexWrap: 'wrap',
    },
    issueItemSubmitter: {
        fontFamily: 'monospace',
        fontSize: '0.75rem', // text-xs
    },
    issueItemFooter: {
        marginTop: '16px', // mt-4
        paddingTop: '12px', // pt-3
        borderTop: '1px solid #f3f4f6', // border-t border-gray-100
        display: 'flex',
        flexDirection: 'column', // default to column for mobile
        justifyContent: 'flex-end',
        alignItems: 'flex-end',
    },
    issueItemLabel: {
        fontSize: '0.875rem', // text-sm
        fontWeight: '500', // font-medium
        color: '#374151', // text-gray-700
        marginRight: '8px', // sm:mr-2
        marginBottom: '8px', // mb-2
        display: 'block',
    },
    issueItemSelect: {
        padding: '8px 12px',
        border: '1px solid #d1d5db',
        borderRadius: '8px',
        fontSize: '0.875rem',
        transition: 'border-color 0.15s, box-shadow 0.15s',
        width: '100%',
    }
};

/**
 * Generates the necessary CSS with media queries to handle responsiveness and hover states.
 */
function generateCss() {
    return `
        /* Responsive Overrides */
        @media (min-width: 640px) { /* sm breakpoint */
            ${styles.appContainer.padding} {
                padding: 24px; /* sm:p-6 */
            }
            ${styles.h1} {
                align-items: center;
            }
            ${styles.dashboardGrid} {
                grid-template-columns: repeat(3, minmax(0, 1fr)); /* sm:grid-cols-3 */
            }
            ${styles.issueItemFooter} {
                flex-direction: row; /* sm:flex-row */
                align-items: center; /* sm:items-center */
            }
            ${styles.issueItemLabel} {
                margin-bottom: 0; /* sm:mb-0 */
            }
            ${styles.issueItemSelect} {
                 width: auto; /* sm:w-auto */
            }
            
        }
        @media (min-width: 1024px) { /* lg breakpoint */
            ${styles.appContainer.padding} {
                padding: 32px; /* lg:p-8 */
            }
            ${styles.dashboardGrid} {
                grid-template-columns: repeat(5, minmax(0, 1fr)); /* lg:grid-cols-5 */
            }
            ${styles.mainGrid} {
                grid-template-columns: repeat(3, minmax(0, 1fr)); /* lg:grid-cols-3 */
            }
            ${styles.formCol} {
                grid-column: span 1 / span 1; /* lg:col-span-1 */
            }
            ${styles.listCol} {
                grid-column: span 2 / span 2; /* lg:col-span-2 */
            }
        }

        /* Hover States for Dashboard */
        .dashboard-item:hover {
            box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -4px rgba(0, 0, 0, 0.1); /* hover:shadow-lg */
        }
        
        /* Submit Button Hover */
        button:hover {
            background-color: ${styles.submitButton.backgroundColor === '#dc2626' ? '#b91c1c' : styles.submitButton.backgroundColor}; /* hover:bg-red-700 */
        }
        button:disabled:hover {
            background-color: ${styles.submitButtonDisabled.backgroundColor}; /* Override hover for disabled state */
        }
    `;
}

export default App;