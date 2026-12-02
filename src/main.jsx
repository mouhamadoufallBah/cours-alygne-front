import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import { Route, Routes, BrowserRouter } from 'react-router'
import Home from './pages/Home'
import CourseDetail from './pages/students/CourseDetail'
import LessonDetail from './pages/students/LessonDetail'
import { AuthProvider } from "./contexts/AuthContext";
import EnrollCourse from './pages/students/EnrollCourse'
import StudentDashboard from './pages/students/StudentDashboard'
import TeacherLayout from './components/layouts/TeacherLayout'
import TeacherDashboard from './pages/teachers/TeacherDashboard'
import TeacherLives from './pages/teachers/TeacherLives'
import TeacherLiveRoom from './pages/teachers/TeacherLiveRoom'
import GuestLiveRoom from './pages/students/GuestLiveRoom'
import Register from './pages/auth/Register'
import Login from './pages/auth/Login'
import ProtectedRoute from './pages/auth/ProtectedRoute'
import ProfilePage from './pages/auth/ProfilePage'
import StudentLayout from './components/layouts/StudentLayout'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/register" element={<Register />} />
          <Route path="/login" element={<Login />} />


          <Route path="/" element={<StudentLayout />}>
            <Route path="/" element={<Home />} />
            <Route path="/courses/:id" element={<CourseDetail />} />
            <Route path="/courses/:id/enroll" element={<EnrollCourse />} />
          </Route>

          <Route element={<ProtectedRoute allowedRoles={["learner", "student", "admin"]} />}>
            <Route path="/student" element={<StudentLayout />}>
              <Route path="/student" element={<StudentDashboard />} />
              <Route path="/student/courses/:id" element={<CourseDetail />} />
              <Route path="/student/courses/:id/lessons/:lessonId" element={<LessonDetail />} />
              <Route path="/student/profile" element={<ProfilePage />} />

            </Route>
          </Route>

          <Route element={<ProtectedRoute allowedRoles={["teacher", "admin"]} />}>
            <Route path="/teacher" element={<TeacherLayout />}>
              <Route index element={<TeacherDashboard />} />
              <Route path="lives" element={<TeacherLives />} />
              <Route path="/teacher/profile" element={<ProfilePage />} />

            </Route>
          </Route>

          <Route path="/teacher/lives/:sessionId/room" element={<TeacherLiveRoom />} />
          <Route path="/live/:slug" element={<GuestLiveRoom />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  </StrictMode>
)