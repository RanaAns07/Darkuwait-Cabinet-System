import { Col, Form, Row } from "react-bootstrap";
import { useProductStore } from "../store";

import { MainMaterial, FrameMaterial } from "../store";

const availableColors = [
  "#151515",
  "#f0f0f0",
  "#f01515",
  "#15f015",
  "#1515f0",
  "#964B00",
];
const availableMaterials: MainMaterial[] = ["Fabric", "Leather"];
const availableFrames: FrameMaterial[] = ["Wood", "Metal"];

export function Configurator() {
  const color = useProductStore((select) => select.color);
  const setColor = useProductStore((select) => select.setColor);
  const mainMaterial = useProductStore((select) => select.mainMaterial);
  const setMainMaterial = useProductStore((select) => select.setMainMaterial);
  const frameMaterial = useProductStore((select) => select.frameMaterial);
  const setFrameMaterial = useProductStore((select) => select.setFrameMaterial);
  const width = useProductStore((select) => select.width);
  const setWidth = useProductStore((select) => select.setWidth);
  const height = useProductStore((select) => select.height);
  const setHeight = useProductStore((select) => select.setHeight);
  const depth = useProductStore((select) => select.depth);
  const setDepth = useProductStore((select) => select.setDepth);
  const price = useProductStore((select) => select.price);

  return (
    <div className="overlay">
      {/* <h3>Configure Cabinet</h3>
      <div>
        <h4>Width</h4>
        <input type="number" name="width" value={width} min={0} max={100} onChange={(e)=>{setWidth(Number(e.target.value))}} /> 
      </div>

      <div>
        <h4>Height</h4>
        <input type="number" name="Height" value={height} min={0} max={100}  onChange={(e)=>{setHeight(Number(e.target.value))}}/>
      </div>

      <div>
        <h4>Depth</h4>
        <input type="number" name="Depth" value={depth} min={0} max={100}  onChange={(e)=>{setDepth(Number(e.target.value))}}/>
      </div>

      <div>
        <h4>Color</h4>
        {availableColors.map((myColor) => <button
          className={color === myColor ? 'buttonColor buttonColorSelected' : 'buttonColor'}
          style={{ backgroundColor: myColor }}
          onClick={() => setColor(myColor)}
          key={myColor}
        />)}
      </div>
      <div>
        <h4>Main material</h4>
        {availableMaterials.map((myMaterial) =>
          <button
            className={mainMaterial === myMaterial ? 'buttonColor buttonColorSelected' : 'buttonColor'}
            onClick={() => setMainMaterial(myMaterial)}
            key={myMaterial}
          >
            {myMaterial}
          </button>)}
      </div>
      <div>
        <h4>Frame material</h4>
        {availableFrames.map((myMaterial) =>
          <button
            className={frameMaterial === myMaterial ? 'buttonColor buttonColorSelected' : 'buttonColor'}
            onClick={() => setFrameMaterial(myMaterial)}
            key={myMaterial}
          >
            {myMaterial}
          </button>)}
      </div>

      <div>
        <h4>Price</h4>
        <text  name="price"> {price}$ </text>
      </div> */}

      <Form>
        <div className="mb-3 d-flex align-items-center p-3">
          <label
            htmlFor="formPlaintextWidth"
            className="me-3"
            style={{ flex: "0 0 40%" }}
          >
            Width
          </label>
          <div style={{ flex: "0 0 50%" }}>
            <input
              id="formPlaintextWidth"
              type="number"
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
            Height
          </label>
          <div style={{ flex: "0 0 50%" }}>
            <input
              id="formPlaintextWidth"
              type="number"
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
            Depth
          </label>
          <div style={{ flex: "0 0 50%" }}>
            <input
              id="formPlaintextWidth"
              type="number"
              className="form-control"
              value={depth}
              onChange={(e) => {
                setDepth(Number(e.target.value));
              }}
            />
          </div>
        </div>

        <div className="mb-3 d-flex align-items-centerb p-3">
          <label
            htmlFor="materialSelect"
            className="me-3"
            style={{ flex: "0 0 40%" }}
          >
            Material
          </label>
          <div style={{ flex: "0 0 50%" }}>
            <select
              id="materialSelect"
              className="form-select"
              aria-label="Material"
            >
              <option>Select a material</option>
              <option value="1">Wood</option>
              <option value="2">Metal</option>
              <option value="3">Plastic</option>
            </select>
          </div>
        </div>

        {/* <Form.Group className="mb-3" controlId="formPlaintextEmail">
          <Form.Label column sm="5">
            Email
          </Form.Label>
          <Col sm="5">
            <Form.Control plaintext readOnly defaultValue="email@example.com" />
          </Col>
        </Form.Group> */}
      </Form>
    </div>
  );
}
