import React, { useState, useEffect, useRef } from 'react';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import { Sidebar } from '../components/Sidebar';
import { TopBar } from '../components/TopBar';
import { BottomTabBar } from '../components/BottomTabBar';
import { ErrorBoundary } from '../components/common/ErrorBoundary';
import { useAuth } from '../auth/AuthContext';
import { useToast } from '../components/ToastContext';

export const AppLayout = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { addToast } = useToast();

  const isMessagesPage =
    location.pathname.startsWith('/admin/messages') ||
    location.pathname.startsWith('/admin/message') ||
    location.pathname.startsWith('/surveyor/messages') ||
    location.pathname.startsWith('/customer/messages');

  return (
    <ErrorBoundary locationKey={location.pathname}>
      <div
        className={
          isMessagesPage
            ? 'h-screen max-h-screen overflow-hidden bg-[#D5DAE2] flex flex-col antialiased overflow-x-hidden'
            : 'min-h-screen bg-[#D5DAE2] flex flex-col antialiased overflow-x-hidden'
        }
      >
        <a href="#portal-main-content" className="skip-link">
          Skip to main content
        </a>
        {/* Sidebar: Slide-over drawer below 1024px / Fixed 260px on lg+ */}
        <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

        {/* Main Content Area */}
        <div
          className={`flex-1 flex flex-col lg:pl-[260px] min-w-0 w-full transition-all duration-300 ${
            isMessagesPage ? 'h-full max-h-screen overflow-hidden' : ''
          }`}
        >
          {/* Sticky Top Bar */}
          <TopBar onToggleSidebar={() => setSidebarOpen((prev) => !prev)} />

          {/* Dynamic Page Content */}
          <main
            id="portal-main-content"
            tabIndex="-1"
            className={
              isMessagesPage
                ? 'flex-1 min-h-0 p-2 sm:p-3 lg:p-3.5 max-w-7xl w-full mx-auto flex flex-col overflow-hidden'
                : 'flex-1 p-3.5 sm:p-5 lg:p-6 xl:p-8 max-w-7xl w-full mx-auto pb-24 md:pb-8'
            }
          >
            <ErrorBoundary key={location.pathname} locationKey={location.pathname}>
              <Outlet />
            </ErrorBoundary>
          </main>
        </div>

        {/* Mobile Bottom Tab Bar (visible below md) */}
        {!isMessagesPage && <BottomTabBar onOpenMore={() => setSidebarOpen(true)} />}
      </div>
    </ErrorBoundary>
  );
};
