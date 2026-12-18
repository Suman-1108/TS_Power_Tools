import { MotionConfig } from 'framer-motion';
import { Toaster } from 'react-hot-toast';
import { BrowserRouter } from 'react-router-dom';
import { AuthProvider } from '@/contexts/AuthContext';
import { SiteSettingsProvider } from '@/contexts/SiteSettingsContext';
import { AppRoutes } from '@/routes/AppRoutes';

export function App() {
  return (
    <MotionConfig reducedMotion="user">
      <BrowserRouter>
        <AuthProvider>
          <SiteSettingsProvider>
            <AppRoutes />
            <Toaster
              position="top-right"
              toastOptions={{
                duration: 3800,
                style: {
                  background: '#05271D',
                  color: '#FFFFFF',
                  borderRadius: '12px',
                  fontSize: '13px',
                },
                success: {
                  iconTheme: { primary: '#43B02A', secondary: '#FFFFFF' },
                },
              }}
            />
          </SiteSettingsProvider>
        </AuthProvider>
      </BrowserRouter>
    </MotionConfig>
  );
}

export default App;
