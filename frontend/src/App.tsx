import { BrowserRouter, Routes, Route, NavLink } from 'react-router-dom';
import DecisionList from './pages/DecisionList';
import DecisionForm from './pages/DecisionForm';
import DecisionDetail from './pages/DecisionDetail';
import Analytics from './pages/Analytics';
import ImportDecision from './pages/ImportDecision';
import Settings from './pages/Settings';

function Nav() {
  const linkClass = ({ isActive }: { isActive: boolean }) =>
    `px-4 py-2 rounded text-sm font-medium transition-colors ${
      isActive
        ? 'bg-indigo-700 text-white'
        : 'text-indigo-100 hover:bg-indigo-600'
    }`;

  return (
    <nav className="bg-indigo-800 text-white px-6 py-3 flex items-center gap-1">
      <span className="font-bold text-lg mr-4 shrink-0">DIS</span>
      <NavLink to="/" end className={linkClass}>Decisions</NavLink>
      <NavLink to="/new" className={linkClass}>+ New</NavLink>
      <NavLink to="/import" className={linkClass}>Import MD</NavLink>
      <NavLink to="/analytics" className={linkClass}>Analytics</NavLink>
      <div className="ml-auto">
        <NavLink to="/settings" className={linkClass}>Settings</NavLink>
      </div>
    </nav>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <div className="min-h-screen bg-gray-50">
        <Nav />
        <main className="max-w-5xl mx-auto px-4 py-8">
          <Routes>
            <Route path="/" element={<DecisionList />} />
            <Route path="/new" element={<DecisionForm />} />
            <Route path="/edit/:id" element={<DecisionForm />} />
            <Route path="/decisions/:id" element={<DecisionDetail />} />
            <Route path="/analytics" element={<Analytics />} />
            <Route path="/import" element={<ImportDecision />} />
            <Route path="/settings" element={<Settings />} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  );
}
