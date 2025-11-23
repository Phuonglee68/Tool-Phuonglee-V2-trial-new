import React, { createContext, useContext, useEffect, useState } from 'react';

type LicenseStatus = 'trial' | 'expired' | 'activated';

interface LicenseContextType {
  status: LicenseStatus;
  daysLeft: number;
  activate: (code: string) => boolean;
  showActivationModal: boolean;
  setShowActivationModal: (show: boolean) => void;
}

const LicenseContext = createContext<LicenseContextType | undefined>(undefined);

const TRIAL_DAYS = 5;
const VALID_CODES = [
  "PL-DEMO-7",
  "PL-1M-2025",
  "PL-3M-2025",
  "PL-1Y-2025",
];

export const LicenseProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [status, setStatus] = useState<LicenseStatus>('trial');
  const [daysLeft, setDaysLeft] = useState<number>(0);
  const [showActivationModal, setShowActivationModal] = useState(false);

  useEffect(() => {
    initializeLicense();
  }, []);

  const initializeLicense = () => {
    const now = Date.now();
    const storedStart = localStorage.getItem('pl_trial_start');
    const storedStatus = localStorage.getItem('pl_license_status') as LicenseStatus | null;

    // 1. Initialize if first time
    if (!storedStart) {
      localStorage.setItem('pl_trial_start', now.toString());
      localStorage.setItem('pl_trial_days', TRIAL_DAYS.toString());
      localStorage.setItem('pl_license_status', 'trial');
      setStatus('trial');
      setDaysLeft(TRIAL_DAYS);
      return;
    }

    // 2. Check Activated Status
    if (storedStatus === 'activated') {
      setStatus('activated');
      setDaysLeft(0);
      return;
    }

    // 3. Calculate Trial Expiry
    const trialDays = parseInt(localStorage.getItem('pl_trial_days') || '5', 10);
    const startTime = parseInt(storedStart, 10);
    const msPerDay = 1000 * 60 * 60 * 24;
    const daysUsed = (now - startTime) / msPerDay;
    const remaining = Math.max(0, Math.ceil(trialDays - daysUsed));

    setDaysLeft(remaining);

    if (daysUsed > trialDays) {
      localStorage.setItem('pl_license_status', 'expired');
      setStatus('expired');
    } else {
      // Still in trial, ensure status matches
      if (storedStatus !== 'trial') {
         localStorage.setItem('pl_license_status', 'trial');
      }
      setStatus('trial');
    }
  };

  const activate = (code: string): boolean => {
    const formattedCode = code.trim().toUpperCase();
    if (VALID_CODES.includes(formattedCode)) {
      localStorage.setItem('pl_license_status', 'activated');
      setStatus('activated');
      setShowActivationModal(false);
      return true;
    }
    return false;
  };

  return (
    <LicenseContext.Provider value={{ 
      status, 
      daysLeft, 
      activate, 
      showActivationModal, 
      setShowActivationModal 
    }}>
      {children}
    </LicenseContext.Provider>
  );
};

export const useLicense = () => {
  const context = useContext(LicenseContext);
  if (!context) {
    throw new Error('useLicense must be used within a LicenseProvider');
  }
  return context;
};