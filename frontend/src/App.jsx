import { useEffect } from 'react';
import { useDispatch } from 'react-redux';
import { Routes, Route, Navigate } from 'react-router-dom';
import { fetchMe } from './features/auth/authSlice';

import LoginPage from './features/auth/LoginPage';
import RegisterPage from './features/auth/RegisterPage';
import AppLayout from './layouts/AppLayout';
import ProtectedRoute from './routes/ProtectedRoute';
import UnauthorizedPage from './routes/UnauthorizedPage';

import DashboardPage from './features/dashboard/DashboardPage';
import StudentsListPage from './features/students/StudentsListPage';
import StudentDetailPage from './features/students/StudentDetailPage';
import TeachersListPage from './features/teachers/TeachersListPage';
import CoursesListPage from './features/courses/CoursesListPage';
import CourseDetailPage from './features/courses/CourseDetailPage';
import FeesAdminPage from './features/fees/FeesAdminPage';
import MyAttendancePage from './features/attendance/MyAttendancePage';
import MyGradesPage from './features/grades/MyGradesPage';
import MyFeesPage from './features/fees/MyFeesPage';

function App() {
  const dispatch = useDispatch();

  // On app load, check if a valid session cookie already exists.
  useEffect(() => {
    dispatch(fetchMe());
  }, [dispatch]);

  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route path="/unauthorized" element={<UnauthorizedPage />} />

      <Route
        element={
          <ProtectedRoute>
            <AppLayout />
          </ProtectedRoute>
        }
      >
        <Route path="/dashboard" element={<DashboardPage />} />

        {/* Admin-only */}
        <Route
          path="/students"
          element={
            <ProtectedRoute allowedRoles={['ADMIN']}>
              <StudentsListPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/students/:id"
          element={
            <ProtectedRoute allowedRoles={['ADMIN']}>
              <StudentDetailPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/teachers"
          element={
            <ProtectedRoute allowedRoles={['ADMIN']}>
              <TeachersListPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/fees"
          element={
            <ProtectedRoute allowedRoles={['ADMIN']}>
              <FeesAdminPage />
            </ProtectedRoute>
          }
        />

        {/* Shared: admin + teacher + student can all browse courses (server scopes data) */}
        <Route
          path="/courses"
          element={
            <ProtectedRoute allowedRoles={['ADMIN', 'TEACHER', 'STUDENT']}>
              <CoursesListPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/courses/:id"
          element={
            <ProtectedRoute allowedRoles={['ADMIN', 'TEACHER', 'STUDENT']}>
              <CourseDetailPage />
            </ProtectedRoute>
          }
        />

        {/* Teacher routes reuse the course detail tabs, so no separate attendance/grades route needed */}

        {/* Student-only */}
        <Route
          path="/my-attendance"
          element={
            <ProtectedRoute allowedRoles={['STUDENT']}>
              <MyAttendancePage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/my-grades"
          element={
            <ProtectedRoute allowedRoles={['STUDENT']}>
              <MyGradesPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/my-fees"
          element={
            <ProtectedRoute allowedRoles={['STUDENT']}>
              <MyFeesPage />
            </ProtectedRoute>
          }
        />
      </Route>

      <Route path="/" element={<Navigate to="/dashboard" replace />} />
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
}

export default App;
