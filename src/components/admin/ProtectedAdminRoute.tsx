import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useStore } from '../../context/StoreContext';

export const ProtectedAdminRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { adminUser, adminAuthLoading } = useStore();
  const location = useLocation();

  if (adminAuthLoading) {
    return (
      <div className="min-h-screen bg-[#0D0D0E] text-white flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="h-8 w-8 rounded-full border-2 border-flame border-t-transparent animate-spin" />
          <p className="text-xs font-semibold uppercase tracking-widest text-muted">
            Verifying admin session...
          </p>
        </div>
      </div>
    );
  }

  if (!adminUser) {
    return <Navigate to="/admin/login" replace state={{ from: location.pathname }} />;
  }

  return <>{children}</>;
};
