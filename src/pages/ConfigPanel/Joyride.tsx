import { useState, useEffect } from "react";
import { useIndexStore } from "../../store/indexSlice";
import CustomTour from "../../components/CustomTour";
import "./LanguageSelection.css";

const Tour = ({ isSelectedLan, setIsSelectedLan }: any) => {
  const [showTour, setShowTour] = useState(false);
  const selectedLan = useIndexStore((state: any) => state.selectedLan);
  
  // Tour Step Status
  const [tourStepStatus, setTourStepStatus] = useState({
    cabinetSelected: false,
    cabinetPlaced: false,
    sizeAdjusted: false,
    materialSelected: false
  });

  // ✅ Tour automatisch starten wenn Sprache ausgewählt wurde
  useEffect(() => {
    if (isSelectedLan && selectedLan) {
      console.log("🎯 Language selected, starting tour automatically!");
      setTimeout(() => {
        setShowTour(true);
      }, 1000);
    }
  }, [isSelectedLan, selectedLan]);

  // Tour Event Listeners
  useEffect(() => {
    const handleCabinetSelected = () => {
      console.log("🎯 Tour Event: Cabinet Selected");
      setTourStepStatus(prev => ({ ...prev, cabinetSelected: true }));
    };

    const handleCabinetPlaced = () => {
      console.log("🎯 Tour Event: Cabinet Placed");
      setTourStepStatus(prev => ({ ...prev, cabinetPlaced: true }));
    };

    const handleSizeAdjusted = () => {
      console.log("🎯 Tour Event: Size Adjusted");
      setTourStepStatus(prev => ({ ...prev, sizeAdjusted: true }));
    };

    const handleMaterialSelected = () => {
      console.log("🎯 Tour Event: Material Selected");
      setTourStepStatus(prev => ({ ...prev, materialSelected: true }));
    };

    // Event Listeners hinzufügen
    window.addEventListener('tour:cabinetSelected', handleCabinetSelected);
    window.addEventListener('tour:cabinetPlaced', handleCabinetPlaced);
    window.addEventListener('tour:sizeAdjusted', handleSizeAdjusted);
    window.addEventListener('tour:materialSelected', handleMaterialSelected);

    return () => {
      window.removeEventListener('tour:cabinetSelected', handleCabinetSelected);
      window.removeEventListener('tour:cabinetPlaced', handleCabinetPlaced);
      window.removeEventListener('tour:sizeAdjusted', handleSizeAdjusted);
      window.removeEventListener('tour:materialSelected', handleMaterialSelected);
    };
  }, []);

  // Tour Complete Handler
  const handleTourComplete = () => {
    console.log("🎯 Tour Completed!");
    setShowTour(false);
    
    // Tour Status zurücksetzen
    setTourStepStatus({
      cabinetSelected: false,
      cabinetPlaced: false,
      sizeAdjusted: false,
      materialSelected: false
    });
  };

  return (
    <>
      {/* CUSTOM TOUR - Startet automatisch nach Sprachauswahl 
      <CustomTour 
        isOpen={showTour}
        onClose={handleTourComplete}
        selectedLan={selectedLan}
        stepStatus={tourStepStatus}
        onStepCompleted={(stepId) => {
          console.log(`🎯 Tour step completed: ${stepId}`);
        }}
      />*/}
    </>
  );
};

export default Tour;