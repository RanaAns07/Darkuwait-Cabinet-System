// Movable.tsx - Integration mit verbessertem Objekt-Snapping
import { Html, PivotControls } from "@react-three/drei";
import { useEffect, useMemo, useRef, useState } from "react";
import { RigidBody, useFixedJoint } from "@react-three/rapier";
import { v4 as uuidv4 } from "uuid";
import * as THREE from "three";
import { useModelStore } from "../../store/modelSlice";
import { Select } from "@react-three/postprocessing";
import { useFrame } from "@react-three/fiber";
import { useConfiguratorStore } from "../../store/configuratorSlice";
import { findNearestWallPoint } from "../../utils/wallSnap";
import { useIndexStore } from "../../store/indexSlice";
import { useThree } from "@react-three/fiber";
import { findNearestObject, generateSnapPoints, snapObjects, SnapPoint } from "../../utils/objectSnap";
const GLOBAL_OBJECT_POSITIONS: Record<string, THREE.Vector3> = {};

export function Movable({ selectedID, setSelectedID, modelIndex, setSelectedModelID, children, ...props }: any) {
  const setIsOrbitState = useIndexStore((select: any) => select.setIsOrbitState);
  const setSeletedModel = useModelStore((select: any) => select.setSeletedModel);
  const roomSize = useConfiguratorStore((select: any) => select.roomSize);
  const [activeObjectPositions, setActiveObjectPositions] = useState<Record<string, THREE.Vector3>>({});
  const [lastSnapUuid, setLastSnapUuid] = useState<string | null>(null);
  const [isSnappingDebouncing, setIsSnappingDebouncing] = useState(false);
  const [snapDirection, setSnapDirection] = useState<'left' | 'right' | null>(null);
  // States für Snapping
  const meshRef = useRef<THREE.Mesh>(null);
  const [lastPosition, setLastPosition] = useState<THREE.Vector3 | null>(null);
  const [currentSnapPoints, setCurrentSnapPoints] = useState<SnapPoint[]>([]);
  const { viewport, camera } = useThree();
  const [screenSize, setScreenSize] = useState('desktop');

  useEffect(() => {
    const updateScreenSize = () => {
      const width = window.innerWidth;
      if (width < 768) {
        setScreenSize('mobile');
      } else if (width < 1024) {
        setScreenSize('tablet');
      } else {
        setScreenSize('desktop');
      }
    };

    updateScreenSize();
    window.addEventListener('resize', updateScreenSize);
    return () => window.removeEventListener('resize', updateScreenSize);
  }, []);

  // Wir implementieren Schritt 2: Hardcoded Dummy-Position hinzufügen
  useEffect(() => {
    if (!props.item || !props.item.uuid) return;

    // Definiere sicherer den Raum
    const getRoomBounds = () => {
      if (!roomSize) return null;
      return {
        frontWallZ: 0,
        backWallZ: -1 * roomSize.length * 7.6 / 600 + 0.5,
        leftWallX: roomSize.width * 7.8 / 600 / 2 - 0.7,
        rightWallX: -1 * roomSize.width * 7.8 / 600 / 2 + 0.5
      };
    };

    // Erstelle Initialposition
    let initialPosition = new THREE.Vector3(
      props.position ? props.position[0] : 0,
      props.position ? props.position[1] : 0,
      props.position ? props.position[2] : 0
    );

    // Prüfe und korrigiere die Position DIREKT
    const bounds = getRoomBounds();

    if (bounds) {
      // Objektgröße
      const objectHalfWidth = 0.3;
      const safeDistance = 0.05; // Abstand zur Wand

      // Sicherheitsabstand für linke und rechte Begrenzung
      const safeLeftLimit = bounds.leftWallX - objectHalfWidth - safeDistance;
      const safeRightLimit = bounds.rightWallX + objectHalfWidth + safeDistance;

      // DIREKT korrigieren - ohne Umwege
      let positionChanged = false;

      // Prüfe und korrigiere X-Position
      if (initialPosition.x > safeLeftLimit) {
        initialPosition = new THREE.Vector3(
          safeLeftLimit,
          initialPosition.y,
          initialPosition.z
        );
        positionChanged = true;
      }
      else if (initialPosition.x < safeRightLimit) {
        initialPosition = new THREE.Vector3(
          safeRightLimit,
          initialPosition.y,
          initialPosition.z
        );
        positionChanged = true;
      }
    }
    // In den lokalen State eintragen
    setActiveObjectPositions(prev => ({
      ...prev,
      [props.item.uuid]: initialPosition
    }));

    // In den globalen State eintragen
    GLOBAL_OBJECT_POSITIONS[props.item.uuid] = initialPosition;

    // Setze die Position auch direkt auf das Objekt, falls vorhanden
    if (props.item && props.item.geometry) {
      props.item.position.copy(initialPosition);
    }

    // Cleanup-Funktion
    return () => {
      // Aus lokalem State entfernen
      setActiveObjectPositions(prev => {
        const newState = { ...prev };
        delete newState[props.item.uuid];
        return newState;
      });

      // Aus globalem State entfernen
      delete GLOBAL_OBJECT_POSITIONS[props.item.uuid];
    };
  }, [props.item?.uuid, props.position, roomSize]);

  useFrame(() => {
    if (!meshRef.current) return;
    const currentPos = meshRef.current.position.clone();

    if (!lastPosition || !lastPosition.equals(currentPos)) {
      setLastPosition(currentPos);
      const snapPoints = generateSnapPoints(currentPos);
      setCurrentSnapPoints(snapPoints);
    }
  });

  useEffect(() => {
    (window as any).GLOBAL_OBJECT_POSITIONS = GLOBAL_OBJECT_POSITIONS;
  }, []);

  useEffect(() => {
    // Synchronisiere den lokalen State mit dem globalen
    const syncedPositions: Record<string, THREE.Vector3> = {};

    // Kopiere alle globalen Positionen
    Object.entries(GLOBAL_OBJECT_POSITIONS).forEach(([uuid, pos]) => {
      syncedPositions[uuid] = pos;
    });

    // Aktualisiere den lokalen State nur, wenn er sich unterscheidet
    setActiveObjectPositions(syncedPositions);

  }, [Object.keys(GLOBAL_OBJECT_POSITIONS).length]);

  // States für Snapping
  const [isSnapping, setIsSnapping] = useState<boolean>(false);
  const [snapPoint, setSnapPoint] = useState<THREE.Vector3 | null>(null);
  const [currentWallType, setCurrentWallType] = useState<string | null>(null);
  const [snapType, setSnapType] = useState<string | null>(null);
  const [snapTargetId, setSnapTargetId] = useState<string | null>(null);
  const [showSnapPoints, setShowSnapPoints] = useState(false);

  // Event-Handler für Umschalttaste zum Anzeigen der Snap-Punkte
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Zeige Snap-Punkte bei Halten der Umschalttaste
      if (e.key === 'Shift') {
        setShowSnapPoints(true);
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      // Verstecke Snap-Punkte beim Loslassen der Umschalttaste
      if (e.key === 'Shift') {
        setShowSnapPoints(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, []);

  // Standardstates
  const id = useMemo(() => uuidv4(), []);

  const [matrix] = useState(() => {
    const position = props.position || [0, 0, 0];
    const rotation = props.rotation || [0, 0, 0];
    const quaternion = new THREE.Quaternion().setFromEuler(new THREE.Euler(rotation[0], rotation[1], rotation[2]));
    const matrix = new THREE.Matrix4();
    matrix.compose(new THREE.Vector3(position[0], position[1], position[2]), quaternion, new THREE.Vector3(1, 1, 1));
    return matrix;
  });

  const [vec] = useState(() => new THREE.Vector3());
  const rot = new THREE.Quaternion();
  const scl = new THREE.Vector3();

  const obj: any = useRef();
  const pointer: any = useRef();
  const indicatorRef = useRef<THREE.Mesh>(null);
  const [xAxis, setXAxis] = useState(true);
  const [zAxis, setZAxis] = useState(true);

  useFixedJoint(pointer, obj, [
    [0, 0, 0],
    [0, 0, 0, 1],
    [0, 0, 0],
    [0, 0, 0, 1]
  ]);

  const handleClick = (e: any) => {
    e.stopPropagation();
    props.setIsDoubleClickedModel(false);
    const formattedArray = Array(props.modelCount).fill(false);
    formattedArray[modelIndex] = true;
    props.setClickOutline(formattedArray);
    if (!props.clickOutline) props.setSelectedMesh("null");
    setSeletedModel(props.item);
    props.setClickedModel(e.eventObject.children[1]);
    setSelectedModelID(modelIndex);
    setSelectedID(selectedID ? null : id);
  };

  const [currentSnapState, setCurrentSnapState] = useState<{
    isSnapping: boolean;
    snapPoint: THREE.Vector3;
    snapType: string | null;
    targetUuid: string | null;
    wallType: string | null;
  } | null>(null);

  const debounceTime = 50; // 50ms 

  // Animation nur für den Indikator
  useFrame(() => {
    if (isSnapping && snapPoint && indicatorRef.current) {
      const material = indicatorRef.current.material as THREE.MeshBasicMaterial;
      if (material) {
        // Deutliche Pulsation für bessere Sichtbarkeit
        const pulse = 0.4 + Math.sin(Date.now() * 0.005) * 0.3;
        material.opacity = pulse;
      }
    }
  });

  // State für die aktuelle Rotation
  const [currentRotationStep, setCurrentRotationStep] = useState(0); // 0, 1, 2, 3 für 0°, 90°, 180°, 270°
  const [currentObjectRotation, setCurrentObjectRotation] = useState(new THREE.Quaternion()); // Aktuelle Objektrotation separat speichern

  const handleRotateBtnClick = (degree: number) => {
    if (!obj.current) return;

    // Einfacher Ansatz: Verwende einen Rotations-Counter
    const nextStep = (currentRotationStep + 1) % 4;
    const targetRotationDeg = nextStep * 90; // 0, 90, 180, 270
    const targetRotationRad = THREE.MathUtils.degToRad(targetRotationDeg);

    // Aktuelle Rotation für Animation
    const currentRapierQuat = obj.current.rotation();
    const startQuaternion = new THREE.Quaternion(
      currentRapierQuat.x,
      currentRapierQuat.y,
      currentRapierQuat.z,
      currentRapierQuat.w
    );

    // Ziel-Quaternion
    const endQuaternion = new THREE.Quaternion().setFromAxisAngle(
      new THREE.Vector3(0, 1, 0),
      targetRotationRad
    );

    // Animation
    let startTime = Date.now();
    const duration = 300; // Millisekunden

    const animateRotation = () => {
      const elapsed = Date.now() - startTime;
      const progress = Math.min(elapsed / duration, 1);

      // Easing-Funktion für smooth Animation
      const easeProgress = 1 - Math.pow(1 - progress, 3); // ease-out cubic

      // Interpolation zwischen Start und Ziel
      const tempQuaternion = new THREE.Quaternion();
      tempQuaternion.slerpQuaternions(startQuaternion, endQuaternion, easeProgress);

      // Rotation anwenden
      obj.current?.setRotation(tempQuaternion);

      if (progress < 1) {
        requestAnimationFrame(animateRotation);
      } else {
        // Am Ende: Matrix aktualisieren für Konsistenz
        const finalPosition = obj.current?.translation() || new THREE.Vector3();
        const newMatrix = new THREE.Matrix4();
        newMatrix.compose(
          finalPosition,
          endQuaternion,
          new THREE.Vector3(1, 1, 1)
        );
        matrix.copy(newMatrix);

        // Rotations-Schritt speichern
        setCurrentRotationStep(nextStep);

        // WICHTIG: Aktuelle Objektrotation separat speichern
        setCurrentObjectRotation(endQuaternion.clone());

        console.log(`Objekt um 90° nach rechts gedreht. Neue Y-Rotation: ${targetRotationDeg}°`);
      }
    };

    animateRotation();
  };

  return (
    <>
      {id === selectedID && (
        <PivotControls
          offset={[0, 0.5, 0]}
          lineWidth={7}
          axisColors={["black", "#292f28", "black"]}
          annotations
          opacity={0.6}
          // WICHTIG: Neue Matrix nur mit Position, OHNE Rotation
          matrix={(() => {
            const pos = obj.current?.translation() || new THREE.Vector3(0, 0, 0);
            const pivotMatrix = new THREE.Matrix4();
            pivotMatrix.makeTranslation(pos.x, pos.y, pos.z); // Nur Translation, keine Rotation
            return pivotMatrix;
          })()}
          disableRotations
          disableSliders={true}
          disableScaling={true}
          scale={1.3}
          activeAxes={[true, false, false]} // NUR X-Achse aktiviert (links/rechts)
          depthTest={false}
          onDragStart={() => {
            setSnapDirection(null);
          }}

          // In onDrag - Weltkoordinaten-Bewegung erzwingen
          onDrag={(local, deltaLocal, worldDelta) => {
            // Matrix aufteilen um die lokale Transformation zu bekommen
            local.decompose(vec, rot, scl);

            // Für absolute Bewegung: nur X und Z aus der lokalen Bewegung verwenden,
            // aber Y-Rotation ignorieren
            const currentPos = obj.current?.translation();
            if (currentPos) {
              // Nur X und Z Bewegung erlauben (absolute Weltkoordinaten)
              const newPos = new THREE.Vector3(
                vec.x,        // X-Bewegung (links/rechts)
                currentPos.y, // Y bleibt unverändert (Höhe)
                vec.z         // Z-Bewegung (vor/zurück)
              );

              // vec für den Rest der Snapping-Logik setzen
              vec.copy(newPos);
            }

            // WICHTIG: Objektrotation separat setzen (nicht von PivotControls beeinflussen lassen)
            obj.current?.setRotation(currentObjectRotation);

            // Überprüfe die roomSize, die für Wall-Snapping benötigt wird
            if (!roomSize || typeof roomSize !== 'object') {
              console.error("FEHLER: roomSize fehlt oder ist kein Objekt:", roomSize);
            }

            // Sehr einfacher und direkter Ansatz zum Wall-Snapping
            if (roomSize) {
              // Wand-Positionen
              const frontWallZ = 0; // Frontale Wand
              const backWallZ = -1 * roomSize.length * 7.6 / 600 + 0.5; // Hintere Wand
              const leftWallX = roomSize.width * 7.8 / 600 / 2 - 0.7; // Linke Wand 
              const rightWallX = -1 * roomSize.width * 7.8 / 600 / 2 + 0.5; // Rechte Wand

              // Berechne Abstände
              const distToFront = Math.abs(vec.z - frontWallZ);
              const distToBack = Math.abs(vec.z - backWallZ);
              const distToLeft = Math.abs(vec.x - leftWallX);
              const distToRight = Math.abs(vec.x - rightWallX);

              // Snap-Threshold und Wall-Adjustments
              const SNAP_THRESHOLD = 0.1;
              const WALL_ADJUST = {
                front: -0.2,  // Für die vordere Wand (nach hinten)
                back: 0.2,    // Für die hintere Wand (nach vorne)
                left: 0.2,    // Für die linke Wand (nach rechts)
                right: -0.2   // Für die rechte Wand (nach links)
              };

              // Position, die wir verwenden werden
              const newPosition = vec.clone();
              let snapped = false;
              let wallType = "";

              // Prüfen wir alle Wände der Reihe nach
              if (distToFront <= SNAP_THRESHOLD) {
                // Angepasste Position für die vordere Wand
                newPosition.z = frontWallZ + WALL_ADJUST.front;
                wallType = "front";
                snapped = true;
              }
              else if (distToBack <= SNAP_THRESHOLD) {
                // Angepasste Position für die hintere Wand
                newPosition.z = backWallZ + WALL_ADJUST.back;
                wallType = "back";
                snapped = true;
              }

              if (distToLeft <= SNAP_THRESHOLD) {
                // Angepasste Position für die linke Wand
                newPosition.x = leftWallX + WALL_ADJUST.left;
                wallType = wallType || "left"; // Behalte einen möglichen früheren Typ bei
                snapped = true;
              }
              else if (distToRight <= SNAP_THRESHOLD) {
                // Angepasste Position für die rechte Wand
                newPosition.x = rightWallX + WALL_ADJUST.right;
                wallType = wallType || "right"; // Behalte einen möglichen früheren Typ bei
                snapped = true;
              }

              if (snapped) {
                // Anwenden der Position
                vec.copy(newPosition);
                pointer.current?.setNextKinematicTranslation(vec);

                // Visuelle Indikatoren für das Snapping
                const snapPointPos = new THREE.Vector3(vec.x, vec.y, vec.z);

                setCurrentSnapState({
                  isSnapping: true,
                  snapPoint: snapPointPos,
                  snapType: `wall-${wallType}`,
                  targetUuid: null,
                  wallType: wallType
                });

                // Setze auch die alten States für Kompatibilität
                setIsSnapping(true);
                setSnapPoint(snapPointPos);
                setSnapType(`wall-${wallType}`);
                setCurrentWallType(wallType);
                setSnapTargetId(null);
              } else {

                // Sehr einfaches Objekt-Snapping
                let closestObj = null;
                let closestDistance = 1.2;

                // Für jedes Objekt im Raum prüfen
                for (const [uuid, objPos] of Object.entries(GLOBAL_OBJECT_POSITIONS)) {
                  // Das aktuelle Objekt überspringen
                  if (uuid === props.item.uuid) {
                    continue;
                  }

                  // Detaillierte Abstandsberechnung
                  const distance = vec.distanceTo(objPos);

                  if (distance < closestDistance) {
                    closestDistance = distance;
                    closestObj = { uuid, position: objPos };
                  }
                }

                if (closestObj) {
                  // Berechne den Offset für das Snapping
                  const objectWidth = 0.6; // Anpassen nach Bedarf

                  // Bestimme, ob das Objekt links oder rechts vom Ziel ist
                  const isLeftOfTarget = vec.x < closestObj.position.x;

                  // Behalte die erste Snap-Richtung während des Drags bei
                  if (snapDirection === null) {
                    setSnapDirection(isLeftOfTarget ? 'left' : 'right');
                  }

                  // Verwende die gespeicherte Richtung oder die aktuelle
                  const effectiveDirection = snapDirection || (isLeftOfTarget ? 'left' : 'right');

                  // Bidirektionale Snap-Logik mit sanfter Anwendung
                  let snapPos;

                  if (effectiveDirection === 'left') {
                    // Objekt ist links vom Ziel
                    snapPos = new THREE.Vector3(
                      closestObj.position.x - objectWidth, // Links vom Ziel
                      vec.y,
                      closestObj.position.z
                    );
                  } else {
                    snapPos = new THREE.Vector3(
                      closestObj.position.x + objectWidth,
                      vec.y,
                      closestObj.position.z
                    );
                  }

                  const distanceToSnap = vec.distanceTo(snapPos);

                  const OUTER_SNAP_RADIUS = 0.8;
                  const PRECISION_SNAP_RADIUS = 0.3;

                  if (distanceToSnap < PRECISION_SNAP_RADIUS) {
                    vec.copy(snapPos);
                  } else if (distanceToSnap < OUTER_SNAP_RADIUS) {
                    const normalizedDistance = 1.0 - (distanceToSnap - PRECISION_SNAP_RADIUS) /
                      (OUTER_SNAP_RADIUS - PRECISION_SNAP_RADIUS);

                    const easedProgress = normalizedDistance * normalizedDistance;
                    const lerpFactor = 0.1 + (easedProgress * 0.5);

                    const direction = new THREE.Vector3().subVectors(snapPos, vec).normalize();
                    const maxMovement = Math.min(distanceToSnap * lerpFactor, distanceToSnap - PRECISION_SNAP_RADIUS * 0.5);

                    const targetPos = new THREE.Vector3()
                      .copy(vec)
                      .add(direction.multiplyScalar(maxMovement));

                    vec.copy(targetPos);
                  }

                  pointer.current?.setNextKinematicTranslation(vec);

                  const snapPointPos = new THREE.Vector3(snapPos.x, vec.y, snapPos.z);

                  setCurrentSnapState({
                    isSnapping: true,
                    snapPoint: snapPointPos,
                    snapType: 'object',
                    targetUuid: closestObj.uuid,
                    wallType: null
                  });

                  setIsSnapping(true);
                  setSnapPoint(snapPointPos);
                  setSnapType('object');
                  setCurrentWallType(null);
                  setSnapTargetId(closestObj.uuid);

                  setLastSnapUuid(closestObj.uuid);

                } else {
                  pointer.current?.setNextKinematicTranslation(vec);

                  setCurrentSnapState(null);

                  setIsSnapping(false);
                  setSnapPoint(null);
                  setSnapType(null);
                  setCurrentWallType(null);
                  setSnapTargetId(null);
                }
              }
            } else {
              // Kein roomSize, einfach Position anwenden
              pointer.current?.setNextKinematicTranslation(vec);

              // Visuelle Zustände zurücksetzen
              setIsSnapping(false);
              setSnapPoint(null);
              setSnapType(null);
              setCurrentWallType(null);
              setSnapTargetId(null);
            }
          }}

          onDragEnd={() => {
            const newPos = obj.current?.translation();
            if (!newPos) {
              setIsOrbitState(true);
              return;
            }

            const newPositionArray: [number, number, number] = [newPos.x, newPos.y, newPos.z];
            const manipulatedPosition = new THREE.Vector3(newPositionArray[0], newPositionArray[1], newPositionArray[2]);

            // Aktualisiere den lokalen State mit der neuen Position
            setActiveObjectPositions(prev => {
              const newState: Record<string, THREE.Vector3> = { ...prev };
              newState[props.item.uuid] = manipulatedPosition;
              return newState;
            });

            GLOBAL_OBJECT_POSITIONS[props.item.uuid] = manipulatedPosition;

            // Bisheriger Code
            pointer.current?.setNextKinematicTranslation(manipulatedPosition);
            matrix.setPosition(manipulatedPosition);

            // WICHTIG: Alle Snap-bezogenen States zurücksetzen
            setLastSnapUuid(null);
            setIsSnapping(false);
            setSnapPoint(null);
            setSnapType(null);
            setCurrentWallType(null);
            setSnapTargetId(null);
            setSnapDirection(null);

            setIsOrbitState(true);
          }}
        >
          {/* Button direkt über dem Objekt positionieren */}
          <Html 
            distanceFactor={4} 
            position={[
              screenSize === 'mobile' ? +0.3 : screenSize === 'tablet' ? +0.3 : +.2,
              screenSize === 'mobile' ? 1.4 : screenSize === 'tablet' ? 1.4 : 2,
              0
            ]}
            center
            >
            <button className="htmlContent2" onClick={() => { handleRotateBtnClick(90); }}>90°</button>
            </Html>
        </PivotControls>
      )}

      {/* Debug-Visualisierung für alle registrierten Objekte */}
      {showSnapPoints && Object.entries(activeObjectPositions).map(([uuid, position]) => {
        if (uuid === props.item.uuid) return null; // Das aktuelle Objekt überspringen

        return (
          <group key={`debug-${uuid}`}>
            {/* Hauptposition des Objekts */}
            <mesh position={position}>
              <sphereGeometry args={[0.05, 16, 16]} />
              <meshBasicMaterial color={0xff0000} transparent opacity={0.6} />
            </mesh>

            {/* Links-Position (für Snap-Punkt) */}
            <mesh position={[position.x - 0.3, position.y, position.z]}>
              <sphereGeometry args={[0.03, 16, 16]} />
              <meshBasicMaterial color={0x00ff00} transparent opacity={0.6} />
            </mesh>

            {/* Rechts-Position (für Snap-Punkt) */}
            <mesh position={[position.x + 0.3, position.y, position.z]}>
              <sphereGeometry args={[0.03, 16, 16]} />
              <meshBasicMaterial color={0x0000ff} transparent opacity={0.6} />
            </mesh>
          </group>
        );
      })}

      {/* Snap-Indikatoren */}
      {currentSnapState && currentSnapState.isSnapping && (
        <>
          {/* Hauptindikator */}
          <mesh position={currentSnapState.snapPoint}>
            <sphereGeometry args={[0.05, 16, 16]} />
            <meshBasicMaterial
              color={currentSnapState.snapType?.startsWith('wall') ? "#44aaff" : "#44ff44"}
              transparent
              opacity={0.8}
            />
          </mesh>

          {/* Bodenmarkierung */}
          <group
            position={[
              currentSnapState.snapPoint.x,
              0.01,
              currentSnapState.snapPoint.z
            ]}
            rotation={[-Math.PI / 2, 0, 0]}
          >
            <mesh>
              <ringGeometry args={[0.10, 0.13, 32]} />
              <meshBasicMaterial
                color={currentSnapState.snapType?.startsWith('wall') ? "#44aaff" : "#44ff44"}
                transparent
                opacity={0.5}
                side={THREE.DoubleSide}
              />
            </mesh>

            {/* Animierter Ring */}
            <mesh ref={indicatorRef}>
              <ringGeometry args={[0.15, 0.18, 32]} />
              <meshBasicMaterial
                color={currentSnapState.snapType?.startsWith('wall') ? "#66ccff" : "#66ff66"}
                transparent
                opacity={0.4}
                side={THREE.DoubleSide}
              />
            </mesh>
          </group>
        </>
      )}

      <Select enabled={props.clickOutline[modelIndex]}>
        <group onClick={handleClick} {...props}>
          <RigidBody canSleep={false} type="kinematicPosition" ref={pointer} />
          <RigidBody
            ref={obj}
            {...(id !== selectedID ? { type: "fixed" } : { type: "dynamic" })}
            ccd
            canSleep={false}
            colliders={false}
            enabledRotations={[false, false, false]}
          >
            {children}
          </RigidBody>
        </group>
      </Select>
    </>
  );
}