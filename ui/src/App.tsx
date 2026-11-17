import { Routes, Route, useLocation, useNavigate } from 'react-router-dom'
import Home from './pages/Home'
import BoardPage from './pages/Board'
import QuestionPage from './pages/Question'
import PointsPage from './pages/Points'
import MusicPage from './pages/Music'
import SmartTenPage from './pages/SmartTen'
import StatusBar from './components/StatusBar'
import Button from './components/Button'
import appStyles from './App.module.css'

export default function App() {
  const location = useLocation()
  const navigate = useNavigate()
  const showStatusBar = location.pathname.startsWith('/board/') || location.pathname === '/smartten'
  const showBackButton = location.pathname !== '/'

  return (
    <>
      {showStatusBar && <StatusBar />}
      {showBackButton && (
        <div className={appStyles.backButton}>
          <Button onClick={() => navigate('/')}>Home</Button>
        </div>
      )}
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/board/:id" element={<BoardPage />} />
        <Route path="/board/:boardId/question/:questionId" element={<QuestionPage />} />
        <Route path="/points" element={<PointsPage />} />
        <Route path="/music" element={<MusicPage />} />
        <Route path="/smartten" element={<SmartTenPage />} />
      </Routes>
    </>
  )
}
