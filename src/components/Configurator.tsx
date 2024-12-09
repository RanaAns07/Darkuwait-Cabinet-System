import { Col, Form, Row } from "react-bootstrap";
import { FrameMaterial, useProductStore } from "../store";
import { useState } from "react";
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
  // function computePrice(event: MouseEvent<HTMLButtonElement, MouseEvent>): void {
  //   throw new Error("Function not implemented.");
  // }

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
        <br />
        <div className="mb-3 d-flex align-items-center p-3">
          <label
            htmlFor="formPlaintextWidth"
            className="m-6"
            style={{ flex: "0 0 40%" }}
          >
            Frame Price:
          </label>
          <div style={{ flex: "0 0 50%" }}>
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
            style={{ flex: "0 0 40%" }}
          >
            Door Price:
          </label>
          <div style={{ flex: "0 0 50%" }}>
            {(computedPrice?.A?.prices?.doors || 0) +
              (computedPrice?.B?.prices?.doors || 0) +
              (computedPrice?.C?.prices?.doors || 0) +
              (computedPrice?.D?.prices?.doors || 0)}
            KD
          </div>
        </div>

        {/* <div className="mb-3 d-flex align-items-center p-3">
          <label
            htmlFor="formPlaintextWidth"
            className="m-6"
            style={{ flex: "0 0 40%" }}
          >
            Handle Price:
          </label>
          <div style={{ flex: "0 0 50%" }}>
            {(computedPrice?.A?.prices?.drawers || 0).handle + (computedPrice?.B?.prices?.drawers || 0).handle + (computedPrice?.C?.prices?.drawers || 0).handle + (computedPrice?.D?.prices?.drawers || 0).handle }KD
          </div>
        </div> */}

        <div className="mb-3 d-flex align-items-center p-3">
          <label
            htmlFor="formPlaintextWidth"
            className="m-6"
            style={{ flex: "0 0 40%" }}
          >
            Drawer Price:
          </label>
          <div style={{ flex: "0 0 50%" }}>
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
            style={{ flex: "0 0 40%" }}
          >
            Shelf Price:
          </label>
          <div style={{ flex: "0 0 50%" }}>
            {(computedPrice?.A?.prices?.shelves || 0) +
              (computedPrice?.B?.prices?.shelves || 0) +
              (computedPrice?.C?.prices?.shelves || 0) +
              (computedPrice?.D?.prices?.shelves || 0)}
            KD
          </div>
        </div>
        {/* 
        <div className="mb-3 d-flex align-items-center p-3">
          <label
            htmlFor="formPlaintextWidth"
            className="m-6"
            style={{ flex: "0 0 40%" }}
          >
            Hang Price:
          </label>
          <div style={{ flex: "0 0 50%" }}>
            {price.Hang}KD
          </div>
        </div> */}

        <div className="mb-3 d-flex align-items-center p-3">
          <label
            htmlFor="formPlaintextWidth"
            className="m-6"
            style={{ flex: "0 0 40%" }}
          >
            Total Price:
          </label>
          <div style={{ flex: "0 0 50%" }}>{computedPrice.total}KD</div>
        </div>

        <div className="mb-3 d-flex align-items-center p-3">
          <input
            type="button"
            className="m-10"
            style={{ flex: "0 0 80%" }}
            onClick={async () => {
              const predictedPrice = await getPrice(price);
              predictedPrice && setComputedPrice(predictedPrice);
            }}
            value={"Price Compute"}
          />
        </div>
      </Form>
    </div>
  );
}
