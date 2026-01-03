import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

const scene = new THREE.Scene();
scene.background = new THREE.Color(0xADD8E6);

const camera = new THREE.PerspectiveCamera(
    80,
    window.innerWidth / window.innerHeight,
    0.1,
    200
);
camera.position.set(15, 10, 0);

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
document.getElementById('canvas-container').appendChild(renderer.domElement);
const controls = new OrbitControls(camera, renderer.domElement);

const textureLoader = new THREE.TextureLoader();

const metalTexture = textureLoader.load('./metal.png');
metalTexture.wrapS = metalTexture.wrapT = THREE.RepeatWrapping;

const steelTexture = textureLoader.load('./steel.png');
steelTexture.wrapS = steelTexture.wrapT = THREE.RepeatWrapping;
steelTexture.repeat.set(4, 2);

const dirtTexture = textureLoader.load('./dirt.png');
dirtTexture.wrapS = dirtTexture.wrapT = THREE.RepeatWrapping;
dirtTexture.repeat.set(100, 100);

const metalMaterial = new THREE.MeshStandardMaterial({
    color: 0x202020,
    metalness: 0.6,
    map: metalTexture,
    roughness: 0.4
});

const yellowMaterial = new THREE.MeshStandardMaterial({
    color: 0xffa726,
    metalness: 0.6,
    map: steelTexture,
    roughness: 0.4
});

const wheelMaterial = new THREE.MeshStandardMaterial({
    color: 0x333333,
    metalness: 0.7,
    roughness: 0.7
});

const bucketMaterial = new THREE.MeshStandardMaterial({
    color: 0xff6f00,
    metalness: 0.8,
    roughness: 0.2
});

const trackMaterial = new THREE.MeshStandardMaterial({
    color: 0x000000,
});

const jointMaterial = new THREE.MeshStandardMaterial({
    color: 0x555555,
    metalness: 0.9,
    roughness: 0.1
});

const windowMaterial = new THREE.MeshPhysicalMaterial({
    color: 0x88ccff,
    metalness: 0,
    roughness: 0.1,
    transparent: true,
    opacity: 1,
    transmission: 0.9
});

const groundGeometry = new THREE.PlaneGeometry(200, 200);
const groundMaterial = new THREE.MeshPhysicalMaterial({
    color: 0x808080,
    map: dirtTexture,
});
const ground = new THREE.Mesh(groundGeometry, groundMaterial);
ground.rotation.x = -Math.PI / 2;
ground.receiveShadow = true;
scene.add(ground);

const ambientLight = new THREE.AmbientLight(0xffffff, 10);
scene.add(ambientLight);

const directionalLight = new THREE.DirectionalLight(0xffffff, 10);
directionalLight.position.set(50, 50, 50);
directionalLight.castShadow = true;
directionalLight.shadow.camera.left = -100;
directionalLight.shadow.camera.right = 100;
directionalLight.shadow.camera.top = 100;
directionalLight.shadow.camera.bottom = -100;
directionalLight.shadow.mapSize.width = 2000;
directionalLight.shadow.mapSize.height = 2000;
scene.add(directionalLight);

const pointLight = new THREE.PointLight(0xffaa00, 1000, 1000);
pointLight.position.set(10, 5, 10);
pointLight.castShadow = true;
scene.add(pointLight);

const spotLight = new THREE.SpotLight(0xffffff, 2000);
spotLight.position.set(-10, 10, 10);
spotLight.angle = Math.PI;
scene.add(spotLight);

class Excavator {
    constructor() {
        this.group = new THREE.Group();
        this.leftWheelRotation = 0;
        this.rightWheelRotation = 0;
        this.sideMovement = false;
        this.isMovingFront = false;
        this.isMovingBack = false;

        this.upLeftSegments = [];
        this.upRightSegments = [];
        this.downLeftSegments = [];
        this.downRightSegments = [];
        this.frontLeftSegments = [];
        this.frontRightSegments = [];
        this.backLeftSegments = [];
        this.backRightSegments = [];
        this.leftBarsGroup = [];
        this.rightBarsGroup = [];

        this.createBase();
        this.createWheels(-2.5);
        this.createWheels(2.5);
        this.createCabin();
        this.createArm();
    }

