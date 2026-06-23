import React from 'react'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import useAuthStore from '../store/auth.store'
import Navbar from '../components/layout/Navbar'
import TopNavbar from '../components/layout/TopNavbar'
import Footer from '../components/layout/Footer'
import LandingPage from '../pages/public/LandingPage'
import LoginPage from '../pages/public/LoginPage'
import RegisterPage from '../pages/public/RegisterPage'
import ForgotPasswordPage from '../pages/public/ForgotPasswordPage'
import ResetPasswordPage from '../pages/public/ResetPasswordPage'
import DashboardHub from '../pages/dashboard/DashboardHub'
import AIAssistantPage from '../pages/dashboard/AIAssistantPage'
import CreateToolPage from '../pages/dashboard/CreateToolPage'
import DeveloperToolsDashboard from '../pages/dashboard/DeveloperToolsDashboard'
import ProfileSettingsPage from '../pages/dashboard/ProfileSettingsPage'
import ToolAnalyticsPage from '../pages/dashboard/ToolAnalyticsPage'
import PublicRoute from './PublicRoute'
import MarketplacePage from '../pages/dashboard/MarketplacePage'
import ProtectedRoute from './ProtectedRoute'

function AppRouterContent() {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated)

  return (
    <div className="flex min-h-screen flex-col bg-slate-950">
      {/* Conditional Navigation: Authenticated vs Guest */}
      {isAuthenticated ? <TopNavbar /> : <Navbar />}

      {/* Main Content */}
      <main className="flex-1">
        <Routes>
          <Route
            path="/"
            element={
              <PublicRoute>
                <LandingPage />
              </PublicRoute>
            }
          />
          <Route
            path="/login"
            element={
              <PublicRoute>
                <LoginPage />
              </PublicRoute>
            }
          />
          <Route
            path="/register"
            element={
              <PublicRoute>
                <RegisterPage />
              </PublicRoute>
            }
          />
          <Route
            path="/forgot-password"
            element={
              <PublicRoute>
                <ForgotPasswordPage />
              </PublicRoute>
            }
          />
          <Route
            path="/reset-password"
            element={
              <PublicRoute>
                <ResetPasswordPage />
              </PublicRoute>
            }
          />
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <DashboardHub />
              </ProtectedRoute>
            }
          />
          <Route
            path="/ai-assistant"
            element={
              <ProtectedRoute>
                <AIAssistantPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/marketplace"
            element={
              <ProtectedRoute>
                <MarketplacePage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/profile"
            element={
              <ProtectedRoute>
                <ProfileSettingsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/tools"
            element={
              <ProtectedRoute>
                <DeveloperToolsDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/tools/:id/stats"
            element={
              <ProtectedRoute>
                <ToolAnalyticsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/tools/submit"
            element={
              <ProtectedRoute>
                <CreateToolPage />
              </ProtectedRoute>
            }
          />
        </Routes>
      </main>

      {/* Footer */}
      <Footer />
    </div>
  )
}

export default function AppRouter() {
  return (
    <BrowserRouter>
      <AppRouterContent />
    </BrowserRouter>
  )
}
