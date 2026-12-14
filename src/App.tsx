import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import Practice from './practice'
import Library from './library'
import About from './about'
import SubjectQuestions from './libsub'
import Login from './login'
import AddQuestion from './addquestion'
import RequireAuth from './components/RequiredAuth'

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Navigate to="/about" replace />} />
        <Route path="/about" element={<About />} />
        <Route path="/practice" element={<Practice />} />
        <Route path="/library" element={<Library />} />
        <Route path="/library/:subjectId" element={<SubjectQuestions />} />
        <Route path="/login" element={<Login />} />
        <Route
          path="/add-question"
          element={
            <RequireAuth>
              <AddQuestion />
            </RequireAuth>
          }
        />
      </Routes>
    </BrowserRouter>
  )
}

export default App