    createBase() {
        const baseBlackGeometry = new THREE.BoxGeometry(5, 0.3, 4.5);
        const baseBlack = new THREE.Mesh(baseBlackGeometry, metalMaterial);
        baseBlack.position.y = 2;
        baseBlack.castShadow = true;
        baseBlack.receiveShadow = true;
        this.group.add(baseBlack);

        const baseCylinderGeometry = new THREE.CylinderGeometry(2, 2, 0.4, 16);
        const baseCylinder = new THREE.Mesh(baseCylinderGeometry, metalMaterial);
        baseCylinder.position.y = 2.3;
        baseCylinder.castShadow = true;
        baseCylinder.receiveShadow = true;
        this.group.add(baseCylinder);
    }

    createWheels(xOffset) {
        this.wheelsGroup = new THREE.Group();
        this.trackGroup = new THREE.Group();
        const segmentGeometry = new THREE.BoxGeometry(1.9, 0.3, 0.4);

        for (let z = -3.7; z <= 3.3; z += 0.5) {
            const segment = new THREE.Mesh(segmentGeometry, trackMaterial);
            segment.position.set(0, 0.9, z);
            segment.castShadow = true;
            segment.receiveShadow = true;
            this.trackGroup.add(segment);
            if (xOffset > 0) {
                this.upRightSegments.push(segment);
            } else {
                this.upLeftSegments.push(segment);
            }

            const segment2 = new THREE.Mesh(segmentGeometry, trackMaterial);
            segment2.position.set(0, -0.7, z);
            segment2.castShadow = true;
            segment2.receiveShadow = true;
            this.trackGroup.add(segment2);
            if (xOffset > 0) {
                this.downRightSegments.push(segment2);
            } else {
                this.downLeftSegments.push(segment2);
            }
        }
        for (let y = -0.4; y <= 0.6; y += 0.5) {
            const segment = new THREE.Mesh(segmentGeometry, trackMaterial);
            segment.position.set(0, y, 3.8);
            segment.rotation.x = Math.PI / 2;
            segment.castShadow = true;
            segment.receiveShadow = true;
            this.trackGroup.add(segment);
            if (xOffset > 0) {
                this.frontRightSegments.push(segment);
            } else {
                this.frontLeftSegments.push(segment);
            }

            const segment2 = new THREE.Mesh(segmentGeometry, trackMaterial);
            segment2.position.set(0, y, -3.8);
            segment2.rotation.x = Math.PI / 2;
            segment2.castShadow = true;
            segment2.receiveShadow = true;
            this.trackGroup.add(segment2);
            if (xOffset > 0) {
                this.backRightSegments.push(segment2);
            } else {
                this.backLeftSegments.push(segment2);
            }
        }
        const wheelGeometry = new THREE.CylinderGeometry(0.7, 0.7, 1.4, 16);
        const wheelPositions = [-3, -1.5, 0, 1.5, 3];
        wheelPositions.forEach(z => {
            const wheel = new THREE.Mesh(wheelGeometry, wheelMaterial);
            wheel.rotation.z = Math.PI / 2;
            wheel.position.set(0, 0.1, z);
            wheel.castShadow = true;
            wheel.receiveShadow = true;
            this.wheelsGroup.add(wheel);
        });
        if (xOffset > 0) {
            const barsGroup = new THREE.Group();
            const wheelBarGeometry = new THREE.BoxGeometry(0.1, 0.3, 6);
            const wheelBarLeft = new THREE.Mesh(wheelBarGeometry, metalMaterial);
            const wheelBarRight = new THREE.Mesh(wheelBarGeometry, metalMaterial);
            wheelBarLeft.position.set(0.7, 0.4, 0);
            wheelBarRight.position.set(-0.7, 0.4, 0);
            barsGroup.add(wheelBarLeft);
            barsGroup.add(wheelBarRight);
            barsGroup.castShadow = true;
            barsGroup.receiveShadow = true;
            this.wheelsGroup.add(barsGroup);
            this.rightBarsGroup.push(barsGroup);
        } else {
            const barsGroup = new THREE.Group();
            const wheelBarGeometry = new THREE.BoxGeometry(0.1, 0.3, 6);
            const wheelBarLeft = new THREE.Mesh(wheelBarGeometry, metalMaterial);
            const wheelBarRight = new THREE.Mesh(wheelBarGeometry, metalMaterial);
            wheelBarLeft.position.set(0.7, 0.4, 0);
            wheelBarRight.position.set(-0.7, 0.4, 0);
            barsGroup.add(wheelBarLeft);
            barsGroup.add(wheelBarRight);
            barsGroup.castShadow = true;
            barsGroup.receiveShadow = true;
            this.wheelsGroup.add(barsGroup);
            this.leftBarsGroup.push(barsGroup);
        }
        this.wheelsGroup.position.set(xOffset, 0.9, 0);
        this.wheelsGroup.add(this.trackGroup);
        this.group.add(this.wheelsGroup);
    }

