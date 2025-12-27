
/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/

import React, { useRef, useEffect, useState, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { Text3D, Center } from '@react-three/drei';
import { v4 as uuidv4 } from 'uuid';
import { useStore } from '../../store';
import { GameObject, ObjectType, LANE_WIDTH, SPAWN_DISTANCE, REMOVE_DISTANCE, GameStatus, GEMINI_COLORS } from '../../types';
import { audio } from '../System/Audio';

const OBSTACLE_HEIGHT = 1.6;
const OBSTACLE_GEOMETRY = new THREE.ConeGeometry(0.9, OBSTACLE_HEIGHT, 6);
const GEM_GEOMETRY = new THREE.IcosahedronGeometry(0.3, 0);
const ALIEN_BODY_GEO = new THREE.CylinderGeometry(0.6, 0.3, 0.3, 8);
const MISSILE_CORE_GEO = new THREE.CylinderGeometry(0.08, 0.08, 3.0, 8);

const FONT_URL = "https://cdn.jsdelivr.net/npm/three/examples/fonts/helvetiker_bold.typeface.json";

export const LevelManager: React.FC = () => {
  const { status, speed, collectGem, collectLetter, laneCount, level } = useStore();
  const objectsRef = useRef<GameObject[]>([]);
  const [renderTrigger, setRenderTrigger] = useState(0);
  const distanceTraveled = useRef(0);
  const nextSpawnDistance = useRef(10);

  useEffect(() => {
    if (status === GameStatus.MENU || status === GameStatus.PLAYING) {
        objectsRef.current = [];
        distanceTraveled.current = 0;
        nextSpawnDistance.current = 10;
        setRenderTrigger(t => t + 1);
    }
  }, [status]);

  useFrame((state, delta) => {
    if (status !== GameStatus.PLAYING) return;

    const dist = speed * delta;
    distanceTraveled.current += dist;

    // 플레이어 객체 찾기
    const p1Obj = state.scene.children.find(c => (c as any).userData?.playerIndex === 1);
    const p2Obj = state.scene.children.find(c => (c as any).userData?.playerIndex === 2);

    const keptObjects: GameObject[] = [];
    let hasChanges = false;

    for (const obj of objectsRef.current) {
        obj.position[2] += dist;

        if (obj.active) {
            // P1 & P2 각각 충돌 체크
            [p1Obj, p2Obj].forEach((pObj, idx) => {
                if (!pObj) return;
                const pPos = pObj.position;
                const playerIndex = (idx + 1) as 1 | 2;

                const dx = Math.abs(obj.position[0] - pPos.x);
                const dz = Math.abs(obj.position[2] - pPos.z);
                
                if (dx < 0.8 && dz < 0.8) {
                    if (obj.type === ObjectType.OBSTACLE || obj.type === ObjectType.ALIEN || obj.type === ObjectType.MISSILE) {
                        window.dispatchEvent(new CustomEvent('player-hit', { detail: { playerIndex } }));
                        obj.active = false;
                        hasChanges = true;
                    } else if (obj.type === ObjectType.GEM) {
                        collectGem(playerIndex, obj.points || 50);
                        audio.playGemCollect();
                        obj.active = false;
                        hasChanges = true;
                    } else if (obj.type === ObjectType.LETTER) {
                        collectLetter(playerIndex, obj.targetIndex!);
                        audio.playLetterCollect();
                        obj.active = false;
                        hasChanges = true;
                    }
                }
            });
        }

        if (obj.position[2] < REMOVE_DISTANCE) {
            keptObjects.push(obj);
        } else {
            hasChanges = true;
        }
    }

    // Spawn Logic
    if (distanceTraveled.current > nextSpawnDistance.current) {
        const lane = Math.floor(Math.random() * laneCount) - Math.floor(laneCount / 2);
        const typeRand = Math.random();
        
        let newObj: GameObject;
        if (typeRand < 0.4) {
             newObj = { id: uuidv4(), type: ObjectType.OBSTACLE, position: [lane * LANE_WIDTH, OBSTACLE_HEIGHT/2, -SPAWN_DISTANCE], active: true, color: '#ff0054' };
        } else if (typeRand < 0.7) {
             newObj = { id: uuidv4(), type: ObjectType.GEM, position: [lane * LANE_WIDTH, 1.2, -SPAWN_DISTANCE], active: true, color: '#00ffff', points: 100 };
        } else {
             const letterIdx = Math.floor(Math.random() * 6);
             newObj = { id: uuidv4(), type: ObjectType.LETTER, position: [lane * LANE_WIDTH, 1.5, -SPAWN_DISTANCE], active: true, color: GEMINI_COLORS[letterIdx], value: ['G','E','M','I','N','I'][letterIdx], targetIndex: letterIdx };
        }
        
        keptObjects.push(newObj);
        nextSpawnDistance.current += (10 - Math.min(speed * 0.1, 5));
        hasChanges = true;
    }

    if (hasChanges) {
        objectsRef.current = keptObjects;
        setRenderTrigger(t => t + 1);
    }
  });

  return (
    <group>
      {objectsRef.current.map(obj => obj.active && (
        <group key={obj.id} position={obj.position}>
            {obj.type === ObjectType.OBSTACLE && <mesh geometry={OBSTACLE_GEOMETRY}><meshStandardMaterial color={obj.color} /></mesh>}
            {obj.type === ObjectType.GEM && <mesh geometry={GEM_GEOMETRY}><meshStandardMaterial color={obj.color} emissive={obj.color} emissiveIntensity={2} /></mesh>}
            {obj.type === ObjectType.LETTER && (
                <Center scale={1.2}>
                    <Text3D font={FONT_URL} size={0.8} height={0.2}>
                        {obj.value}
                        <meshStandardMaterial color={obj.color} emissive={obj.color} emissiveIntensity={1.5} />
                    </Text3D>
                </Center>
            )}
        </group>
      ))}
    </group>
  );
};
