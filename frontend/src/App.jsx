import React, { useState } from 'react';
import Sidebar from '@/components/Sidebar';
import UploadScreen from '@/components/UploadScreen';
import DashboardScreen from '@/components/DashboardScreen';
import Chatbot from '@/components/Chatbot';
import { Toaster, toast } from 'sonner';

function App() {
  const [activeTab, setActiveTab] = useState('upload');
  const [dashboardData, setDashboardData] = useState(null);

  const handleUploadSuccess = (data) => {
    setDashboardData(data);
    toast.success("File processed successfully!");
    setActiveTab('dashboard');
  };

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return <DashboardScreen data={dashboardData} />;
      case 'upload':
        return <UploadScreen onUploadSuccess={handleUploadSuccess} />;
      case 'settings':
        return <div className="flex items-center justify-center h-full text-slate-400">Settings Placeholder</div>;
      default:
        return <DashboardScreen data={dashboardData} />;
    }
  };

  return (
    <div className="flex h-screen bg-[#f3f4f6]">
      <Sidebar activeTab={activeTab} onTabChange={setActiveTab} />

      <main className="flex-1 overflow-auto relative">
        <header className="flex items-center justify-between h-16 px-8 bg-white border-b border-slate-200 sticky top-0 z-10">
          <h1 className="text-2xl font-semibold text-slate-800 capitalize">
            {activeTab.replace('-', ' ')}
          </h1>
        </header>

        <div className="h-[calc(100vh-64px)]">
          {renderContent()}
        </div>
      </main>

      <Chatbot />
      <Toaster position="top-right" />
    </div>
  );
}

export default App;