    createCabin() {
        this.cabinGroup = new THREE.Group();
        const baseGeometry = new THREE.BoxGeometry(6, 0.3, 8);
        this.base = new THREE.Mesh(baseGeometry, yellowMaterial);
        this.base.position.set(0, -0.15, 0);
        this.base.castShadow = true;
        this.base.receiveShadow = true;
        this.cabinGroup.add(this.base);

        for (let i = 0; i < 2; i++) {
            for (let j = 0; j < 2; j++) {
                const frameGeometry = new THREE.BoxGeometry(0.2, 4, 0.2);
                this.frame = new THREE.Mesh(frameGeometry, metalMaterial);
                this.frame.position.set(3 * j, 2, 1 + 3 * i);
                this.frame.castShadow = true;
                this.frame.receiveShadow = true;
                this.cabinGroup.add(this.frame);
            }
        }
        const windows = [
            { geometry: new THREE.BoxGeometry(2.8, 4, 0.1), position: [1.5, 2, 4] },
            { geometry: new THREE.BoxGeometry(2.8, 4, 0.1), position: [1.5, 2, 1] },
            { geometry: new THREE.BoxGeometry(0.1, 4, 2.8), position: [0, 2, 2.5] },
            { geometry: new THREE.BoxGeometry(0.1, 4, 2.8), position: [3, 2, 2.5] }
        ];

        for (let i = 0; i < windows.length; i++) {
            const window = new THREE.Mesh(windows[i].geometry, windowMaterial);
            window.position.set(...windows[i].position);
            this.cabinGroup.add(window);
        }
        const ceilingGeometry = new THREE.BoxGeometry(3.5, 0.2, 3.5);
        const ceiling = new THREE.Mesh(ceilingGeometry, metalMaterial);
        ceiling.position.set(1.5, 4, 2.5);
        ceiling.castShadow = true;
        ceiling.receiveShadow = true;
        this.cabinGroup.add(ceiling);

        const backCubeGeometry = new THREE.BoxGeometry(6, 2, 5);
        const backCube = new THREE.Mesh(backCubeGeometry, yellowMaterial);
        backCube.position.set(0, 1, -1.5);
        backCube.castShadow = true;
        backCube.receiveShadow = true;
        this.cabinGroup.add(backCube);

        const backCubeCeilingGeometry = new THREE.CylinderGeometry(2.5, 3, 0.5, 4, 1);
        const backCubeCeiling = new THREE.Mesh(backCubeCeilingGeometry, metalMaterial);
        backCubeCeiling.position.set(0, 2.2, -1.5);
        backCubeCeiling.rotation.y = Math.PI / 4;
        backCubeCeiling.castShadow = true;
        backCubeCeiling.receiveShadow = true;
        this.cabinGroup.add(backCubeCeiling);

        const lateralCubeGeometry = new THREE.BoxGeometry(3, 1, 3);
        const lateralCube = new THREE.Mesh(lateralCubeGeometry, yellowMaterial);
        lateralCube.position.set(-1.5, 0.5, 2.5);
        lateralCube.castShadow = true;
        lateralCube.receiveShadow = true;
        this.cabinGroup.add(lateralCube);

        for (let i = 0; i < 5; i++) {
            const stepGeometry = new THREE.PlaneGeometry(1.2, 0.1);
            const step = new THREE.Mesh(stepGeometry, jointMaterial);
            step.position.x = -3.01;
            step.position.y = 0.1 + i * 0.4;
            step.rotation.y = -Math.PI / 2;
            this.cabinGroup.add(step);
        }

        this.cabinGroup.position.set(0, 2.7, -1);
        this.group.add(this.cabinGroup);
    }

