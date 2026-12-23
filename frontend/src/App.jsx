import { useEffect } from 'react';
import { Link, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Home as HomeIcon } from 'lucide-react';
import PublicLayout from './layouts/PublicLayout.jsx';
import StudentLayout from './layouts/StudentLayout.jsx';
import AdminLayout from './layouts/AdminLayout.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';

import Home from './pages/Home.jsx';
import About from './pages/About.jsx';
import Courses from './pages/Courses.jsx';
import CourseDetail from './pages/CourseDetail.jsx';
import Schedule from './pages/Schedule.jsx';
import Gallery from './pages/Gallery.jsx';
import Contact from './pages/Contact.jsx';
import Login from './pages/Login.jsx';
import Register from './pages/Register.jsx';

import Overview from './student/Overview.jsx';
import MyCourses from './student/MyCourses.jsx';
import StudentClasses from './student/Classes.jsx';
import PaymentPage from './student/PaymentPage.jsx';
import Profile from './student/Profile.jsx';
import Notifications from './student/Notifications.jsx';

import AdminLogin from './admin/AdminLogin.jsx';
import Dashboard from './admin/Dashboard.jsx';
import StudentsAdmin from './admin/StudentsAdmin.jsx';
import CoursesAdmin from './admin/CoursesAdmin.jsx';
import RegistrationsAdmin from './admin/RegistrationsAdmin.jsx';
import PaymentsAdmin from './admin/PaymentsAdmin.jsx';
import ClassesAdmin from './admin/ClassesAdmin.jsx';
import QrAdmin from './admin/QrAdmin.jsx';
import GalleryAdmin from './admin/GalleryAdmin.jsx';
import ContactsAdmin from './admin/ContactsAdmin.jsx';
import SettingsAdmin from './admin/SettingsAdmin.jsx';
import AdminProfile from './admin/AdminProfile.jsx';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);
  return null;
}

function NotFound() {
  return (
    <div className="grid min-h-[60vh] place-items-center px-5 py-20 text-center">
      <div>
        <p className="font-display text-7xl font-black text-electric-500/30">404</p>
        <h1 className="mt-2 text-2xl font-bold">Page not found</h1>
        <p className="mt-2 max-w-sm text-sm text-slate-400">The page you are looking for does not exist or was moved. Head back to the academy home page.</p>
        <Link to="/" className="btn-primary mt-6"><HomeIcon size={16} /> Back to Home</Link>
      </div>
    </div>
  );
}

export default function App() {
  const location = useLocation();
  return (
    <>
      <ScrollToTop />
      <AnimatePresence mode="wait">
        <motion.div key={location.pathname} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }}>
          <Routes location={location}>
            {/* Standalone auth pages */}
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/admin/login" element={<AdminLogin />} />

            {/* Public website */}
            <Route element={<PublicLayout />}>
              <Route path="/" element={<Home />} />
              <Route path="/about" element={<About />} />
              <Route path="/courses" element={<Courses />} />
              <Route path="/courses/:slug" element={<CourseDetail />} />
              <Route path="/schedule" element={<Schedule />} />
              <Route path="/gallery" element={<Gallery />} />
              <Route path="/contact" element={<Contact />} />
              <Route path="*" element={<NotFound />} />
            </Route>

            {/* Student dashboard */}
            <Route path="/student" element={<ProtectedRoute role="student"><StudentLayout /></ProtectedRoute>}>
              <Route index element={<Overview />} />
              <Route path="courses" element={<MyCourses />} />
              <Route path="classes" element={<StudentClasses />} />
              <Route path="payment/:registrationId" element={<PaymentPage />} />
              <Route path="notifications" element={<Notifications />} />
              <Route path="profile" element={<Profile />} />
            </Route>

            {/* Admin dashboard */}
            <Route path="/admin" element={<ProtectedRoute role="admin"><AdminLayout /></ProtectedRoute>}>
              <Route index element={<Dashboard />} />
              <Route path="students" element={<StudentsAdmin />} />
              <Route path="courses" element={<CoursesAdmin />} />
              <Route path="registrations" element={<RegistrationsAdmin />} />
              <Route path="payments" element={<PaymentsAdmin />} />
              <Route path="classes" element={<ClassesAdmin />} />
              <Route path="qr" element={<QrAdmin />} />
              <Route path="gallery" element={<GalleryAdmin />} />
              <Route path="messages" element={<ContactsAdmin />} />
              <Route path="settings" element={<SettingsAdmin />} />
              <Route path="profile" element={<AdminProfile />} />
              <Route path="notifications" element={<Navigate to="/admin" replace />} />
            </Route>
          </Routes>
        </motion.div>
      </AnimatePresence>
    </>
  );
}
