import { Col, Form, Row } from "react-bootstrap";
import { FrameMaterial, useProductStore } from "../store";
import { useEffect, useState } from "react";
import { getPrice } from "../api/priceApi";
const availableColors = [
  "#151515",
  "#f0f0f0",
  "#f01515",
  "#15f015",
  "#1515f0",
  "#964B00",
];
export function Configurator() {
  const width = useProductStore((select) => select.width);
  const setWidth = useProductStore((select) => select.setWidth);
  const height = useProductStore((select) => select.height);
  const setHeight = useProductStore((select) => select.setHeight);
  const depth = useProductStore((select) => select.depth);
  const setDepth = useProductStore((select) => select.setDepth);
  const price = useProductStore((select) => select.price);
  const isSelectedMaterial = useProductStore((select) => select.isSelectedMaterial);
  const [computedPrice, setComputedPrice]: any = useState({
    A: {
      prices: {
        doors: 0,
        frame: 0,
        shelves: 0,
        drawers: 0,
      },
      total: 0,
    },
    B: {
      prices: {
        doors: 0,
        frame: 0,
        shelves: 0,
        drawers: 0,
      },
      total: 0,
    },
    C: {
      prices: {
        doors: 0,
        frame: 0,
        shelves: 0,
        drawers: 0,
      },
      total: 0,
    },
    D: {
      prices: {
        doors: 0,
        frame: 0,
        shelves: 0,
        drawers: 0,
      },
      total: 0,
    },
    total: 0,
  });
  const fetchPrice = async () => {
    const predictedPrice = await getPrice(price);
    predictedPrice && setComputedPrice(predictedPrice);
  }

  useEffect(() => {
    fetchPrice();
  }, [isSelectedMaterial])

  return (
    <div>
      <div style={{ borderRadius: "20px" }} className="overlay1">
        <div style={{ display: "flex", justifyContent: "center" }}>
          <h4>EACH SIZE MATTERS</h4>
          {/* <img src="./image/logo/logo.png" height={"70px"} /> */}
        </div>
        <hr style={{ border: "2px solid #2c4d54" }} />
        <Form style={{ fontSize: "18px", color: "#2c4d54", fontWeight: "bold" }}>
          <div className="mb-3 d-flex align-items-center p-3">
            <label
              htmlFor="formPlaintextWidth"
              className="me-3"
              style={{ flex: "0 0 25%" }}
            >
              Width
            </label>
            <div style={{ flex: "0 0 50%" }}>
              <input
                id="formPlaintextWidth"
                type="range"
                step={5}
                min={80}
                max={120}
                className="range-slider"
                value={width}
                onChange={(e) => {
                  setWidth(Number(e.target.value));
                }}
              />
            </div>
            <span style={{ borderRadius: "10px", flex: "0 0 20%", backgroundColor: "white", marginLeft: "10px", display: "flex", justifyContent: 'center' }}>{width}</span>
          </div>

          <div className="mb-3 d-flex align-items-center p-3">
            <label
              htmlFor="formPlaintextWidth"
              className="me-3"
              style={{ flex: "0 0 25%" }}
            >
              Height
            </label>
            <div style={{ flex: "0 0 50%" }}>
              <input
                id="formPlaintextWidth"
                type="range"
                step={5}
                min={220}
                max={260}
                className="range-slider"
                value={height}
                onChange={(e) => {
                  setHeight(Number(e.target.value));
                }}
              />
            </div><span style={{ borderRadius: "10px", flex: "0 0 20%", backgroundColor: "white", marginLeft: "10px", display: "flex", justifyContent: 'center' }}>{height}</span>
          </div>

          <div className="mb-3 d-flex align-items-center p-3">
            <label
              htmlFor="formPlaintextWidth"
              className="me-3"
              style={{ flex: "0 0 25%" }}
            >
              Depth
            </label>
            <div style={{ flex: "0 0 50%" }}>
              <input
                id="formPlaintextWidth"
                type="range"
                step={5}
                min={50}
                max={70}
                className="range-slider"
                value={depth}
                onChange={(e) => {
                  setDepth(Number(e.target.value));
                }}
              />
            </div><span style={{ borderRadius: "10px", flex: "0 0 20%", backgroundColor: "white", marginLeft: "10px", display: "flex", justifyContent: 'center' }}>{depth}</span>
          </div>
        </Form>
      </div>

      {/* <hr style={{ border: "1px solid #2c4d54" }} /> */}
      <div style={{ borderRadius: "20px", width: "300px", backgroundImage: "/image/logo/logo.png" }} className="overlay2" >

        <div style={{ display: "flex", justifyContent: "center" }}>
          <h4>EACH SIZE MATTERS</h4>
          {/* <img src="./image/logo/logo.png" height={"70px"} /> */}
        </div>
        <hr style={{ border: "2px solid #2c4d54" }} />
        <Form style={{ fontSize: "14px", color: "#2c4d54", fontWeight: "bold" }}>

          <div className="mb-3 d-flex align-items-center p-3">
            <label
              htmlFor="formPlaintextWidth"
              className="m-6"
              style={{ flex: "0 0 80%", fontSize: "18px" }}
            >
              Frame Price:
            </label>
            <div style={{ flex: "0 0 20%", fontSize: "20px" }}>
              {(computedPrice?.A?.prices?.frame || 0) +
                (computedPrice?.B?.prices?.frame || 0) +
                (computedPrice?.C?.prices?.frame || 0) +
                (computedPrice?.D?.prices?.frame || 0)}
              KD
            </div>
          </div>



          <div className="mb-3 d-flex align-items-center p-3">
            <label
              htmlFor="formPlaintextWidth"
              className="m-6"
              style={{ flex: "0 0 80%", fontSize: "18px" }}
            >
              Drawer Price:
            </label>
            <div style={{ flex: "0 0 20%", fontSize: "20px" }}>
              {(computedPrice?.A?.prices?.drawers || 0) +
                (computedPrice?.B?.prices?.drawers || 0) +
                (computedPrice?.C?.prices?.drawers || 0) +
                (computedPrice?.D?.prices?.drawers || 0)}
              KD
            </div>
          </div>

          <div className="mb-3 d-flex align-items-center p-3">
            <label
              htmlFor="formPlaintextWidth"
              className="m-6"
              style={{ flex: "0 0 80%", fontSize: "18px" }}
            >
              Shelf Price:
            </label>
            <div style={{ flex: "0 0 20%", fontSize: "20px" }}>
              {(computedPrice?.A?.prices?.shelves || 0) +
                (computedPrice?.B?.prices?.shelves || 0) +
                (computedPrice?.C?.prices?.shelves || 0) +
                (computedPrice?.D?.prices?.shelves || 0)}
              KD
            </div>
          </div>
          <div className="mb-3 d-flex align-items-center p-3">
            <label
              htmlFor="formPlaintextWidth"
              className="m-6"
              style={{ flex: "0 0 80%", fontSize: "18px" }}
            >
              Accessories Price:
            </label>
            <div style={{ flex: "0 0 20%", fontSize: "20px" }}>
              {(computedPrice?.A?.prices?.doors || 0) +
                (computedPrice?.B?.prices?.doors || 0) +
                (computedPrice?.C?.prices?.doors || 0) +
                (computedPrice?.D?.prices?.doors || 0)}
              KD
            </div>
          </div>
          <hr style={{ border: "1px solid #2c4d54" }} />
          <div className=" d-flex align-items-center p-3">
            <label
              htmlFor="formPlaintextWidth"
              className="m-6"
              style={{ flex: "0 0 80%", fontSize: "18px" }}
            >
              Total Price:
            </label>
            <div style={{ flex: "0 0 20%", fontSize: "20px" }}>{computedPrice.total}KD</div>
          </div>
        </Form>
      </div>
    </div >
  );
}
