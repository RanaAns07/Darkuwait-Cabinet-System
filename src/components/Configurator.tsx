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
export function Configurator() {
  const width = useProductStore((select) => select.width);
  const setWidth = useProductStore((select) => select.setWidth);
  const height = useProductStore((select) => select.height);
  const setHeight = useProductStore((select) => select.setHeight);
  const depth = useProductStore((select) => select.depth);
  const setDepth = useProductStore((select) => select.setDepth);
  const price = useProductStore((select) => select.price);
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
            {price.Frame}KD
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
            {price.Door}KD
          </div>
        </div>

        <div className="mb-3 d-flex align-items-center p-3">
          <label
            htmlFor="formPlaintextWidth"
            className="m-6"
            style={{ flex: "0 0 40%" }}
          >
            Handle Price:
          </label>
          <div style={{ flex: "0 0 50%" }}>
            {price.Handle}KD
          </div>
        </div>

        <div className="mb-3 d-flex align-items-center p-3">
          <label
            htmlFor="formPlaintextWidth"
            className="m-6"
            style={{ flex: "0 0 40%" }}
          >
            Drawer Price:
          </label>
          <div style={{ flex: "0 0 50%" }}>
            {price.Drawer}KD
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
            {price.Shelf}KD
          </div>
        </div>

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
        </div>

        <div className="mb-3 d-flex align-items-center p-3">
          <label
            htmlFor="formPlaintextWidth"
            className="m-6"
            style={{ flex: "0 0 40%" }}
          >
            Total Price:
          </label>
          <div style={{ flex: "0 0 50%" }}>
            <h4>{price.Frame + price.Door + price.Handle + price.Drawer + price.Shelf + price.Hang}KD</h4>
          </div>
        </div>
      </Form>
    </div>
  );
}