    createArm() {
        this.armPivot = new THREE.Group();
        this.armPivot.position.set(-1.5, 1.4, 2.5);
        this.cabinGroup.add(this.armPivot);

        this.arm1Group = new THREE.Group();
        const arm1Geometry = new THREE.BoxGeometry(0.9, 0.9, 7);
        this.arm1 = new THREE.Mesh(arm1Geometry, yellowMaterial);
        this.arm1.position.z = 3.5;
        this.arm1.castShadow = true;
        this.arm1.receiveShadow = true;
        this.arm1Group.add(this.arm1);
        const joint1Geometry = new THREE.CylinderGeometry(0.7, 0.7, 1.2, 16);
        const joint1 = new THREE.Mesh(joint1Geometry, jointMaterial);
        joint1.rotation.z = Math.PI / 2;
        joint1.castShadow = true;
        joint1.receiveShadow = true;
        this.arm1Group.add(joint1);
        this.armPivot.add(this.arm1Group);

        this.arm2Group = new THREE.Group();
        this.arm2Group.position.z = 7;
        const arm2Geometry = new THREE.BoxGeometry(0.7, 0.7, 5.5);
        this.arm2 = new THREE.Mesh(arm2Geometry, yellowMaterial);
        this.arm2.position.z = 2.75;
        this.arm2.castShadow = true;
        this.arm2.receiveShadow = true;
        this.arm2Group.add(this.arm2);
        const joint2 = new THREE.Mesh(joint1Geometry, jointMaterial);
        joint2.rotation.z = Math.PI / 2;
        joint2.scale.set(0.9, 0.9, 0.9);
        joint2.castShadow = true;
        joint2.receiveShadow = true;
        this.arm2Group.add(joint2);
        this.arm1Group.add(this.arm2Group);

        this.bucketGroup = new THREE.Group();
        this.bucketGroup.position.z = 5.5;
        this.createBucket();

        this.arm2Group.add(this.bucketGroup);
    }

    createBucket() {
        const bucketGroup = new THREE.Group();
        const jointGeometry = new THREE.CylinderGeometry(0.7, 0.7, 1.8, 16);
        const joint = new THREE.Mesh(jointGeometry, bucketMaterial);
        joint.rotation.z = Math.PI / 2;
        joint.scale.set(0.9, 0.9, 0.9);
        joint.castShadow = true;
        joint.receiveShadow = true;
        bucketGroup.add(joint);

        const bottomGeometry = new THREE.BoxGeometry(1.8, 0.1, 1.5);
        const bottom = new THREE.Mesh(bottomGeometry, bucketMaterial);
        bottom.position.set(0, 0.6, 1);
        bottom.castShadow = true;
        bottom.receiveShadow = true;
        bucketGroup.add(bottom);

        const backGeometry = new THREE.BoxGeometry(1.8, 1.2, 0.1);
        const back = new THREE.Mesh(backGeometry, bucketMaterial);
        back.position.set(0, 0, 0.3);
        back.castShadow = true;
        back.receiveShadow = true;
        bucketGroup.add(back);

        const frontGeometry = new THREE.BoxGeometry(1.8, 1.2, 0.1);
        const front = new THREE.Mesh(frontGeometry, bucketMaterial);
        front.position.set(0, 0, 1.7);
        front.castShadow = true;
        front.receiveShadow = true;
        bucketGroup.add(front);

        const sideGeometry = new THREE.BoxGeometry(0.1, 1.2, 1.5);
        const leftSide = new THREE.Mesh(sideGeometry, bucketMaterial);
        leftSide.position.set(-0.9, 0, 1);
        leftSide.castShadow = true;
        leftSide.receiveShadow = true;
        bucketGroup.add(leftSide);

        const rightSide = new THREE.Mesh(sideGeometry, bucketMaterial);
        rightSide.position.set(0.9, 0, 1);
        rightSide.castShadow = true;
        rightSide.receiveShadow = true;
        bucketGroup.add(rightSide);

        this.bucketGroup.add(bucketGroup);
    }

