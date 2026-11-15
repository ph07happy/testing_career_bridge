import React from 'react';
import { Outlet } from 'react-router-dom';
import Navbar from '../components/Navbar/Navbar';
import Footer from '../components/Footer/Footer';
import LogoTransition from '../components/LogoTransition/LogoTransition';
import AuthPopup from '../components/AuthPopup/AuthPopup';

export const PublicLayout = () => {
  return (
    <div className="site-wrapper">
      <LogoTransition />
      <Navbar />
      <main className="site-main" id="main-content">
        <Outlet />
      </main>
      <Footer />
      <AuthPopup />
    </div>
  );
};

export default PublicLayout;
