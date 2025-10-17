import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';

// Components
import Navbar from './components/Navbar';
import Dashboard from './components/Dashboard';
import ManualAnalysis from './components/ManualAnalysis';
import APIDataFetching from './components/APIDataFetching';
import SpecificAnalysis from './components/SpecificAnalysis';
import RecentMentions from './components/RecentMentions';
import ReportGenerator from './components/ReportGenerator';
import Settings from './components/Settings';

// Context
import { AppProvider } from './context/AppContext';

function App() {
  return (
    <AppProvider>
      <Router>
        <div className="min-h-screen bg-gray-50">
          <Navbar />
          <main className="container mx-auto px-4 py-8">
            <Routes>
              <Route path="/" element={<Dashboard />} />
              <Route path="/manual-analysis" element={<ManualAnalysis />} />
              <Route path="/api-fetching" element={<APIDataFetching />} />
              <Route path="/specific-analysis" element={<SpecificAnalysis />} />
              <Route path="/recent-mentions" element={<RecentMentions />} />
              <Route path="/reports" element={<ReportGenerator />} />
              <Route path="/settings" element={<Settings />} />
            </Routes>
          </main>
          <Toaster position="top-right" />
        </div>
      </Router>
    </AppProvider>
  );
}

export default App;
