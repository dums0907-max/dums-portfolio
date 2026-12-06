import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { RoundedBox } from '@react-three/drei';
import { useEffect, useRef, useState, type ReactNode, type RefObject } from 'react';
import {
  BoxGeometry,
  Color,
  Group,
  Mesh,
  MeshStandardMaterial,
  PerspectiveCamera,
  TorusGeometry,
  IcosahedronGeometry,
  SphereGeometry,
  Vector3,
} from 'three';
import type { ViewId } from '../config/site';
import { subscribeToDeviceTilt } from '../utils/deviceTilt';

interface LaptopExperienceProps {
  activeView: ViewId;
  reducedMotion: boolean;
  scrollRef: RefObject<HTMLElement | null>;
  children: ReactNode;
}

const BODY_MATERIAL = new MeshStandardMaterial({
  color: '#c9bba8',
  metalness: 0.58,
  roughness: 0.3,
});
const BEZEL_MATERIAL = new MeshStandardMaterial({
  color: '#252321',
  metalness: 0.18,
  roughness: 0.36,
});
const SCREEN_MATERIAL = new MeshStandardMaterial({
  color: '#f9ecd8',
  emissive: '#3e332a',
  emissiveIntensity: 0.16,
  roughness: 0.72,
});
const KEY_MATERIAL = new MeshStandardMaterial({
  color: '#524b44',
  metalness: 0.12,
  roughness: 0.6,
});
const TRACKPAD_MATERIAL = new MeshStandardMaterial({
  color: '#d8cbb8',
  metalness: 0.42,
  roughness: 0.36,
});

const KEY_GEOMETRY = new BoxGeometry(0.34, 0.045, 0.18);
const HINGE_GEOMETRY = new BoxGeometry(6.6, 0.13, 0.18);
const TORUS_GEOMETRY = new TorusGeometry(0.42, 0.018, 8, 48);
const ICOSAHEDRON_GEOMETRY = new IcosahedronGeometry(0.34, 1);
const SPHERE_GEOMETRY = new SphereGeometry(0.12, 16, 16);
const WARM_ACCENT = new MeshStandardMaterial({
  color: '#a85f43',
  metalness: 0.18,
  roughness: 0.38,
});
const CREAM_ACCENT = new MeshStandardMaterial({
  color: '#e5c7a6',
  metalness: 0.12,
  roughness: 0.5,
});

const VIEW_INDEX: Record<ViewId, number> = {
  home: 0,
  about: 1,
  skills: 2,
  work: 3,
  education: 4,
  contact: 5,
};

const DEVICE_MOTION_SMOOTHING_RATE = 12;

const SCREEN_CORNERS = [
  [-4.06, 2.29, 0.0175],
  [4.06, 2.29, 0.0175],
  [4.06, -2.29, 0.0175],
  [-4.06, -2.29, 0.0175],
] as const;

function solveScreenHomography(
  width: number,
  height: number,
  corners: readonly { x: number; y: number }[],
) {
  const source = [
    { x: 0, y: 0 },
    { x: width, y: 0 },
    { x: width, y: height },
    { x: 0, y: height },
  ];
  const rows: number[][] = [];

  source.forEach(({ x, y }, index) => {
    const { x: targetX, y: targetY } = corners[index];
    rows.push([x, y, 1, 0, 0, 0, -targetX * x, -targetX * y, targetX]);
    rows.push([0, 0, 0, x, y, 1, -targetY * x, -targetY * y, targetY]);
  });

  for (let column = 0; column < 8; column += 1) {
    let pivot = column;
    for (let row = column + 1; row < 8; row += 1) {
      if (Math.abs(rows[row][column]) > Math.abs(rows[pivot][column])) {
        pivot = row;
      }
    }

    if (Math.abs(rows[pivot][column]) < 1e-10) return null;
    [rows[column], rows[pivot]] = [rows[pivot], rows[column]];

    const divisor = rows[column][column];
    for (let entry = column; entry <= 8; entry += 1) {
      rows[column][entry] /= divisor;
    }

    for (let row = 0; row < 8; row += 1) {
      if (row === column) continue;
      const factor = rows[row][column];
      for (let entry = column; entry <= 8; entry += 1) {
        rows[row][entry] -= factor * rows[column][entry];
      }
    }
  }

  return rows.map((row) => row[8]);
}

