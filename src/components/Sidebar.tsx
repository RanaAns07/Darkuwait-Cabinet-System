import { useGLTF } from "@react-three/drei";
import { useSideBarStore } from "../store/SideBarSlice";
import "./Sidebar.css";
import { letters } from "../config/letters";
import { useIndexStore } from "../store/indexSlice";
function Sidebar() {
  const selectedLan: string = useIndexStore((select: any) => select.selectedLan);
  const CABINET_ITEMS = useIndexStore((select: any) => select.CABINET_ITEMS);
  const RenderButtons: any = () => {
    console.log("CABIENETS:", CABINET_ITEMS);

    const setDraggedModel = useSideBarStore((select: any) => select.setDraggedModel);
    function handleMouseDonwn(event: any, id: string) {
      useGLTF.preload(CABINET_ITEMS.filter((item: any) => item.id === id).modelUrl);
      setDraggedModel(id);
    }
    return CABINET_ITEMS.map((item: any, index: any) => (
      <div className="cabinetItem  pt-4" key={index}>
        <div className="cabinetItemBody">
          <img
            src={item.thumbnailSrc}
            width="90%"
            onMouseDown={(event) => handleMouseDonwn(event, item.id)}
            onTouchStart={(event) => handleMouseDonwn(event, item.id)}
            className="cabbinetItemImg"
          />
        </div>
        <span className="descriptionTitle">
          {letters[selectedLan].Description}
        </span>
        <div className={`cabinetDescription ${selectedLan === "English" ? "" : "arabicStyle"}`}>
          <div className={selectedLan === "English" ? "" : "arabicStyle"}>
            {selectedLan === "Arabic" && '/'}<b>{item.childObjInfo.Shelf}</b><span>{letters[selectedLan].Shelve}</span>{selectedLan === "English" && '/'}
          </div>
          <div className={selectedLan === "English" ? "" : "arabicStyle"}>
            <b>{item.childObjInfo.Hanger}</b><span>{letters[selectedLan].Hanger}</span>
          </div>
        </div>
      </div>
    ));
  };
  return (
    <>
      <span className="sidebarRHeader ">{letters[selectedLan].EACH_MODEL_MATTERS}</span>
      {/* <div
        style={{
          boxShadow: "inset 0px 0px 2px 2px rgba(155, 152, 152, 0.6)",
          backgroundColor: "rgba(255, 255, 255, 0.616)",
          height: "60px",
          display: "flex",
          alignItems: "flex-end",
          justifyContent: "center",
        }}
      >
        <div
          style={{
            backgroundColor: "lightgrey",
            bottom: "0",
            color: "black",
            right: "0px",
            height: "37px",
            width: "95%",
            fontSize: "22px",
            textAlign: "center",
            borderRadius: "40px",
          }}
        >
          <span className="sidebarCabinetTitle">DAR CABINETS</span>
        </div>
      </div> */}
      <div className="cabinetItemContainer">
        <RenderButtons />
      </div>
    </>
  );
}

export default Sidebar;
