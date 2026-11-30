

import React, { useEffect } from 'react';
import { Outlet} from 'react-router-dom';
import Navbar from '../components/Navbar';

const MainLayout = () => {
  return (
    <div className="min-h-screen flex flex-col bg-dark-950 text-forge-text selection:bg-electric-500 selection:text-white">
      <Navbar />

      <main className="flex-1">
        <Outlet />
      </main>
    </div>
  );
};

export default MainLayout;
