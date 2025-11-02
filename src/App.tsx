import "./App.css";
import {
  BrowserRouter as Router,
  Route,
  Routes,
} from "react-router-dom";
import Marketplace from "./marketplace/MarketplaceScreenComponent.tsx";

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/users/hrms" element={<Marketplace />} />
      </Routes>
    </Router>
  );
}

export default App;
