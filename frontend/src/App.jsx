import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import Navbar          from './components/Navbar';
import ProtectedRoute  from './components/ProtectedRoute';
import Landing         from './pages/Landing';
import Login           from './pages/Login';
import Signup          from './pages/Signup';
import Dashboard       from './pages/Dashboard';
import TripDetails     from './pages/TripDetails';
import AddExpense      from './pages/AddExpense';

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Navbar />
        <Routes>
          <Route path="/"        element={<Landing />} />
          <Route path="/login"   element={<Login   />} />
          <Route path="/signup"  element={<Signup  />} />
          <Route path="/dashboard" element={
            <ProtectedRoute><Dashboard /></ProtectedRoute>
          }/>
          <Route path="/trips/:id" element={
            <ProtectedRoute><TripDetails /></ProtectedRoute>
          }/>
          <Route path="/trips/:id/add-expense" element={
            <ProtectedRoute><AddExpense /></ProtectedRoute>
          }/>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