    moveLeftWheels(distance) {
        this.upLeftSegments.forEach(segment => {
            segment.position.z += distance;
            if (segment.position.z > maxWheelUpZ) {
                segment.position.z -= (maxWheelUpZ - minWheelUpZ);
            }
            if (segment.position.z < minWheelUpZ) {
                segment.position.z += (maxWheelUpZ - minWheelUpZ);
            }
        });

        this.downLeftSegments.forEach(segment => {
            segment.position.z -= distance;
            if (segment.position.z < minWheelUpZ) {
                segment.position.z += (maxWheelUpZ - minWheelUpZ);
            }
            if (segment.position.z > maxWheelUpZ) {
                segment.position.z -= (maxWheelUpZ - minWheelUpZ);
            }
        });

        this.frontLeftSegments.forEach(segment => {
            segment.position.y -= distance;
            if (segment.position.y < minWheelFrontY) {
                segment.position.y += (maxWheelFrontY - minWheelFrontY);
            }
            if (segment.position.y > maxWheelFrontY) {
                segment.position.y -= (maxWheelFrontY - minWheelFrontY);
            }
        });

        this.backLeftSegments.forEach(segment => {
            segment.position.y += distance;
            if (segment.position.y > maxWheelFrontY) {
                segment.position.y -= (maxWheelFrontY - minWheelFrontY);
            }
            if (segment.position.y < minWheelFrontY) {
                segment.position.y += (maxWheelFrontY - minWheelFrontY);
            }
        });
        this.leftWheelRotation += distance * 4;
        this.leftBarsGroup.forEach(barsGroup => {
            if (distance > 0) {
                barsGroup.position.z = Math.sin(this.leftWheelRotation) / 2.5;
                barsGroup.position.y = -0.3 + Math.cos(this.leftWheelRotation) / 2.5;
            } else {
                barsGroup.position.z = Math.sin(this.leftWheelRotation) / 2.5;
                barsGroup.position.y = -0.3 + Math.cos(this.leftWheelRotation) / 2.5;
            }
        });

    }

    moveRightWheels(distance) {
        this.upRightSegments.forEach(segment => {
            segment.position.z += distance;
            if (segment.position.z > maxWheelUpZ) {
                segment.position.z -= (maxWheelUpZ - minWheelUpZ);
            }
            if (segment.position.z < minWheelUpZ) {
                segment.position.z += (maxWheelUpZ - minWheelUpZ);
            }
        });

        this.downRightSegments.forEach(segment => {
            segment.position.z -= distance;
            if (segment.position.z < minWheelUpZ) {
                segment.position.z += (maxWheelUpZ - minWheelUpZ);
            }
            if (segment.position.z > maxWheelUpZ) {
                segment.position.z -= (maxWheelUpZ - minWheelUpZ);
            }
        });

        this.frontRightSegments.forEach(segment => {
            segment.position.y -= distance;
            if (segment.position.y < minWheelFrontY) {
                segment.position.y += (maxWheelFrontY - minWheelFrontY);
            }
            if (segment.position.y > maxWheelFrontY) {
                segment.position.y -= (maxWheelFrontY - minWheelFrontY);
            }
        });

        this.backRightSegments.forEach(segment => {
            segment.position.y += distance;
            if (segment.position.y > maxWheelFrontY) {
                segment.position.y -= (maxWheelFrontY - minWheelFrontY);
            }
            if (segment.position.y < minWheelFrontY) {
                segment.position.y += (maxWheelFrontY - minWheelFrontY);
            }
        });
        this.rightWheelRotation += distance * 4;
        this.rightBarsGroup.forEach(barsGroup => {
            if (distance > 0) {
                barsGroup.position.z = Math.sin(this.rightWheelRotation) / 2.5;
                barsGroup.position.y = -0.3 + Math.cos(this.rightWheelRotation) / 2.5;
            } else {
                barsGroup.position.z = Math.sin(this.rightWheelRotation) / 2.5;
                barsGroup.position.y = -0.3 + Math.cos(this.rightWheelRotation) / 2.5;
            }
        });

    }

