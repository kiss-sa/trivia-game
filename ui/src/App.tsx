import { Routes, Route } from 'react-router-dom'
import Home from './pages/Home'
import BoardPage from './pages/Board'
import QuestionPage from './pages/Question'

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/board/:id" element={<BoardPage />} />
      <Route path="/board/:boardId/question/:questionId" element={<QuestionPage />} />
    </Routes>
  )
}
