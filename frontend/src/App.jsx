import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import Home from './pages/Home';
import District from './pages/District';
import Login from './pages/Login';
import PlaceDetails from './pages/PlaceDetails';
import Dashboard from './pages/admin/Dashboard';
import ProtectedRoute from './components/common/ProtectedRoute';
import FeedbackButton from './components/feedback/FeedbackButton';

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/places/:id" element={<PlaceDetails />} />
          <Route
            path="/admin"
            element={
              <ProtectedRoute adminOnly>
                <Dashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/countries/:countryCode/provinces/:provinceName/districts/:districtName"
            element={<District />}
          />
        </Routes>
        <FeedbackButton />
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
