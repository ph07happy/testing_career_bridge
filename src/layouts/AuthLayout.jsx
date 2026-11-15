import React from 'react';
import { Outlet, Link } from 'react-router-dom';
import Navbar from '../components/Navbar/Navbar';
import Footer from '../components/Footer/Footer';
import LogoTransition from '../components/LogoTransition/LogoTransition';

export const AuthLayout = () => {
  return (
    <div className="auth-layout-root">
      <LogoTransition />
      <Navbar />
      <main className="auth-main-wrapper">
        <div className="container auth-centered-container">
          <Outlet />
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default AuthLayout;
