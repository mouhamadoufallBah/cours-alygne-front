import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { Route, Routes, BrowserRouter } from 'react-router'
import { Toaster } from '@/components/ui/sonner'

import './index.css'

import Home from './pages/Home'
import CourseDetail from './pages/students/CourseDetail'
import LessonDetail from './pages/students/LessonDetail'
import StudentLivesPage from './pages/students/StudentLivesPage'
import { AuthProvider } from './contexts/AuthContext'
import EnrollCourse from './pages/students/EnrollCourse'
import StudentDashboard from './pages/students/StudentDashboard'
import TeacherLayout from './components/layouts/TeacherLayout'
import TeacherDashboard from './pages/teachers/TeacherDashboard'
import TeacherLivesPage from './pages/teachers/TeacherLivesPage'
import TeacherLiveRoom from './pages/teachers/TeacherLiveRoom'
import GuestLiveRoom from './pages/students/GuestLiveRoom'
import Register from './pages/auth/Register'
import Login from './pages/auth/Login'
import ProtectedRoute from './pages/auth/ProtectedRoute'
import ProfilePage from './pages/auth/ProfilePage'
import StudentLayout from './components/layouts/StudentLayout'
import CreateCourseForm from './pages/teachers/CreateCourseForm'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <Toaster position="top-right" richColors />

        <Routes>
          <Route path="/register" element={<Register />} />
          <Route path="/login" element={<Login />} />

          <Route path="/" element={<StudentLayout />}>
            <Route index element={<Home />} />
            <Route path="courses/:id" element={<CourseDetail />} />
            <Route path="courses/:id/enroll" element={<EnrollCourse />} />
          </Route>

          <Route element={<ProtectedRoute allowedRoles={['learner', 'student', 'admin']} />}>
            <Route path="/student" element={<StudentLayout />}>
              <Route index element={<StudentDashboard />} />
              <Route path="lives" element={<StudentLivesPage />} />
              <Route path="courses/:id" element={<CourseDetail />} />
              <Route path="courses/:id/lessons/:lessonId" element={<LessonDetail />} />
              <Route path="profile" element={<ProfilePage />} />
            </Route>
          </Route>

          <Route element={<ProtectedRoute allowedRoles={['teacher', 'admin']} />}>
            <Route path="/teacher" element={<TeacherLayout />}>
              <Route index element={<TeacherDashboard />} />
              <Route path="courses/create" element={<CreateCourseForm />} />
              <Route path="lives" element={<TeacherLivesPage />} />
              <Route path="profile" element={<ProfilePage />} />
            </Route>
          </Route>

          <Route element={<ProtectedRoute allowedRoles={['teacher', 'admin']} />}>
            <Route path="/teacher/lives/:sessionId/room" element={<TeacherLiveRoom />} />
          </Route>

          <Route path="/live/:slug" element={<GuestLiveRoom />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  </StrictMode>
)