import React from 'react';

const Dashboard = ({ children }) => {
  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-6xl mx-auto px-6 py-8">
        <div className="space-y-6">
          {children}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