type LaptopModelProps = Pick<
  LaptopExperienceProps,
  'activeView' | 'reducedMotion' | 'scrollRef'
> & {
  screenOverlayRef: RefObject<HTMLDivElement | null>;
};

function LaptopModel({
  activeView,
  reducedMotion,
  scrollRef,
  screenOverlayRef,
}: LaptopModelProps) {
  const laptopRef = useRef<Group>(null);
  const screenRef = useRef<Mesh>(null);
  const ringRef = useRef<Mesh>(null);
  const crystalRef = useRef<Mesh>(null);
  const beadRef = useRef<Mesh>(null);
  const pointer = useRef({ x: 0, y: 0 });
  const deviceTilt = useRef({ x: 0, y: 0 });
  const projectedCorners = useRef(SCREEN_CORNERS.map(() => new Vector3()));
  const screenCenter = useRef(new Vector3());
  const worldScale = useRef(new Vector3());
  const cameraRef = useRef<PerspectiveCamera | null>(null);
  const { viewport, invalidate, camera, size } = useThree();

  useEffect(() => {
    cameraRef.current =
      camera instanceof PerspectiveCamera ? camera : null;
  }, [camera]);

  useEffect(() => {
    const handlePointerMove = (event: PointerEvent) => {
      if (event.pointerType === 'touch') return;
      pointer.current.x = (event.clientX / window.innerWidth) * 2 - 1;
      pointer.current.y = (event.clientY / window.innerHeight) * 2 - 1;
      if (reducedMotion) invalidate();
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    return () => window.removeEventListener('pointermove', handlePointerMove);
  }, [invalidate, reducedMotion]);

  useEffect(
    () =>
      subscribeToDeviceTilt((sample) => {
        deviceTilt.current.x = sample.x;
        deviceTilt.current.y = sample.y;
      }),
    [],
  );

  useFrame((state, delta) => {
    const laptop = laptopRef.current;
    if (!laptop) return;

    const activeCamera = cameraRef.current;
    const isPhoneViewport = Math.min(size.width, size.height) <= 520;
    const targetFov = isPhoneViewport ? 32 : 36;
    if (
      activeCamera &&
      Math.abs(activeCamera.fov - targetFov) > 0.01
    ) {
      activeCamera.fov +=
        (targetFov - activeCamera.fov) * (1 - Math.exp(-5 * delta));
      if (Math.abs(activeCamera.fov - targetFov) < 0.05) {
        activeCamera.fov = targetFov;
      }
      activeCamera.updateProjectionMatrix();
    }

    const scrollElement = scrollRef.current;
    const scrollRange = scrollElement
      ? scrollElement.scrollHeight - scrollElement.clientHeight
      : 0;
    const scrollProgress =
      scrollElement && scrollRange > 0
        ? Math.min(1, Math.max(0, scrollElement.scrollTop / scrollRange))
        : 0;
    const laptopScrollProgress = isPhoneViewport ? 0 : scrollProgress;
    const routeProgress = VIEW_INDEX[activeView] / 5;
    const smooth =
      1 -
      Math.exp(
        -(isPhoneViewport ? DEVICE_MOTION_SMOOTHING_RATE : 4.4) * delta,
      );
    const compactScale = Math.min(1, viewport.width / 9.2);
    const deviceX = isPhoneViewport ? deviceTilt.current.x : 0;
    const deviceY = isPhoneViewport ? deviceTilt.current.y : 0;
    const targetX = reducedMotion
      ? 0
      : pointer.current.y * -0.035 +
        laptopScrollProgress * 0.035 -
        deviceY * 0.045;
    const targetY = reducedMotion
      ? 0
      : pointer.current.x * 0.075 +
        (routeProgress - 0.5) * 0.035 +
        deviceX * 0.075;
    const targetZ =
      reducedMotion || !isPhoneViewport ? 0 : deviceX * -0.035;
    const targetYPosition = -0.22 + laptopScrollProgress * 0.12;

    laptop.rotation.x += (targetX - laptop.rotation.x) * smooth;
    laptop.rotation.y += (targetY - laptop.rotation.y) * smooth;
    laptop.rotation.z += (targetZ - laptop.rotation.z) * smooth;
    laptop.position.y += (targetYPosition - laptop.position.y) * smooth;
    laptop.scale.setScalar(compactScale);

    const screen = screenRef.current;
    const overlay = screenOverlayRef.current;
    if (screen && overlay && activeCamera) {
      laptop.updateMatrixWorld(true);
      screen.updateWorldMatrix(true, false);
      activeCamera.updateMatrixWorld();

      screen.getWorldPosition(screenCenter.current);
      screenCenter.current.applyMatrix4(activeCamera.matrixWorldInverse);
      const screenDepth = -screenCenter.current.z;

      if (screenDepth > 0) {
        screen.getWorldScale(worldScale.current);
        const pixelsPerWorldUnit =
          size.height /
          (2 * screenDepth * Math.tan((activeCamera.fov * Math.PI) / 360));
        const screenWidth = Math.round(
          8.12 * worldScale.current.x * pixelsPerWorldUnit,
        );
        const screenHeight = Math.round(
          4.58 * worldScale.current.y * pixelsPerWorldUnit,
        );
        const corners = SCREEN_CORNERS.map(([x, y, z], index) => {
          const point = projectedCorners.current[index]
            .set(x, y, z)
            .applyMatrix4(screen.matrixWorld)
            .project(camera);
          return {
            x: ((point.x + 1) * size.width) / 2,
            y: ((1 - point.y) * size.height) / 2,
          };
        });
        const homography = solveScreenHomography(
          screenWidth,
          screenHeight,
          corners,
        );

        if (homography) {
          const [a, b, c, d, e, f, g, h] = homography;
          const matrix = [
            a, d, 0, g,
            b, e, 0, h,
            0, 0, 1, 0,
            c, f, 0, 1,
          ];
          const overlayWidth = `${screenWidth}px`;
          const overlayHeight = `${screenHeight}px`;
          if (overlay.style.width !== overlayWidth) {
            overlay.style.width = overlayWidth;
          }
          if (overlay.style.height !== overlayHeight) {
            overlay.style.height = overlayHeight;
          }
          overlay.style.transform = `matrix3d(${matrix.join(',')})`;
          overlay.style.visibility = 'visible';
        }
      }
    }

    if (!reducedMotion) {
      const time = state.clock.elapsedTime;
      if (ringRef.current) {
        ringRef.current.rotation.z += delta * 0.18;
        ringRef.current.position.y = 1.95 + Math.sin(time * 0.55) * 0.09;
      }
      if (crystalRef.current) {
        crystalRef.current.rotation.x += delta * 0.12;
        crystalRef.current.rotation.y += delta * 0.16;
        crystalRef.current.position.y = -0.25 + Math.sin(time * 0.48 + 1) * 0.1;
      }
      if (beadRef.current) {
        beadRef.current.position.y = 1.2 + Math.sin(time * 0.62 + 2) * 0.08;
      }
    }
  });

  return (
    <>
      <ambientLight intensity={1.35} />
      <directionalLight
        position={[-5, 7, 8]}
        intensity={2.2}
        color="#fff4e5"
      />
      <pointLight position={[5, 2, 4]} intensity={0.65} color="#d48a63" />
      <pointLight position={[-5, -2, -2]} intensity={0.5} color="#e8d4b8" />

      <group ref={laptopRef} position={[0, -0.22, 0]}>
        <mesh
          position={[0, -2.72, -0.05]}
          rotation={[-Math.PI / 2, 0, 0]}
          scale={[4.7, 1.65, 1]}
          receiveShadow
        >
          <circleGeometry args={[1, 64]} />
          <meshBasicMaterial
            color="#2a211b"
            transparent
            opacity={0.12}
            depthWrite={false}
          />
        </mesh>

        <group position={[0, -2.16, -1.08]}>
          <RoundedBox
            args={[8.55, 0.22, 2.82]}
            radius={0.1}
            smoothness={4}
            material={BODY_MATERIAL}
            castShadow
            receiveShadow
          />

          <mesh
            geometry={HINGE_GEOMETRY}
            material={BEZEL_MATERIAL}
            position={[0, 0.12, -1.23]}
            castShadow
          />

          {Array.from({ length: 4 }, (_, row) =>
            Array.from({ length: 14 }, (_, column) => {
              const x = (column - 6.5) * 0.43 + (row === 3 ? 0.06 : 0);
              const z = -0.82 + row * 0.27;
              return (
                <mesh
                  key={`${row}-${column}`}
                  geometry={KEY_GEOMETRY}
                  material={KEY_MATERIAL}
                  position={[x, 0.145, z]}
                  castShadow
                />
              );
            }),
          )}

          <RoundedBox
            args={[1.7, 0.035, 0.66]}
            radius={0.07}
            smoothness={3}
            material={TRACKPAD_MATERIAL}
            position={[0, 0.134, 0.92]}
          />
        </group>

        <group
          position={[0, -2.05, -1.1]}
          rotation={[-0.075, 0, 0]}
        >
          <RoundedBox
            args={[8.5, 4.82, 0.24]}
            radius={0.13}
            smoothness={5}
            material={BEZEL_MATERIAL}
            position={[0, 2.28, 0]}
            castShadow
          />
          <RoundedBox
            ref={screenRef}
            args={[8.12, 4.58, 0.035]}
            radius={0.075}
            smoothness={4}
            material={SCREEN_MATERIAL}
            position={[0, 2.28, 0.14]}
          />
        </group>
      </group>

      <mesh
        ref={ringRef}
        geometry={TORUS_GEOMETRY}
        material={WARM_ACCENT}
        position={[-4.7, 1.95, -0.8]}
        rotation={[0.5, 0.8, 0.3]}
      />
      <mesh
        ref={crystalRef}
        geometry={ICOSAHEDRON_GEOMETRY}
        material={CREAM_ACCENT}
        position={[4.5, -0.25, -0.65]}
        rotation={[0.4, 0.2, 0.5]}
      />
      <mesh
        ref={beadRef}
        geometry={SPHERE_GEOMETRY}
        material={WARM_ACCENT}
        position={[4.2, 1.2, 0.1]}
      />
    </>
  );
}

function LaptopCanvas({
  activeView,
  reducedMotion,
  scrollRef,
  screenOverlayRef,
}: LaptopModelProps) {
  return (
    <Canvas
      className="laptop-webgl-canvas"
      dpr={[1, 1.35]}
      camera={{ position: [0, 0.1, 10], fov: 36, near: 0.1, far: 80 }}
      frameloop={reducedMotion ? 'demand' : 'always'}
      gl={{ alpha: true, antialias: true, powerPreference: 'low-power' }}
      shadows
      onCreated={({ gl }) => {
        gl.setClearColor(new Color('#000000'), 0);
        gl.shadowMap.enabled = true;
      }}
    >
      <LaptopModel
        activeView={activeView}
        reducedMotion={reducedMotion}
        scrollRef={scrollRef}
        screenOverlayRef={screenOverlayRef}
      />
    </Canvas>
  );
}

export default function LaptopExperience({
  activeView,
  reducedMotion,
  scrollRef,
  children,
}: LaptopExperienceProps) {
  const [lowMemory] = useState(() => {
    if (typeof navigator === 'undefined') return false;
    const memory = (navigator as Navigator & { deviceMemory?: number }).deviceMemory;
    return typeof memory === 'number' && memory <= 4;
  });
  const screenOverlayRef = useRef<HTMLDivElement>(null);

  if (reducedMotion || lowMemory || typeof WebGLRenderingContext === 'undefined') {
    return (
      <div className="laptop-static-layout">
        <div className="laptop-static-bezel">
          <div
            className="laptop-screen-ui laptop-screen-ui--static laptop-screen-ui--3d"
            data-active-view={activeView}
          >
            {children}
          </div>
        </div>
        <div className="laptop-static-base" aria-hidden="true" />
      </div>
    );
  }

  return (
    <div className="laptop-experience" data-active-view={activeView}>
      <LaptopCanvas
        activeView={activeView}
        reducedMotion={reducedMotion}
        scrollRef={scrollRef}
        screenOverlayRef={screenOverlayRef}
      />
      <div className="laptop-screen-overlay" ref={screenOverlayRef}>
        <div
          className="laptop-screen-ui laptop-screen-ui--3d"
          data-active-view={activeView}
        >
          {children}
        </div>
      </div>
    </div>
  );
}
