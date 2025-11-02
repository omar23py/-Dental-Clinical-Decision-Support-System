import { useState } from 'react';
import DentalDecisionSupport from "./DentalDecisionSupport.jsx";
import RxClassExplorer from "./RxClassExplorer.jsx";
import Navigation from "./Navigation.jsx";

function App() {
  const [currentPage, setCurrentPage] = useState('decision-support');

  return (
    <div className="min-h-screen">
      <Navigation currentPage={currentPage} setCurrentPage={setCurrentPage} />
      
      {/* Content with top padding to account for fixed navigation */}
      <div className="pt-24">
        {currentPage === 'decision-support' && <DentalDecisionSupport />}
        {currentPage === 'rxclass' && <RxClassExplorer />}
      </div>
    </div>
  );
}

export default App;
