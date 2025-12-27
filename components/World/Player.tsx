
/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/

import React, { useRef, useEffect, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useStore } from '../../store';
import { LANE_WIDTH, GameStatus } from '../../types';
import { audio } from '../System/Audio';

const GRAVITY = 55;
const JUMP_FORCE = 18;

const TORSO_GEO = new THREE.CylinderGeometry(0.25, 0.15, 0.6, 4);
const HEAD_GEO = new THREE.BoxGeometry(0.25, 0.3, 0.3);
const ARM_GEO = new THREE.BoxGeometry(0.12, 0.6, 0.12);
const JOINT_SPHERE_GEO = new THREE.SphereGeometry(0.07);
const HIPS_GEO = new THREE.CylinderGeometry(0.16, 0.16, 0.2);
const LEG_GEO = new THREE.BoxGeometry(0.15, 0.7, 0.15);
const SHADOW_GEO = new THREE.CircleGeometry(0.5, 32);

interface PlayerProps {
    index: 1 | 2;
    color: string;
    startLane: number;
}

export const Player: React.FC<PlayerProps> = ({ index, color, startLane }) => {
  const groupRef = useRef<THREE.Group>(null);
  const bodyRef = useRef<THREE.Group>(null);
  const shadowRef = useRef<THREE.Mesh>(null);
  
  const leftArmRef = useRef<THREE.Group>(null);
  const rightArmRef = useRef<THREE.Group>(null);
  const leftLegRef = useRef<THREE.Group>(null);
  const rightLegRef = useRef<THREE.Group>(null);

  const { status, laneCount, takeDamage, activateImmortality, p1, p2 } = useStore();
  const playerState = index === 1 ? p1 : p2;
  
  const [lane, setLane] = React.useState(startLane);
  const targetX = useRef(startLane * LANE_WIDTH);
  
  const isJumping = useRef(false);
  const velocityY = useRef(0);
  const spinRotation = useRef(0);
  const isInvincibleVisual = useRef(false);
  const lastHitTime = useRef(0);

  const armorMaterial = useMemo(() => new THREE.MeshStandardMaterial({ 
      color: playerState.isImmortalityActive ? '#ffffff' : color, 
      roughness: 0.3, 
      metalness: 0.8 
  }), [color, playerState.isImmortalityActive]);

  const glowMaterial = useMemo(() => new THREE.MeshBasicMaterial({ 
      color: playerState.isImmortalityActive ? '#ffff00' : '#ffffff' 
  }), [playerState.isImmortalityActive]);

  useEffect(() => {
    if (status === GameStatus.PLAYING) {
        setLane(startLane);
        targetX.current = startLane * LANE_WIDTH;
        if (groupRef.current) groupRef.current.position.y = 0;
    }
  }, [status, startLane]);

  const triggerJump = () => {
    if (!isJumping.current) {
        audio.playJump(false);
        isJumping.current = true;
        velocityY.current = JUMP_FORCE;
    }
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (status !== GameStatus.PLAYING) return;
      const maxLane = Math.floor(laneCount / 2);

      if (index === 1) {
        if (e.key.toLowerCase() === 'a') setLane(l => Math.max(l - 1, -maxLane));
        else if (e.key.toLowerCase() === 'd') setLane(l => Math.min(l + 1, maxLane));
        else if (e.key.toLowerCase() === 'w') triggerJump();
        else if (e.key.toLowerCase() === 's') activateImmortality(1);
      } else {
        if (e.key === 'ArrowLeft') setLane(l => Math.max(l - 1, -maxLane));
        else if (e.key === 'ArrowRight') setLane(l => Math.min(l + 1, maxLane));
        else if (e.key === 'ArrowUp') triggerJump();
        else if (e.key === 'Enter') activateImmortality(2);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [status, laneCount, index, activateImmortality]);

  useFrame((state, delta) => {
    if (!groupRef.current) return;
    if (status !== GameStatus.PLAYING) return;

    // Smooth movement
    targetX.current = lane * LANE_WIDTH;
    groupRef.current.position.x = THREE.MathUtils.lerp(groupRef.current.position.x, targetX.current, delta * 12);

    // Gravity & Jump
    if (isJumping.current) {
        groupRef.current.position.y += velocityY.current * delta;
        velocityY.current -= GRAVITY * delta;
        if (groupRef.current.position.y <= 0) {
            groupRef.current.position.y = 0;
            isJumping.current = false;
        }
    }

    // Banking
    groupRef.current.rotation.z = -(targetX.current - groupRef.current.position.x) * 0.3;

    // Animation
    const time = state.clock.elapsedTime * 20;
    if (!isJumping.current) {
        if (leftArmRef.current) leftArmRef.current.rotation.x = Math.sin(time) * 0.8;
        if (rightArmRef.current) rightArmRef.current.rotation.x = Math.sin(time + Math.PI) * 0.8;
        if (leftLegRef.current) leftLegRef.current.rotation.x = Math.sin(time + Math.PI) * 1.0;
        if (rightLegRef.current) rightLegRef.current.rotation.x = Math.sin(time) * 1.0;
        if (bodyRef.current) bodyRef.current.position.y = 1.1 + Math.abs(Math.sin(time)) * 0.05;
    }

    // Visual Feedback for damage/immortality
    const flicker = (playerState.isImmortalityActive || Date.now() - lastHitTime.current < 1500);
    if (flicker) {
        groupRef.current.visible = Math.floor(Date.now() / 100) % 2 === 0;
    } else {
        groupRef.current.visible = true;
    }
  });

  useEffect(() => {
     const checkHit = (e: any) => {
        if (e.detail?.playerIndex && e.detail.playerIndex !== index) return;
        if (playerState.isImmortalityActive || Date.now() - lastHitTime.current < 1500) return;
        
        lastHitTime.current = Date.now();
        audio.playDamage();
        takeDamage(index);
     };
     window.addEventListener('player-hit', checkHit as any);
     return () => window.removeEventListener('player-hit', checkHit as any);
  }, [index, playerState.isImmortalityActive, takeDamage]);

  return (
    <group ref={groupRef} userData={{ playerIndex: index }}>
      <group ref={bodyRef} position={[0, 1.1, 0]}>
        <mesh castShadow position={[0, 0.2, 0]} geometry={TORSO_GEO} material={armorMaterial} />
        <group position={[0, 0.6, 0]}>
            <mesh castShadow geometry={HEAD_GEO} material={armorMaterial} />
        </group>
        <group position={[0.3, 0.4, 0]} ref={rightArmRef}>
            <mesh position={[0, -0.25, 0]} castShadow geometry={ARM_GEO} material={armorMaterial} />
            <mesh position={[0, -0.55, 0]} geometry={JOINT_SPHERE_GEO} material={glowMaterial} />
        </group>
        <group position={[-0.3, 0.4, 0]} ref={leftArmRef}>
             <mesh position={[0, -0.25, 0]} castShadow geometry={ARM_GEO} material={armorMaterial} />
             <mesh position={[0, -0.55, 0]} geometry={JOINT_SPHERE_GEO} material={glowMaterial} />
        </group>
        <mesh position={[0, -0.15, 0]} geometry={HIPS_GEO} material={armorMaterial} />
        <group position={[0.12, -0.25, 0]} ref={rightLegRef}>
             <mesh position={[0, -0.35, 0]} castShadow geometry={LEG_GEO} material={armorMaterial} />
        </group>
        <group position={[-0.12, -0.25, 0]} ref={leftLegRef}>
             <mesh position={[0, -0.35, 0]} castShadow geometry={LEG_GEO} material={armorMaterial} />
        </group>
      </group>
      <mesh ref={shadowRef} position={[0, 0.02, 0]} rotation={[-Math.PI/2, 0, 0]} geometry={SHADOW_GEO}>
          <meshBasicMaterial color="#000000" opacity={0.3} transparent />
      </mesh>
    </group>
  );
};
