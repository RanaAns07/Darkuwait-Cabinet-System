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
        <Form.Group as={Row} className="mb-3" controlId="formPlaintextPassword">
          <Form.Label column sm="5">
            Width
          </Form.Label>
          <Col sm="5">
            <Form.Control
              type="number"
              value={width}
              width="10px"
              onChange={(e) => {
                setWidth(Number(e.target.value));
              }}
            />
          </Col>
        </Form.Group>

        <Form.Group as={Row} className="mb-3" controlId="formPlaintextPassword">
          <Form.Label column sm="5">
            Height
          </Form.Label>
          <Col sm="5">
            <Form.Control
              type="number"
              value={height}
              width="10px"
              onChange={(e) => {
                setHeight(Number(e.target.value));
              }}
            />
          </Col>
        </Form.Group>

        <Form.Group as={Row} className="mb-3" controlId="formPlaintextPassword">
          <Form.Label column sm="5">
            Depth
          </Form.Label>
          <Col sm="5">
            <Form.Control
              type="number"
              value={depth}
              width="10px"
              onChange={(e) => {
                setDepth(Number(e.target.value));
              }}
            />
          </Col>
        </Form.Group>

        <Form.Group as={Row} className="mb-3" controlId="formPlaintextPassword">
          <Form.Label column sm="5">
            Color
          </Form.Label>
          <Col sm="5">
            <Form.Control
              type="color"
              id="Color"
              defaultValue="#563d7c"
              title="Choose your color"
            />
          </Col>
        </Form.Group>

        <Form.Group as={Row} className="mb-3" controlId="formPlaintextPassword">
          <Form.Label column sm="5">
            Material
          </Form.Label>
          <Col sm="5">
            <Form.Select aria-label="Material">
              <option>Select a material</option>
              <option value="1">Wood</option>
              <option value="2">Metal</option>
              <option value="3">Plastic</option>
            </Form.Select>
          </Col>
        </Form.Group>

        {/* <Form.Group as={Row} className="mb-3" controlId="formPlaintextEmail">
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
