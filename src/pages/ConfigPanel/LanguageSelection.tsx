import { useIndexStore } from "../../store/indexSlice";
import "./LanguageSelection.css";
const LanguageSelection = ({ isSelectedLan, setIsSelectedLan }: any) => {
  const setSelectedLan = useIndexStore((select) => select.setSelectedLan);
  function hadleClickLanBtn(arg0: string): void {
    setSelectedLan(arg0);
    setIsSelectedLan(true)
  }
  return (
    <>
      {isSelectedLan === false && (
        <div className="initailModalContainer">
          <div className="initailModal">
            <span className="initalModalTitle">SELECT YOUR LANGUAGE</span>
            <div className="initialModalBody">
              <div className={"flagContainer"}>
                <img src="/image/icon/saudiarabia.png" className="flagStyle" onClick={() => hadleClickLanBtn("Arabic")} />
                <span className="languageTitle">ARABIC</span>
              </div>
              <div className={"flagContainer"}>
                <img src="/image/icon/united-kingdom.png" className="flagStyle" onClick={() => hadleClickLanBtn("English")} />
                <span className="languageTitle">ENGLISH</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  )
};

export default LanguageSelection;
