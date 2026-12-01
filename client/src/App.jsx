import { Routes, Route } from 'react-router-dom';
import Landing from './pages/Landing';
import Employee from './pages/Employee';
import Admin from './pages/Admin';

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/employee" element={<Employee />} />
      <Route path="/admin" element={<Admin />} />
    </Routes>
  );
}