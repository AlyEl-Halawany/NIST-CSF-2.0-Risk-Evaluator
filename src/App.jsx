import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { DataProvider, useData } from './context/DataContext';
import BusinessProfileSetup from './pages/BusinessProfileSetup';
import Dashboard from './pages/Dashboard';
import Evaluation from './pages/Evaluation';
import RiskReview from './pages/RiskReview';
import Assets from './pages/Assets';

import Login from './pages/Login';

const ProtectedRoute = ({ children }) => {
    const { user, isProfileComplete, loading } = useData();
    if (loading) return null;

    if (!user) return <Navigate to="/login" />;

    // If user is logged in but hasn't completed setup, and is trying to access other pages
    // they should be redirected to setup. But we need to allow access to setup itself.
    if (!isProfileComplete && window.location.pathname !== '/setup') {
        return <Navigate to="/setup" />;
    }

    // If user is logged in and setup is complete, and they try to access setup,
    // they should be redirected to dashboard
    if (isProfileComplete && window.location.pathname === '/setup') {
        return <Navigate to="/dashboard" />;
    }

    return children;
};

// Public Route (for Login) - if logged in, go to home
const PublicRoute = ({ children }) => {
    const { user } = useData();
    if (user) return <Navigate to="/" />;
    return children;
};

function AppRoutes() {
    const { user, isProfileComplete, loading } = useData();

    if (loading) return null;

    return (
        <BrowserRouter>
            <Routes>
                <Route path="/login" element={
                    <PublicRoute>
                        <Login />
                    </PublicRoute>
                } />

                <Route path="/setup" element={
                    <ProtectedRoute>
                        <BusinessProfileSetup />
                    </ProtectedRoute>
                } />

                <Route path="/assets" element={
                    <ProtectedRoute>
                        <Assets />
                    </ProtectedRoute>
                } />

                {/* Root Redirect Logic */}
                <Route path="/" element={
                    !user ? <Navigate to="/login" /> :
                        !isProfileComplete ? <Navigate to="/setup" /> :
                            <Navigate to="/dashboard" />
                } />

                <Route
                    path="/dashboard"
                    element={
                        <ProtectedRoute>
                            <Dashboard />
                        </ProtectedRoute>
                    }
                />
                <Route
                    path="/evaluation"
                    element={
                        <ProtectedRoute>
                            <Evaluation />
                        </ProtectedRoute>
                    }
                />
                <Route
                    path="/risks"
                    element={
                        <ProtectedRoute>
                            <RiskReview />
                        </ProtectedRoute>
                    }
                />
            </Routes>
        </BrowserRouter>
    );
}

const App = () => (
    <DataProvider>
        <AppRoutes />
    </DataProvider>
);

export default App;
