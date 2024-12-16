import { Col, Form, Row } from "react-bootstrap";
import {
  MdClose,
  MdKeyboardDoubleArrowLeft,
  MdKeyboardDoubleArrowRight,
  MdOutlineClose,
} from "react-icons/md";
import { CiRuler } from "react-icons/ci";
import { FrameMaterial, useProductStore } from "../store";
import { useEffect, useState } from "react";
import { getPrice } from "../api/priceApi";
import "./Configurator.css";
// const availableColors = [
//   "#151515",
//   "#f0f0f0",
//   "#f01515",
//   "#15f015",
//   "#1515f0",
//   "#964B00",
// ];
export function Configurator({ isActive = false, onToggle = () => {} }) {
  const width = useProductStore((select) => select.width);
  const setWidth = useProductStore((select) => select.setWidth);
  const height = useProductStore((select) => select.height);
  const setHeight = useProductStore((select) => select.setHeight);
  const depth = useProductStore((select) => select.depth);
  const setDepth = useProductStore((select) => select.setDepth);
  const roomSize: any = useProductStore((select) => select.roomSize);
  const setRoomSize = useProductStore((select) => select.setRoomSize);
  const price = useProductStore((select) => select.price);
  const setGaps = useProductStore((select) => select.setGaps);
  const isClickRoom = useProductStore((select) => select.isClickRoom);
  const setIsClickRoom = useProductStore((select) => select.setIsClickRoom);
  const isSelectedMaterial = useProductStore(
    (select) => select.isSelectedMaterial
  );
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
  };

  useEffect(() => {
    fetchPrice();
  }, [isSelectedMaterial]);

  return (
    <>
      <div className="left-sidebar-container">
        {isActive ? (
          <>
            <div className="overlay1">
              <img
                className="m-0 p-0"
                src="./image/logo/logo.png"
                height={"25px"}
              />
              <div className="configTitle">EACH SIZE MATTERS</div>
              <MdKeyboardDoubleArrowLeft
                className="left-sidebar-toggle-icon"
                onClick={() => onToggle()}
                size={30}
              />
            </div>
            <div className="left-sidebar-container-body">
              <div className="overlay1">
                <Form
                  style={{
                    fontSize: "15px",
                    color: "black",
                    fontWeight: "bold",
                  }}
                >
                  <div className="d-flex align-items-center p-2">
                    <label
                      htmlFor="formPlaintextWidth"
                      className="me-3"
                      style={{ flex: "0 0 25%" }}
                    >
                      Width
                    </label>
                    <div style={{ flex: "0 0 40%" }}>
                      <input
                        id="formPlaintextWidth"
                        type="range"
                        step={5}
                        min={80}
                        max={120}
                        className="range-slider"
                        value={width * 100}
                        onChange={(e: any) => {
                          setWidth(Number(e.target.value / 100));
                        }}
                      />
                    </div>
                    <span
                      style={{
                        borderRadius: "10px",
                        flex: "0 0 20%",
                        backgroundColor: "white",
                        marginLeft: "10px",
                        display: "flex",
                        justifyContent: "center",
                      }}
                    >
                      {Math.floor(width * 100 + 0.5)}
                    </span>
                  </div>
                  <div className=" d-flex align-items-center p-2">
                    <label
                      htmlFor="formPlaintextWidth"
                      className="me-3"
                      style={{ flex: "0 0 25%" }}
                    >
                      Height
                    </label>
                    <div style={{ flex: "0 0 40%" }}>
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
                    </div>
                    <span
                      style={{
                        borderRadius: "10px",
                        flex: "0 0 20%",
                        backgroundColor: "white",
                        marginLeft: "10px",
                        display: "flex",
                        justifyContent: "center",
                      }}
                    >
                      {height}
                    </span>
                  </div>

                  <div className=" d-flex align-items-center p-2">
                    <label
                      htmlFor="formPlaintextWidth"
                      className="me-3"
                      style={{ flex: "0 0 25%" }}
                    >
                      Depth
                    </label>
                    <div style={{ flex: "0 0 40%" }}>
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
                    </div>
                    <span
                      style={{
                        borderRadius: "10px",
                        flex: "0 0 20%",
                        backgroundColor: "white",
                        marginLeft: "10px",
                        display: "flex",
                        justifyContent: "center",
                      }}
                    >
                      {depth}
                    </span>
                  </div>
                </Form>
              </div>
              <div className="overlay2">
                <div style={{ display: "flex", justifyContent: "center" }}>
                  <h4 style={{ fontSize: "18px", fontWeight: "bold" }}>
                    EACH PRICE MATTERS
                  </h4>
                </div>
                <hr style={{ border: "2px solid #2c4d54" }} />
                <Form
                  style={{
                    fontSize: "14px",
                    color: "black",
                    fontWeight: "bold",
                  }}
                >
                  <div className=" d-flex align-items-center p-2">
                    <label
                      htmlFor="formPlaintextWidth"
                      className="m-6"
                      style={{ flex: "0 0 70%", fontSize: "18px" }}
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
                  <div className=" d-flex align-items-center p-2">
                    <label
                      htmlFor="formPlaintextWidth"
                      className="m-6"
                      style={{ flex: "0 0 70%", fontSize: "18px" }}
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

                  <div className=" d-flex align-items-center p-2">
                    <label
                      htmlFor="formPlaintextWidth"
                      className="m-6"
                      style={{ flex: "0 0 70%", fontSize: "18px" }}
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
                  <div className=" d-flex align-items-center p-2">
                    <label
                      htmlFor="formPlaintextWidth"
                      className="m-6"
                      style={{ flex: "0 0 70%", fontSize: "18px" }}
                      placeholder=""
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
                  <div className=" d-flex align-items-center p-2">
                    <label
                      htmlFor="formPlaintextWidth"
                      className="m-6"
                      style={{ flex: "0 0 70%", fontSize: "18px" }}
                    >
                      Total Price:
                    </label>
                    <div style={{ flex: "0 0 20%", fontSize: "20px" }}>
                      {computedPrice.total}KD
                    </div>
                  </div>
                </Form>
              </div>
            </div>
          </>
        ) : (
          <div className={"toggle-container"}>
            <MdKeyboardDoubleArrowRight
              className={"left-sidebar-toggle-icon"}
              size={30}
              onClick={() => onToggle()}
            />
          </div>
        )}

        <div className={"toggle-container room-toggle"}>
          <CiRuler
            className={"left-sidebar-toggle-icon"}
            size={30}
            onClick={() => setIsClickRoom(!isClickRoom)}
          />
        </div>
      </div>
      {isClickRoom && (
        <div className="room-dimention-overlay">
          <div
            style={{
              display: "flex",
              justifyContent: "space-beetween",
              alignItems: "center",
            }}
          >
            <h4
              style={{
                fontSize: "18px",
                fontWeight: "bold",
                width: "100%",
                textAlign: "center",
              }}
            >
              ROOM DIMENTION
            </h4>
            <MdOutlineClose
              onClick={() => setIsClickRoom(false)}
              style={{
                cursor: "pointer",
              }}
              size={20}
            />
          </div>
          <hr style={{ border: "2px solid #2c4d54" }} />
          <Form
            style={{
              fontSize: "18px",
              color: "black",
              fontWeight: "bold",
            }}
          >
            <div className=" d-flex align-items-center p-2">
              <label
                htmlFor="formPlaintextWidth"
                className="me-3"
                style={{ flex: "0 0 25%" }}
              >
                Width
              </label>
              <div style={{ flex: "0 0 40%" }}>
                <input
                  id="formPlaintextWidth"
                  type="range"
                  step={5}
                  min={500}
                  max={700}
                  className="range-slider"
                  value={roomSize.width}
                  onChange={(e: any) => {
                    setRoomSize({ ...roomSize, width: e.target.value });
                    setGaps([
                      {
                        xmin: (-1 * e.target.value * 7.6) / 600 / 2,
                        xmax: (e.target.value * 7.6) / 600 / 2,
                      },
                    ]);
                  }}
                />
              </div>
              <span
                style={{
                  borderRadius: "10px",
                  flex: "0 0 20%",
                  backgroundColor: "white",
                  marginLeft: "10px",
                  display: "flex",
                  justifyContent: "center",
                }}
              >
                {roomSize.width}
              </span>
            </div>
            <div className=" d-flex align-items-center p-2">
              <label
                htmlFor="formPlaintextWidth"
                className="me-3"
                style={{ flex: "0 0 25%" }}
              >
                Height
              </label>
              <div style={{ flex: "0 0 40%" }}>
                <input
                  id="formPlaintextWidth"
                  type="range"
                  step={5}
                  min={270}
                  max={300}
                  className="range-slider"
                  value={roomSize.height}
                  onChange={(e: any) => {
                    setRoomSize({ ...roomSize, height: e.target.value });
                  }}
                />
              </div>
              <span
                style={{
                  borderRadius: "10px",
                  flex: "0 0 20%",
                  backgroundColor: "white",
                  marginLeft: "10px",
                  display: "flex",
                  justifyContent: "center",
                }}
              >
                {roomSize.height}
              </span>
            </div>
            <div className=" d-flex align-items-center p-2">
              <label
                htmlFor="formPlaintextWidth"
                className="me-3"
                style={{ flex: "0 0 25%" }}
              >
                Length
              </label>
              <div style={{ flex: "0 0 40%" }}>
                <input
                  id="formPlaintextWidth"
                  type="range"
                  step={5}
                  min={500}
                  max={700}
                  className="range-slider"
                  value={roomSize.length}
                  onChange={(e) => {
                    setRoomSize({ ...roomSize, length: e.target.value });
                  }}
                />
              </div>
              <span
                style={{
                  borderRadius: "10px",
                  flex: "0 0 20%",
                  backgroundColor: "white",
                  marginLeft: "10px",
                  display: "flex",
                  justifyContent: "center",
                }}
              >
                {roomSize.length}
              </span>
            </div>
          </Form>
        </div>
      )}
    </>
  );
}
