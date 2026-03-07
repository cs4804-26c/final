import { BrowserRouter, Routes, Route } from "react-router-dom";
import Dashboard from "./components/Dashboard";
import About from "./components/About";
import MatchExplorer from "./components/MatchExplorer";
import NavBar from "./components/NavBar";

function App() {
  return (
    <BrowserRouter>
      <div className="min-h-screen bg-gray-100">
        <NavBar />
        <div className="pt-16 px-8">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/about" element={<About />} />
            <Route path="/explorer" element={<MatchExplorer />} />
          </Routes>
        </div>
      </div>
    </BrowserRouter>
  );
}

export default App;