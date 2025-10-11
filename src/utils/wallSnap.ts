// src/utils/wallSnap.ts
import * as THREE from "three";
import { findNearestObject } from './objectSnap';

// Einstellungen
export const SNAP_THRESHOLD = 1.0; // Snap-Distanz in Einheiten (2D-Abstand)

// Feste Wand-Anpassungen
export const WALL_ADJUST = {
  front: -.6,
  back: .6,
  left: -.6,
  right: .4
};

/**
 * Wandeinrasten: Findet den nächsten Punkt auf einer Wand
 * Verbesserte Version mit Y-Koordinate-Erhaltung
 */
export function findNearestWallPoint(
  position: THREE.Vector3,
  roomSize: any
): { position: THREE.Vector3, wallType: string } | null {
  if (!roomSize) return null;

  // Wand-Positionen
  const frontWallZ = 0; // Frontale Wand
  const backWallZ = -roomSize.length * 7.8 / 600;           // ← FIX!
  const leftWallX = roomSize.width * 7.8 / 600 / 2;         // ← FIX!
  const rightWallX = -roomSize.width * 7.8 / 600 / 2;

  // Erstelle eine Kopie der Position für das Snapping
  // Wichtig: Y-Koordinate beibehalten
  const snappedPosition = new THREE.Vector3(position.x, position.y, position.z);

  // Berechne den 2D-Abstand zu jeder Wand (nur X-Z-Ebene)
  const distToFront = Math.abs(position.z - frontWallZ);
  const distToBack = Math.abs(position.z - backWallZ);
  const distToLeft = Math.abs(position.x - leftWallX);
  const distToRight = Math.abs(position.x - rightWallX);

  // Prüfe, ob wir nahe genug an einer Wand sind
  let snappedToWall = false;
  let wallType = "";

  // Prüfen wir alle Wände der Reihe nach
  const distances = [distToFront, distToBack, distToLeft, distToRight];
  const minDistance = Math.min(...distances);
  const minIndex = distances.indexOf(minDistance);

  if (minDistance <= SNAP_THRESHOLD) {
    const wallTypes = ['front', 'back', 'left', 'right'];
    const selectedWallType = wallTypes[minIndex];

    if (selectedWallType === 'front') {
      snappedPosition.z = frontWallZ + WALL_ADJUST.front;
      wallType = "front";
    } else if (selectedWallType === 'back') {
      snappedPosition.z = backWallZ + WALL_ADJUST.back;
      wallType = "back";
    } else if (selectedWallType === 'left') {
      snappedPosition.x = leftWallX + WALL_ADJUST.left;
      wallType = "left";
    } else if (selectedWallType === 'right') {
      snappedPosition.x = rightWallX + WALL_ADJUST.right;
      wallType = "right";
    }

    snappedToWall = true;
  } else {
    console.log(`❌ NO SNAP: minDistance ${minDistance.toFixed(2)} > threshold ${SNAP_THRESHOLD}`);
  }

  if (snappedToWall) {
    //console.log(`[WAND-SNAP] Erfolg - Typ: ${wallType}`);
    //console.log(`[WAND-SNAP] Position: [${snappedPosition.x.toFixed(2)}, ${snappedPosition.y.toFixed(2)}, ${snappedPosition.z.toFixed(2)}]`);
    return { position: snappedPosition, wallType: wallType };
  }

  return null;
}

/**
 * Erweiterte Snap-Funktion die sowohl Wände als auch Objekte berücksichtigt
 * Objektsnapping wird priorisiert
 */
export function findSnapTarget(
  position: THREE.Vector3,
  roomSize: any,
  currentObjUuid: string,
  objectsPositions: Record<string, THREE.Vector3>,
  objectWidth: number = 0.6,
  objectDepth: number = 0.4
): { position: THREE.Vector3, snapType: string, targetId?: string } | null {
  // Zuerst prüfen wir das Einrasten an anderen Objekten (Priorität)
  const objectSnap = findNearestObject(
    position,
    currentObjUuid,
    objectsPositions,
    objectWidth,
    objectDepth
  );

  // Dann prüfen wir das Einrasten an Wänden
  const wallSnap = findNearestWallPoint(position, roomSize);

  // Entscheiden, welches Snap-Ziel wir verwenden
  if (objectSnap) {
    // Objekt-Snap hat immer Vorrang
    return {
      position: objectSnap.position,
      snapType: 'object',
      targetId: objectSnap.targetUuid
    };
  }
  // Nur Wand-Snap gefunden
  else if (wallSnap) {
    return {
      position: wallSnap.position,
      snapType: `wall-${wallSnap.wallType}`
    };
  }

  // Kein Snap-Ziel gefunden
  return null;
}