    moveForward(distance) {
        if (distance > 0) {
            this.isMovingFront = true;
        } else {
            this.isMovingBack = true;
        }

        this.group.position.x += Math.sin(this.group.rotation.y) * distance;
        this.group.position.z += Math.cos(this.group.rotation.y) * distance;

        this.moveLeftWheels(distance / 5);
        this.moveRightWheels(distance / 5);

        if (this.sideMovement == true) {
            this.cabinGroup.rotation.z += Math.abs(distance / 10);
            if (this.cabinGroup.rotation.z > Math.PI / 40) {
                this.sideMovement = false;
                this.cabinGroup.rotation.z = Math.PI / 40;
            }
        } else {
            this.cabinGroup.rotation.z -= Math.abs(distance / 10);
            if (this.cabinGroup.rotation.z < -Math.PI / 40) {
                this.sideMovement = true;
                this.cabinGroup.rotation.z = -Math.PI / 40;
            }
        }


    }

    turnLeft(angle) {
        this.group.rotation.y += angle;
        if (this.isMovingFront) {
            this.moveLeftWheels(angle);
        } else if (this.isMovingBack) {
            this.moveRightWheels(-angle);
        } else {
            this.moveLeftWheels(angle);
            this.moveRightWheels(-angle);
        }
    }

    turnRight(angle) {
        this.group.rotation.y -= angle;
        if (this.isMovingFront) {
            this.moveRightWheels(angle);
        } else if (this.isMovingBack) {
            this.moveLeftWheels(-angle);
        } else {
            this.moveLeftWheels(-angle);
            this.moveRightWheels(angle);
        }
    }
}

const excavator = new Excavator();
scene.add(excavator.group);

const maxWheelUpZ = 3.8;
const minWheelUpZ = -3.7;
const maxWheelFrontY = 0.9;
const minWheelFrontY = -0.6;
const moveSpeed = 0.1;
const turnSpeed = 0.02;
const armSpeed = 0.02;

excavator.arm1Group.rotation.x = -Math.PI / 6;
excavator.arm2Group.rotation.x = Math.PI / 3;
excavator.bucketGroup.rotation.x = Math.PI / 4;

const keys = {};
window.addEventListener('keydown', (e) => { keys[e.key] = true; });
window.addEventListener('keyup', (e) => { keys[e.key] = false; });

function animate() {
    requestAnimationFrame(animate);

    excavator.isMovingFront = false;
    excavator.isMovingBack = false;

    if (keys['w']) excavator.moveForward(moveSpeed);
    if (keys['s']) excavator.moveForward(-moveSpeed);
    if (keys['a']) excavator.turnLeft(turnSpeed);
    if (keys['d']) excavator.turnRight(turnSpeed);

    if (keys['q']) excavator.cabinGroup.rotation.y += armSpeed;
    if (keys['e']) excavator.cabinGroup.rotation.y -= armSpeed;

    if (keys['1']) excavator.arm1Group.rotation.x = Math.min(excavator.arm1Group.rotation.x + armSpeed, 0);
    if (keys['2']) excavator.arm1Group.rotation.x = Math.max(excavator.arm1Group.rotation.x - armSpeed, -7 * Math.PI / 10);

    if (keys['3']) excavator.arm2Group.rotation.x = Math.min(excavator.arm2Group.rotation.x + armSpeed, 2 * Math.PI / 3);
    if (keys['4']) excavator.arm2Group.rotation.x = Math.max(excavator.arm2Group.rotation.x - armSpeed, 0);

    if (keys['5']) excavator.bucketGroup.rotation.x = Math.min(excavator.bucketGroup.rotation.x + armSpeed, Math.PI / 2);
    if (keys['6']) excavator.bucketGroup.rotation.x = Math.max(excavator.bucketGroup.rotation.x - armSpeed, -Math.PI / 4);

    const previousCameraDiff = new THREE.Vector3(
        camera.position.x - controls.target.x,
        camera.position.y - controls.target.y,
        camera.position.z - controls.target.z
    );

    controls.target.set(excavator.group.position.x, excavator.group.position.y, excavator.group.position.z);

    camera.position.set(
        controls.target.x + previousCameraDiff.x,
        controls.target.y + previousCameraDiff.y,
        controls.target.z + previousCameraDiff.z
    );

    renderer.render(scene, camera);
}

animate();
