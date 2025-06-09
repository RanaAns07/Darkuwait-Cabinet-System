// Movable.tsx - Integration mit verbessertem Objekt-Snapping und flüssiger Bewegung
import { Html } from "@react-three/drei";
import { useEffect, useMemo, useRef, useState } from "react";
import { RigidBody, useFixedJoint } from "@react-three/rapier";
import { v4 as uuidv4 } from "uuid";
import * as THREE from "three";
import { useModelStore } from "../../store/modelSlice";
import { Select } from "@react-three/postprocessing";
import { useFrame } from "@react-three/fiber";
import { useConfiguratorStore } from "../../store/configuratorSlice";
import { useIndexStore } from "../../store/indexSlice";
import { useThree } from "@react-three/fiber";
import { findSnapTarget } from "../../utils/wallSnap";

const GLOBAL_OBJECT_POSITIONS: Record<string, THREE.Vector3> = {};

export function Movable({ selectedID, setSelectedID, modelIndex, setSelectedModelID, children, ...props }: any) {
  const setIsOrbitState = useIndexStore((select: any) => select.setIsOrbitState);
  const setSeletedModel = useModelStore((select: any) => select.setSeletedModel);
  const roomSize = useConfiguratorStore((select: any) => select.roomSize);
  const [activeObjectPositions, setActiveObjectPositions] = useState<Record<string, THREE.Vector3>>({});
  const [lastSnapUuid, setLastSnapUuid] = useState<string | null>(null);
  const [snapDirection, setSnapDirection] = useState<'left' | 'right' | null>(null);
  // States für Snapping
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

  // Hilfsfunktion für Raumgrenzen
  const getRoomBounds = () => {
    if (!roomSize) return null;
    return {
      frontWallZ: 0,
      backWallZ: -1 * roomSize.length * 7.6 / 600 + 0.5,
      leftWallX: roomSize.width * 7.8 / 600 / 2 - 0.7,
      rightWallX: -1 * roomSize.width * 7.8 / 600 / 2 + 0.5
    };
  };

  // Wir implementieren Schritt 2: Hardcoded Dummy-Position hinzufügen
  useEffect(() => {
    if (!props.item || !props.item.uuid) return;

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

  // Verbesserte Bewegungs-Refs mit Snap-Lock und Kamera-Lock
  const isDragging = useRef(false);
  const dragPlane = useRef(new THREE.Plane());
  const dragOffset = useRef(new THREE.Vector3());
  const dragIntersect = useRef(new THREE.Vector3());
  const dragTimeout = useRef<NodeJS.Timeout | null>(null);
  const dragStartPos = useRef(new THREE.Vector3());
  const lastMousePosition = useRef(new THREE.Vector2());
  const dragVelocity = useRef(new THREE.Vector3());
  const lastFrameTime = useRef(Date.now());
  const smoothingFactor = useRef(0.15);
  const isCurrentlySnapped = useRef(false);
  const snapLockPosition = useRef(new THREE.Vector3());
  const cameraLockActive = useRef(false);
  const cameraLockTimeout = useRef<NodeJS.Timeout | null>(null);

  // Konstanten für besseres Snapping
  const LONG_PRESS_DURATION = 200;
  const DRAG_SENSITIVITY = 1.2;
  const VELOCITY_DAMPING = 0.92;
  const MIN_VELOCITY = 0.001;
  const SNAP_SENSITIVITY = 1.5;
  const MAX_SNAP_DISTANCE = 0.8; // NEU: Maximale Entfernung für Snapping (in 3D-Einheiten)
  const MAX_WALL_SNAP_DISTANCE = 1.2; // NEU: Für Wall-Snapping etwas größer
  const MAX_OBJECT_SNAP_DISTANCE = 0.6; // NEU: Für Object-to-Object Snapping kleiner

  const [dragReady, setDragReady] = useState(false);
  const [highlightScale, setHighlightScale] = useState(1);

  // Sichere Kamera-Lock Funktionen (vereinfacht aber effektiv)
  const lockCamera = (reason: string, duration?: number) => {
    console.log(`🔒 CAMERA LOCKED: ${reason}`);
    cameraLockActive.current = true;
    setIsOrbitState(false);
    
    if (duration) {
      if (cameraLockTimeout.current) {
        clearTimeout(cameraLockTimeout.current);
      }
      cameraLockTimeout.current = setTimeout(() => {
        unlockCamera(`Auto-unlock after ${duration}ms`);
      }, duration);
    }
  };

  const unlockCamera = (reason: string) => {
    console.log(`🔓 CAMERA UNLOCKED: ${reason}`);
    cameraLockActive.current = false;
    setIsOrbitState(true);
    
    if (cameraLockTimeout.current) {
      clearTimeout(cameraLockTimeout.current);
      cameraLockTimeout.current = null;
    }
  };

  // Cleanup für Kamera-Lock beim Unmount
  useEffect(() => {
    return () => {
      if (cameraLockTimeout.current) {
        clearTimeout(cameraLockTimeout.current);
      }
    };
  }, []);

  // KRITISCH: Kamera sperren wenn Objekt ausgewählt
  useEffect(() => {
    if (selectedID === id) {
      lockCamera("Object selected - camera locked for interaction");
    } else if (cameraLockActive.current) {
      unlockCamera("Object deselected - releasing camera");
    }
  }, [selectedID, id]);

  // Effect für Highlight und Kamera-Management
  useEffect(() => {
    setHighlightScale(dragReady ? 1.05 : 1);
    if (dragReady) {
      lockCamera("Drag ready - preventing camera movement");
    }
  }, [dragReady]);

  useFixedJoint(pointer, obj, [
    [0, 0, 0],
    [0, 0, 0, 1],
    [0, 0, 0],
    [0, 0, 0, 1]
  ]);

  const handleClick = (e: any) => {
    e.stopPropagation();
    props.setIsDoubleClickedModel(false);
    const formattedArray = Array(props.clickOutline.length).fill(false);
    formattedArray[modelIndex] = true;
    props.setClickOutline(formattedArray);
    if (!props.clickOutline) props.setSelectedMesh("null");
    setSeletedModel(props.item);
    props.setClickedModel(e.eventObject.children[1]);
    setSelectedModelID(modelIndex);
    setSelectedID(selectedID ? null : id);
    
    // Kamera sofort sperren beim Objekt-Selection
    if (selectedID !== id) {
      lockCamera("Object clicked - camera locked immediately");
    }
  };

  const [currentSnapState, setCurrentSnapState] = useState<{
    isSnapping: boolean;
    snapPoint: THREE.Vector3;
    snapType: string | null;
    targetUuid: string | null;
    wallType: string | null;
  } | null>(null);

  // Vereinfachtes aber effektives useFrame mit Kamera-Schutz
  useFrame((state, delta) => {
    // Snap-Indikator Animation
    if (isSnapping && snapPoint && indicatorRef.current) {
      const material = indicatorRef.current.material as THREE.MeshBasicMaterial;
      if (material) {
        const pulse = 0.4 + Math.sin(state.clock.elapsedTime * 6) * 0.3;
        material.opacity = pulse;
      }
    }

    // KRITISCH: Kein Momentum wenn gesnapped!
    if (isCurrentlySnapped.current) {
      // Position auf Snap-Position forcieren falls abgewichen
      const currentPos = obj.current?.translation();
      if (currentPos && snapLockPosition.current.distanceTo(currentPos) > 0.001) {
        console.log(`🔒 ENFORCING SNAP LOCK: Correcting position drift`);
        pointer.current?.setNextKinematicTranslation(snapLockPosition.current);
      }
      // Velocity komplett auf Null halten
      dragVelocity.current.set(0, 0, 0);
      return; // Früher Ausstieg - kein Momentum!
    }

    // KRITISCH: Kein Momentum wenn Objekt ausgewählt ist (verhindert Kamera-Bewegung)
    if (selectedID === id) {
      dragVelocity.current.set(0, 0, 0);
      return; // Kein Momentum wenn Objekt ausgewählt!
    }

    // Momentum-basierte Nachbewegung NUR bei freier Bewegung UND nicht ausgewähltem Objekt
    if (!isDragging.current && 
        !isSnapping && 
        !currentSnapState?.isSnapping && 
        selectedID !== id &&
        dragVelocity.current.length() > MIN_VELOCITY) {
      
      const currentPos = obj.current?.translation();
      if (currentPos) {
        // Velocity reduzieren
        dragVelocity.current.multiplyScalar(VELOCITY_DAMPING);
        
        // Neue Position basierend auf Velocity
        const newPos = new THREE.Vector3(
          currentPos.x + dragVelocity.current.x * delta,
          currentPos.y,
          currentPos.z + dragVelocity.current.z * delta
        );
        
        // Raumgrenzen prüfen
        if (roomSize) {
          const bounds = getRoomBounds();
          if (bounds) {
            const objectHalfWidth = 0.3;
            const safeDistance = 0.05;
            const safeLeftLimit = bounds.leftWallX - objectHalfWidth - safeDistance;
            const safeRightLimit = bounds.rightWallX + objectHalfWidth + safeDistance;
            
            newPos.x = Math.max(safeRightLimit, Math.min(safeLeftLimit, newPos.x));
          }
        }
        
        pointer.current?.setNextKinematicTranslation(newPos);
        
        // Velocity stoppen wenn zu klein
        if (dragVelocity.current.length() < MIN_VELOCITY) {
          dragVelocity.current.set(0, 0, 0);
        }
      }
    }
  });

  // State für die aktuelle Rotation
  const [currentRotationStep, setCurrentRotationStep] = useState(0);
  const [currentObjectRotation, setCurrentObjectRotation] = useState(new THREE.Quaternion());

  const handleRotateBtnClick = (degree: number) => {
    if (!obj.current) return;

    // Kamera während Rotation sperren
    lockCamera("Object rotation - camera locked", 500);

    const nextStep = (currentRotationStep + 1) % 4;
    const targetRotationDeg = nextStep * 90;
    const targetRotationRad = THREE.MathUtils.degToRad(targetRotationDeg);

    const currentRapierQuat = obj.current.rotation();
    const startQuaternion = new THREE.Quaternion(
      currentRapierQuat.x,
      currentRapierQuat.y,
      currentRapierQuat.z,
      currentRapierQuat.w
    );

    const endQuaternion = new THREE.Quaternion().setFromAxisAngle(
      new THREE.Vector3(0, 1, 0),
      targetRotationRad
    );

    let startTime = Date.now();
    const duration = 300;

    const animateRotation = () => {
      const elapsed = Date.now() - startTime;
      const progress = Math.min(elapsed / duration, 1);

      const easeProgress = 1 - Math.pow(1 - progress, 3);

      const tempQuaternion = new THREE.Quaternion();
      tempQuaternion.slerpQuaternions(startQuaternion, endQuaternion, easeProgress);

      obj.current?.setRotation(tempQuaternion);

      if (progress < 1) {
        requestAnimationFrame(animateRotation);
      } else {
        const finalPosition = obj.current?.translation() || new THREE.Vector3();
        const newMatrix = new THREE.Matrix4();
        newMatrix.compose(
          finalPosition,
          endQuaternion,
          new THREE.Vector3(1, 1, 1)
        );
        matrix.copy(newMatrix);

        setCurrentRotationStep(nextStep);
        setCurrentObjectRotation(endQuaternion.clone());

        console.log(`Objekt um 90° nach rechts gedreht. Neue Y-Rotation: ${targetRotationDeg}°`);
      }
    };

    animateRotation();
  };

  // Verbesserte handlePointerDown mit sofortigem Kamera-Lock
  const handlePointerDown = (e: any) => {
    e.stopPropagation();
    
    // SOFORTIGES Kamera-Lock beim Pointer Down
    lockCamera("Pointer down - interaction started");
    
    if (id !== selectedID) {
      handleClick(e);
    }
    
    setSnapDirection(null);
    
    // Snap-Lock Status zurücksetzen beim Start des Draggings
    isCurrentlySnapped.current = false;
    snapLockPosition.current.set(0, 0, 0);
    
    const pos = obj.current?.translation();
    if (!pos) return;

    // Verbesserte Drag-Plane Setup
    const cameraDirection = new THREE.Vector3();
    camera.getWorldDirection(cameraDirection);
    
    // Dynamische Plane basierend auf Kamerawinkel
    if (Math.abs(cameraDirection.y) > 0.7) {
      // Von oben/unten: XZ-Plane
      dragPlane.current.set(new THREE.Vector3(0, 1, 0), -pos.y);
    } else {
      // Von der Seite: XY-Plane angepasst
      dragPlane.current.set(new THREE.Vector3(0, 0, 1), -pos.z);
    }

    e.ray.intersectPlane(dragPlane.current, dragIntersect.current);
    dragOffset.current.copy(new THREE.Vector3(pos.x, pos.y, pos.z)).sub(dragIntersect.current);
    dragStartPos.current.copy(pos);
    
    // Maus-Position und Velocity zurücksetzen
    lastMousePosition.current.set(e.clientX || 0, e.clientY || 0);
    dragVelocity.current.set(0, 0, 0);
    lastFrameTime.current = Date.now();

    if (e.target?.setPointerCapture) {
      e.target.setPointerCapture(e.pointerId);
    }

    // Kürzere Verzögerung für reaktiveres Gefühl
    dragTimeout.current = setTimeout(() => {
      isDragging.current = true;
      setDragReady(true);
      lockCamera("Dragging started - camera locked during drag");
    }, LONG_PRESS_DURATION);
  };

  // Komplett überarbeitete handlePointerMove mit kontinuierlichem Kamera-Lock
  const handlePointerMove = (e: any) => {
    if (!isDragging.current) return;
    
    // Kontinuierlicher Kamera-Lock während Bewegung
    if (!cameraLockActive.current) {
      lockCamera("Movement detected - ensuring camera lock");
    }
    
    e.stopPropagation();

    const currentTime = Date.now();
    const deltaTime = currentTime - lastFrameTime.current;
    lastFrameTime.current = currentTime;

    // Verbesserte Intersection-Berechnung
    e.ray.intersectPlane(dragPlane.current, dragIntersect.current);
    
    // Neue Position berechnen
    const targetPos = new THREE.Vector3().copy(dragIntersect.current).add(dragOffset.current);
    
    // RAW Position für präzise Berechnung
    let rawPosition = new THREE.Vector3();
    const currentPos = obj.current?.translation();
    
    if (currentPos) {
      // Sensitivität DIREKT auf target Position anwenden
      const deltaX = (targetPos.x - dragStartPos.current.x) * DRAG_SENSITIVITY;
      const deltaZ = (targetPos.z - dragStartPos.current.z) * DRAG_SENSITIVITY;
      
      rawPosition.set(
        dragStartPos.current.x + deltaX,
        dragStartPos.current.y, // Y bleibt konstant
        dragStartPos.current.z + deltaZ
      );
    } else {
      rawPosition.copy(targetPos);
    }

    // Rotation beibehalten
    obj.current?.setRotation(currentObjectRotation);

    // SNAP-LOGIK mit Lock-System und Entfernungsfilter
    let finalPosition = rawPosition.clone();
    
    if (roomSize) {
      // Snap-Target mit der RAW Position für präzise Snap-Erkennung
      const snapTarget = new THREE.Vector3(rawPosition.x, dragStartPos.current.y, rawPosition.z);
      const snap = findSnapTarget(snapTarget, roomSize, props.item.uuid, GLOBAL_OBJECT_POSITIONS);

      if (snap) {
        // ENTFERNUNGSFILTER: Prüfe ob Snap-Distanz akzeptabel ist
        const snapDistance = snapTarget.distanceTo(snap.position);
        let maxAllowedDistance = MAX_SNAP_DISTANCE;
        
        // Verschiedene Limits für verschiedene Snap-Typen
        if (snap.snapType.startsWith('wall')) {
          maxAllowedDistance = MAX_WALL_SNAP_DISTANCE;
        } else if (snap.targetId) {
          maxAllowedDistance = MAX_OBJECT_SNAP_DISTANCE;
        }
        
        console.log(`📏 SNAP DISTANCE CHECK: ${snapDistance.toFixed(3)} vs max ${maxAllowedDistance} for ${snap.snapType}`);
        
        if (snapDistance <= maxAllowedDistance) {
          console.log(`🎯 SNAPPING ACCEPTED: ${snap.snapType} at position:`, snap.position);
          
          // SNAP-LOCK aktivieren
          isCurrentlySnapped.current = true;
          snapLockPosition.current.copy(snap.position);
          finalPosition.copy(snap.position);
          
          // Velocity komplett nullen bei Snap
          dragVelocity.current.set(0, 0, 0);
          
          // Kamera extra sperren während Snapping
          lockCamera("Snapping active - camera locked");
          
          // Snap-State aktualisieren
          setCurrentSnapState({
            isSnapping: true,
            snapPoint: snap.position.clone(),
            snapType: snap.snapType,
            targetUuid: snap.targetId ?? null,
            wallType: snap.snapType.startsWith("wall-") ? snap.snapType.split("-")[1] : null,
          });

          // Legacy States für Kompatibilität
          setIsSnapping(true);
          setSnapPoint(snap.position.clone());
          setSnapType(snap.snapType);
          setCurrentWallType(snap.snapType.startsWith("wall-") ? snap.snapType.split("-")[1] : null);
          setSnapTargetId(snap.targetId ?? null);
          
          if (snap.targetId) {
            setLastSnapUuid(snap.targetId);
            console.log(`📌 Object-to-Object Snap ACCEPTED with UUID: ${snap.targetId}`);
          }

          // Snap-Richtung bestimmen
          if (snap.snapType.includes('left')) {
            setSnapDirection('left');
          } else if (snap.snapType.includes('right')) {
            setSnapDirection('right');
          }
        } else {
          console.log(`❌ SNAP REJECTED: Distance ${snapDistance.toFixed(3)} > ${maxAllowedDistance} for ${snap.snapType}`);
          // Snap abgelehnt - normale Bewegung
          handleNoSnap();
        }
        
      } else {
        // Kein Snap erkannt
        handleNoSnap();
      }
    }

    // Hilfsfunktion für "Kein Snap" Verhalten
    function handleNoSnap() {
      // Kein Snap erkannt - Lock deaktivieren
      if (isCurrentlySnapped.current) {
        console.log(`🔓 SNAP UNLOCKED - returning to free movement`);
        isCurrentlySnapped.current = false;
      }
      
      // States zurücksetzen
      setCurrentSnapState(null);
      setIsSnapping(false);
      setSnapPoint(null);
      setSnapType(null);
      setCurrentWallType(null);
      setSnapTargetId(null);
      setSnapDirection(null);
      
      // Velocity für normale Bewegung aktualisieren
      const currentVec = new THREE.Vector3(currentPos.x, currentPos.y, currentPos.z);
      const movement = new THREE.Vector3().subVectors(rawPosition, currentVec);
      
      if (deltaTime > 0) {
        dragVelocity.current.lerp(movement.multiplyScalar(1000 / deltaTime), 0.3);
      }
      
      // Sanfte Glättung für normale Bewegung
      finalPosition = currentVec.lerp(rawPosition, 0.6);
    }

    // Position setzen - DIREKT bei Snap, geglättet bei normaler Bewegung
    pointer.current?.setNextKinematicTranslation(finalPosition);
    vec.copy(finalPosition); // Vec für andere Verwendungen aktualisieren
  };

  // Vereinfachter aber effektiver handlePointerUp
  const handlePointerUp = (e?: any) => {
    if (dragTimeout.current) {
      clearTimeout(dragTimeout.current);
      dragTimeout.current = null;
    }
    
    if (!isDragging.current) {
      setDragReady(false);
      setHighlightScale(1);
      // WICHTIG: Kamera nur entsperren wenn Objekt NICHT ausgewählt
      if (selectedID !== id) {
        unlockCamera("Pointer up - no active interaction");
      }
      return;
    }
    
    isDragging.current = false;
    setDragReady(false);
    setHighlightScale(1);
    
    // KRITISCH: Velocity sofort auf Null setzen um jede Nachbewegung zu verhindern
    dragVelocity.current.set(0, 0, 0);
    console.log(`⚡ VELOCITY KILLED: All momentum stopped to prevent camera drift`);
    
    // Finale Position bestimmen mit striktem Snap-Lock
    let finalPosition = new THREE.Vector3();
    
    if (isCurrentlySnapped.current && snapLockPosition.current) {
      // SNAP-LOCKED: Verwende exakte Snap-Position
      finalPosition.copy(snapLockPosition.current);
      console.log(`🔒 FINAL SNAP LOCK: Object locked at snap position`, finalPosition);
      
      // Sofort korrigieren falls Position abgewichen ist
      pointer.current?.setNextKinematicTranslation(finalPosition);
      
    } else {
      // Freie Bewegung: Normale Position verwenden
      const currentPos = obj.current?.translation();
      if (currentPos) {
        finalPosition.copy(currentPos);
        console.log(`🎯 FREE RELEASE: Object released at free position`, finalPosition);
      } else {
        console.error("❌ ERROR: No current position available");
        if (selectedID !== id) {
          unlockCamera("Error - emergency camera unlock");
        }
        return;
      }
    }
    
    // State-Updates mit finaler Position
    setActiveObjectPositions(prev => ({
      ...prev,
      [props.item.uuid]: finalPosition
    }));

    GLOBAL_OBJECT_POSITIONS[props.item.uuid] = finalPosition;

    // Matrix aktualisieren
    matrix.setPosition(finalPosition);

    // SOFORTIGE Position-Fixierung um jede Bewegung zu stoppen
    pointer.current?.setNextKinematicTranslation(finalPosition);

    // Snap-Lock States zurücksetzen mit Verzögerung
    setTimeout(() => {
      isCurrentlySnapped.current = false;
      snapLockPosition.current.set(0, 0, 0);
      
      setLastSnapUuid(null);
      setIsSnapping(false);
      setSnapPoint(null);
      setSnapType(null);
      setCurrentWallType(null);
      setSnapTargetId(null);
      setSnapDirection(null);
      setCurrentSnapState(null);
      
      // Velocity NOCHMAL auf Null setzen für absolute Sicherheit
      dragVelocity.current.set(0, 0, 0);
      
      console.log(`🧹 CLEANUP: All snap states cleared and velocity killed`);
      
      // KRITISCH: Kamera entsperren NUR wenn Objekt nicht mehr ausgewählt
      if (selectedID !== id) {
        unlockCamera("Interaction completed - object deselected");
      } else {
        console.log(`🔒 KEEPING CAMERA LOCKED: Object still selected`);
      }
    }, 200); // Längere Verzögerung für absolute Stabilität

    if (e && e.target?.releasePointerCapture) {
      try {
        e.target.releasePointerCapture(e.pointerId);
      } catch (_) {}
    }
  };

  return (
    <>
      {id === selectedID && (
        <Html
          distanceFactor={4}
          position={[
            screenSize === 'mobile' ? +0.3 : screenSize === 'tablet' ? +0.3 : +0.2,
            screenSize === 'mobile' ? 1.4 : screenSize === 'tablet' ? 1.4 : 2,
            0,
          ]}
          center
        >
          <button className="htmlContent2" onClick={() => { handleRotateBtnClick(90); }}>90°</button>
        </Html>
      )}
      {selectedID === id && !dragReady && null}
      {dragReady && (
        <Html distanceFactor={4} position={[0, 1.6, 0]} center>
          <div className="dragReadyTag">Move</div>
        </Html>
      )}

      {/* Erweiterte Snap-Indikatoren für bessere Sichtbarkeit */}
      {currentSnapState && currentSnapState.isSnapping && (
        <>
          {/* Hauptindikator mit Typ-Information */}
          <mesh position={currentSnapState.snapPoint}>
            <sphereGeometry args={[0.08, 16, 16]} />
            <meshBasicMaterial
              color={
                currentSnapState.snapType?.startsWith('wall') ? "#44aaff" : 
                currentSnapState.targetUuid ? "#ff4444" : "#44ff44"
              }
              transparent
              opacity={0.9}
            />
          </mesh>

          {/* Bodenmarkierung mit verbesserter Sichtbarkeit */}
          <group
            position={[
              currentSnapState.snapPoint.x,
              0.01,
              currentSnapState.snapPoint.z
            ]}
            rotation={[-Math.PI / 2, 0, 0]}
          >
            {/* Basis-Ring */}
            <mesh>
              <ringGeometry args={[0.12, 0.16, 32]} />
              <meshBasicMaterial
                color={
                  currentSnapState.snapType?.startsWith('wall') ? "#44aaff" : 
                  currentSnapState.targetUuid ? "#ff4444" : "#44ff44"
                }
                transparent
                opacity={0.6}
                side={THREE.DoubleSide}
              />
            </mesh>

            {/* Animierter äußerer Ring */}
            <mesh ref={indicatorRef}>
              <ringGeometry args={[0.18, 0.22, 32]} />
              <meshBasicMaterial
                color={
                  currentSnapState.snapType?.startsWith('wall') ? "#66ccff" : 
                  currentSnapState.targetUuid ? "#ff6666" : "#66ff66"
                }
                transparent
                opacity={0.4}
                side={THREE.DoubleSide}
              />
            </mesh>

            {/* Zentrale Punkt-Markierung */}
            <mesh>
              <circleGeometry args={[0.04, 16]} />
              <meshBasicMaterial
                color={
                  currentSnapState.snapType?.startsWith('wall') ? "#ffffff" : 
                  currentSnapState.targetUuid ? "#ffffff" : "#ffffff"
                }
                transparent
                opacity={0.8}
                side={THREE.DoubleSide}
              />
            </mesh>
          </group>

          {/* Debug-Info für Entwicklung */}
          {currentSnapState.snapType && (
            <Html
              position={[
                currentSnapState.snapPoint.x,
                currentSnapState.snapPoint.y + 0.3,
                currentSnapState.snapPoint.z
              ]}
              center
            >
              <div style={{
                background: 'rgba(0,0,0,0.8)',
                color: 'white',
                padding: '2px 6px',
                borderRadius: '4px',
                fontSize: '10px',
                pointerEvents: 'none'
              }}>
                {currentSnapState.snapType}
                {currentSnapState.targetUuid && ` → ${currentSnapState.targetUuid.slice(0,8)}`}
              </div>
            </Html>
          )}
        </>
      )}

      <Select enabled={props.clickOutline[modelIndex]}>
        <group
          scale={highlightScale}
          onClick={handleClick}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          {...props}
        >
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