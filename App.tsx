import React from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { Layout } from './components/Layout';
import Home from './pages/Home';
import Tasks from './pages/Tasks';
import Bonus from './pages/Bonus';
import Withdraw from './pages/Withdraw';
import Referral from './pages/Referral';
import { Loader2 } from 'lucide-react';

const AppContent = () => {
  const { isLoading, activeTab } = useApp();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900">
        <Loader2 className="animate-spin text-primary" size={48} />
      </div>
    );
  }

  const renderPage = () => {
    switch (activeTab) {
      case 'home': return <Home />;
      case 'tasks': return <Tasks />;
      case 'bonus': return <Bonus />;
      case 'withdraw': return <Withdraw />;
      case 'referral': return <Referral />;
      default: return <Home />;
    }
  };

  return (
    <Layout>
        <div className="py-6">
            {renderPage()}
        </div>
    </Layout>
  );
};

const App = () => {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
};

export default App;