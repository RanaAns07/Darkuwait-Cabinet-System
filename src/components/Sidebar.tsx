import { CABINET_ITEMS } from "../config/cabinetConfig";
import { useGLTF } from "@react-three/drei";
import { useProductStore } from "../store";
function Sidebar() {
  const RenderButtons: any = () => {
    const setDraggedModel = useProductStore((select) => select.setDraggedModel);
    function handleMouseDonwn(event: any, id: string) {
      useGLTF.preload(`models/cabinets/${id}.glb`);
      setDraggedModel(id);
    }
    return CABINET_ITEMS.map((item, index) => (

      <div className="cabinetItem mb-2" key={index}>
        <div className="cabinetItemHeader"> <span style={{ fontSize: "20px" }}>{item.name}</span></div>
        <div className="cabinetItemBody"><img
          src={`thumbnails/cabinets/${item.id}.jpg`}
          width='90%'
          onMouseDown={(event) => handleMouseDonwn(event, item.id)}
          className="cabbinetItemImg"
        /></div>
        <div className="cabinetDescription">
          <div>Shelves: <b>{item.childObjInfo.shelves}</b></div>
          <div>Drawers: <b>{item.childObjInfo.drawers}</b></div>
          <div>Doors: <b>{item.childObjInfo.doors}</b></div>
        </div>
      </div>
      // <div className=" mb-3" key={item.id} style={{display:"flex", justifyContent:"center", width:"100%"}}>
      //   <div className="mb-2">
      //     <span style={{ fontSize: "18px", color: " #e6e6e6" }}>{item.name}</span>
      //   </div>
      //   <img
      //     src={`thumbnails/cabinets/${item.id}.jpg`}

      //     onMouseDown={(event) => handleMouseDonwn(event, item.id)}
      //     style={{ borderRadius: "8%", width:"90%" }}
      //   />
      // </div>
    ));
  };
  return (
    <div className="cabinetItemContainer">
      <span className="sidebarRHeader">DAR CABINETS</span>
      <RenderButtons />
    </div>
  );
}

export default Sidebar;
