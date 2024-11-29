import Accordion from "react-bootstrap/Accordion";
import { CABINET_ITEMS } from "../config/cabinetConfig";
import Image from "react-bootstrap/Image";
import { Preload, useGLTF } from "@react-three/drei";
import { useProductStore } from "../store";
import modern1 from "./../../public/thumbnails/cabinets/modern1.png";
function Sidebar() {
  const RenderButtons: any = () => {
    const setDraggedModel = useProductStore((select) => select.setDraggedModel);

    function handleMouseDonwn(event: any, id: string) {
      useGLTF.preload(`models/cabinets/${id}.glb`);
      setDraggedModel(id);
      console.log(id);
    }

    return CABINET_ITEMS.map((item) => (
      <div className="row mb-3" key={item.id}>
        <div className="mb-2">
          <b>Title:</b> {item.name}
        </div>
        <img
          src={`thumbnails/cabinets/${item.id}.png`}
          width="90%"
          onMouseDown={(event) => handleMouseDonwn(event, item.id)}
        />
      </div>
    ));
  };

  return (
    <>
      <Accordion data-bs-theme={"light"} defaultActiveKey="0">
        <Accordion.Item eventKey="0">
          <Accordion.Header>Cabinet models</Accordion.Header>
          <Accordion.Body>
            <RenderButtons />
          </Accordion.Body>
        </Accordion.Item>
      </Accordion>
    </>
  );
}

export default Sidebar;
