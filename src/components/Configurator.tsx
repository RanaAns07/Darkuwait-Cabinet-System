import { Col, Form, Row } from "react-bootstrap";
import { FrameMaterial, useProductStore } from "../store";
import { useState } from "react";

const availableColors = [
  "#151515",
  "#f0f0f0",
  "#f01515",
  "#15f015",
  "#1515f0",
  "#964B00",
];
// const availableMaterials: DoorMaterial[] = ["Fabric", "Leather"];
const availableFrames: FrameMaterial[] = ["Wood", "Metal"];
export function Configurator() {
  const color = useProductStore((select) => select.color);
  const setColor = useProductStore((select) => select.setColor);
  const doorMaterial = useProductStore((select) => select.doorMaterial);
  const setDoorMaterial = useProductStore((select) => select.setDoorMaterial);
  const frameMaterial = useProductStore((select) => select.frameMaterial);
  const setFrameMaterial = useProductStore((select) => select.setFrameMaterial);
  const handleMaterial = useProductStore((select) => select.handleMaterial);
  const setHandleMaterial = useProductStore((select) => select.setHandleMaterial);
  const width = useProductStore((select) => select.width);
  const setWidth = useProductStore((select) => select.setWidth);
  const height = useProductStore((select) => select.height);
  const setHeight = useProductStore((select) => select.setHeight);
  const depth = useProductStore((select) => select.depth);
  const setDepth = useProductStore((select) => select.setDepth);
  const price = useProductStore((select) => select.price);
  const [selectedFrameMaterial, setSelectedFrameMaterial] = useState("");
  const [selectedDoorMaterial, setSelectedDoorMaterial] = useState("");
  const [selectedHandleMaterial, setSelectedHandleMaterial] = useState("");
  return (
    <div className="overlay">
      <Form>
        <div className="mb-3 d-flex align-items-center p-3">
          <label
            htmlFor="formPlaintextWidth"
            className="me-3"
            style={{ flex: "0 0 40%" }}
          >
            Width: {width}cm
          </label>
          <div style={{ flex: "0 0 50%" }}>
            <input
              id="formPlaintextWidth"
              type="range"
              step={5}
              min={80}
              max={120}
              className="form-control"
              value={width}
              onChange={(e) => {
                setWidth(Number(e.target.value));
              }}
            />
          </div>
        </div>

        <div className="mb-3 d-flex align-items-center p-3">
          <label
            htmlFor="formPlaintextWidth"
            className="me-3"
            style={{ flex: "0 0 40%" }}
          >
            Height: {height}cm
          </label>
          <div style={{ flex: "0 0 50%" }}>
            <input
              id="formPlaintextWidth"
              type="range"
              step={5}
              min={220}
              max={260}
              className="form-control"
              value={height}
              onChange={(e) => {
                setHeight(Number(e.target.value));
              }}
            />
          </div>
        </div>

        <div className="mb-3 d-flex align-items-center p-3">
          <label
            htmlFor="formPlaintextWidth"
            className="me-3"
            style={{ flex: "0 0 40%" }}
          >
            Depth: {depth}cm
          </label>
          <div style={{ flex: "0 0 50%" }}>
            <input
              id="formPlaintextWidth"
              type="range"
              step={5}
              min={50}
              max={70}
              className="form-control"
              value={depth}
              onChange={(e) => {
                setDepth(Number(e.target.value));
              }}
            />
          </div>
        </div>


        <div className="mb-3 d-flex align-items-center p-3">
          <label
            htmlFor="formPlaintextWidth"
            className="me-3"
            style={{ flex: "0 0 40%" }}
          >
            Frame
          </label>
          <img
            src={"/Wood/Wood005_2K_Color.jpg"}
            className={selectedFrameMaterial === "Wood" ? 'buttonColor buttonColorSelected' : 'buttonColor'}
            width={30}
            onClick={() => {
              setSelectedFrameMaterial("Wood");
              setFrameMaterial("Wood");
            }}
          />
          <img
            src={"/FabricPlain/FabricPlainGreyFlat015_REFL_1K.jpg"}
            className={selectedFrameMaterial === "Metal" ? 'buttonColor buttonColorSelected' : 'buttonColor'}
            width={30}
            onClick={() => {
              setSelectedFrameMaterial("Metal");
              setFrameMaterial("Metal");
            }}
          />
          <img
            src={"/FabricLeather/FabricLeatherBuffaloRustic001_COL_VAR1_1K_mono_my.jpg"}
            className={selectedFrameMaterial === "Leather" ? 'buttonColor buttonColorSelected' : 'buttonColor'}
            width={30}
            onClick={() => {
              setSelectedFrameMaterial("Leather");
              setFrameMaterial("Leather");
            }}
          />
          
          <img
            src={"/FabricPlain/FabricPlainGreyFlat015_COL_1K.jpg"}
            className={selectedFrameMaterial === "Fabric" ? 'buttonColor buttonColorSelected' : 'buttonColor'}
            width={30}
            onClick={() => {
              setSelectedFrameMaterial("Fabric");
              setFrameMaterial("Fabric");
            }}
          />
        </div>

        <div className="mb-3 d-flex align-items-center p-3">
          <label
            htmlFor="formPlaintextWidth"
            className="me-3"
            style={{ flex: "0 0 40%" }}
          >
            Door
          </label>
          <img
            src={"/Wood/Wood005_2K_Color.jpg"}
            className={selectedDoorMaterial === "Wood" ? 'buttonColor buttonColorSelected' : 'buttonColor'}
            width={30}
            onClick={() => {
              setSelectedDoorMaterial("Wood");
              setDoorMaterial("Wood");
            }}
          />
          <img
            src={"/FabricPlain/FabricPlainGreyFlat015_REFL_1K.jpg"}
            className={selectedDoorMaterial === "Metal" ? 'buttonColor buttonColorSelected' : 'buttonColor'}
            width={30}
            onClick={() => {
              setSelectedDoorMaterial("Metal");
              setDoorMaterial("Metal");
            }}
          />
          <img
            src={"/FabricLeather/FabricLeatherBuffaloRustic001_COL_VAR1_1K_mono_my.jpg"}
            className={selectedDoorMaterial === "Leather" ? 'buttonColor buttonColorSelected' : 'buttonColor'}
            width={30}
            onClick={() => {
              setSelectedDoorMaterial("Leather");
              setDoorMaterial("Leather");
            }}
          />
          <img
            src={"/FabricPlain/FabricPlainGreyFlat015_COL_1K.jpg"}
            className={selectedDoorMaterial === "Fabric" ? 'buttonColor buttonColorSelected' : 'buttonColor'}
            width={30}
            onClick={() => {
              setSelectedDoorMaterial("Fabric");
              setDoorMaterial("Fabric");
            }}
          />
        </div>

        <div className="mb-3 d-flex align-items-center p-3">
          <label
            htmlFor="formPlaintextWidth"
            className="me-3"
            style={{ flex: "0 0 40%" }}
          >
            Handle
          </label>
          <img
            src={"/Wood/Wood005_2K_Color.jpg"}
            className={selectedHandleMaterial === "Wood" ? 'buttonColor buttonColorSelected' : 'buttonColor'}
            width={30}
            onClick={() => {
              setSelectedHandleMaterial("Wood");
              setHandleMaterial("Wood");
            }}
          />
          <img
            src={"/FabricPlain/FabricPlainGreyFlat015_REFL_1K.jpg"}
            className={selectedHandleMaterial === "Metal" ? 'buttonColor buttonColorSelected' : 'buttonColor'}
            width={30}
            onClick={() => {
              setSelectedHandleMaterial("Metal");
              setHandleMaterial("Metal");
            }}
          />
          <img
            src={"/FabricLeather/FabricLeatherBuffaloRustic001_COL_VAR1_1K_mono_my.jpg"}
            className={selectedHandleMaterial === "Leather" ? 'buttonColor buttonColorSelected' : 'buttonColor'}
            width={30}
            onClick={() => {
              setSelectedHandleMaterial("Leather");
              setHandleMaterial("Leather");
            }}
          />
          <img
            src={"/FabricPlain/FabricPlainGreyFlat015_COL_1K.jpg"}
            className={selectedHandleMaterial === "Fabric" ? 'buttonColor buttonColorSelected' : 'buttonColor'}
            width={30}
            onClick={() => {
              setSelectedHandleMaterial("Fabric");
              setHandleMaterial("Fabric");
            }}
          />
        </div>


        {/* 
        <div className="mb-3 d-flex align-items-center p-3">
          <label
            htmlFor="formPlaintextWidth"
            className="me-3"
            style={{ flex: "0 0 40%" }}
          >
            Frame Material
          </label>
          <div style={{ flex: "0 0 50%" }}>
            <input
              id="material"
              type="file"
              className="form-control"
              value={frameMaterial}
              onChange={(e) => { 
                setFrameMaterial(e.target.value);
              }}
            />
          </div>
        </div>

        <div className="mb-3 d-flex align-items-center p-3">
          <label
            htmlFor="formPlaintextWidth"
            className="me-3"
            style={{ flex: "0 0 40%" }}
          >
            Door Material
          </label>
          <div style={{ flex: "0 0 50%" }}>
            <input
              id="material"
              type="file"
              className="form-control"
              value={doorMaterial}
              onChange={(e) => {
                setDoorMaterial(e.target.value);             
               }}
            />
          </div>
        </div>

        <div className="mb-3 d-flex align-items-center p-3">
          <label
            htmlFor="formPlaintextWidth"
            className="me-3"
            style={{ flex: "0 0 40%" }}
          >
            Handle Material
          </label>
          <div style={{ flex: "0 0 50%" }}>
            <input
              id="material"
              type="file"
              className="form-control"
              value={handleMaterial}
              onChange={(e) => {
                console.log(e.target.value)
                setHandleMaterial(e.target.value);             
              }}
            />
          </div>
        </div> */}

      </Form>
    </div>
  );
}
