import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import ProducerDashboard from "./components/ProducerDashboard";
import ConsumerView from "./components/ConsumerView";

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<ProducerDashboard />} />
        <Route path="/p/:productId" element={<ConsumerView />} />
      </Routes>
    </Router>
  );
}

export default App;
