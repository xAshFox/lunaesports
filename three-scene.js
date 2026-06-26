// 3D Minecraft Scene - programmatically generating pixel art textures to avoid CORS issues
window.addEventListener('DOMContentLoaded', () => {
    const container = document.querySelector('.hero-3d-container');
    const canvas = document.getElementById('canvas3d');
    
    if (!canvas || !container) return;

    // 1. Scene Setup
    const scene = new THREE.Scene();
    
    // 2. Camera Setup
    const camera = new THREE.PerspectiveCamera(45, container.clientWidth / container.clientHeight, 0.1, 100);
    camera.position.set(0, 2.2, 5.5);
    camera.lookAt(0, 0, 0);

    // 3. Renderer Setup
    const renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: true, alpha: true });
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;

    // 4. Lights
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.45);
    scene.add(ambientLight);

    const dirLight = new THREE.DirectionalLight(0xffffff, 0.8);
    dirLight.position.set(5, 8, 5);
    dirLight.castShadow = true;
    scene.add(dirLight);

    const pointLight = new THREE.PointLight(0x00d2ff, 1.2, 10);
    pointLight.position.set(0, 1.5, 0);
    scene.add(pointLight);

    // Helper: Dynamic Pixel Art Canvas Generators
    function createGrassTopTexture() {
        const size = 16;
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');
        
        const greens = ['#2ecc71', '#27ae60', '#2dd06f', '#1eb057', '#34db7a', '#16a085'];
        
        for (let x = 0; x < size; x++) {
            for (let y = 0; y < size; y++) {
                ctx.fillStyle = greens[Math.floor(Math.random() * greens.length)];
                ctx.fillRect(x, y, 1, 1);
            }
        }
        return canvas;
    }

    function createGrassSideTexture() {
        const size = 16;
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');
        
        const greens = ['#2ecc71', '#27ae60', '#2dd06f', '#1eb057'];
        const browns = ['#8b5a2b', '#734a22', '#5c3a1a', '#4a2f15', '#6b431e'];
        
        for (let x = 0; x < size; x++) {
            for (let y = 0; y < size; y++) {
                // Grass drop down on sides
                let isGrass = false;
                if (y < 4) {
                    isGrass = true;
                } else if (y < 8) {
                    // Random grass hanging pieces
                    const noise = Math.sin(x * 1.5) * 2 + Math.cos(x * 0.8) * 1.5 + 4.5;
                    if (y < noise) {
                        isGrass = true;
                    }
                }
                
                if (isGrass) {
                    ctx.fillStyle = greens[Math.floor(Math.random() * greens.length)];
                } else {
                    ctx.fillStyle = browns[Math.floor(Math.random() * browns.length)];
                }
                ctx.fillRect(x, y, 1, 1);
            }
        }
        return canvas;
    }

    function createDirtTexture() {
        const size = 16;
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');
        
        const browns = ['#8b5a2b', '#734a22', '#5c3a1a', '#4a2f15', '#6b431e'];
        
        for (let x = 0; x < size; x++) {
            for (let y = 0; y < size; y++) {
                ctx.fillStyle = browns[Math.floor(Math.random() * browns.length)];
                ctx.fillRect(x, y, 1, 1);
            }
        }
        return canvas;
    }

    function createDiamondSideTexture() {
        const size = 16;
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');
        
        const stones = ['#7f8c8d', '#95a5a6', '#6c7a89', '#bdc3c7', '#5f6f81'];
        const diamonds = ['#00d2ff', '#e0ffff', '#33e0ff', '#00a8cc'];
        
        // Base stone
        for (let x = 0; x < size; x++) {
            for (let y = 0; y < size; y++) {
                ctx.fillStyle = stones[Math.floor(Math.random() * stones.length)];
                ctx.fillRect(x, y, 1, 1);
            }
        }
        
        // Diamond ore pattern overlay
        const oreClusters = [
            [2, 3], [3, 3], [3, 4],
            [9, 4], [10, 5], [9, 5],
            [12, 10], [13, 11], [12, 11],
            [4, 11], [5, 12], [5, 11],
            [8, 8], [9, 8], [8, 9]
        ];
        
        oreClusters.forEach(([ox, oy]) => {
            ctx.fillStyle = diamonds[Math.floor(Math.random() * diamonds.length)];
            ctx.fillRect(ox, oy, 1, 1);
        });

        return canvas;
    }

    // 5. Materials Assemblies
    // Grass Block Materials
    const grassTopTexture = new THREE.CanvasTexture(createGrassTopTexture());
    const grassSideTexture = new THREE.CanvasTexture(createGrassSideTexture());
    const dirtTexture = new THREE.CanvasTexture(createDirtTexture());
    
    // Nearest neighbor filtering for pixel art scaling
    [grassTopTexture, grassSideTexture, dirtTexture].forEach(tex => {
        tex.magFilter = THREE.NearestFilter;
        tex.minFilter = THREE.NearestFilter;
    });

    const grassSideMat = new THREE.MeshStandardMaterial({ map: grassSideTexture, roughness: 0.8 });
    const grassTopMat = new THREE.MeshStandardMaterial({ map: grassTopTexture, roughness: 0.6 });
    const dirtMat = new THREE.MeshStandardMaterial({ map: dirtTexture, roughness: 0.9 });

    const grassMaterials = [
        grassSideMat, // Right
        grassSideMat, // Left
        grassTopMat,  // Top
        dirtMat,      // Bottom
        grassSideMat, // Front
        grassSideMat  // Back
    ];

    // Diamond Block Materials
    const diamondSideTexture = new THREE.CanvasTexture(createDiamondSideTexture());
    diamondSideTexture.magFilter = THREE.NearestFilter;
    diamondSideTexture.minFilter = THREE.NearestFilter;
    
    const diamondMat = new THREE.MeshStandardMaterial({ 
        map: diamondSideTexture, 
        roughness: 0.5,
        metalness: 0.1,
        emissive: new THREE.Color(0x00d2ff),
        emissiveIntensity: 0.15
    });
    
    const diamondMaterials = Array(6).fill(diamondMat);

    // 6. Mesh Creation
    const geometry = new THREE.BoxGeometry(2, 2, 2);
    const blockMesh = new THREE.Mesh(geometry, grassMaterials);
    blockMesh.castShadow = true;
    blockMesh.receiveShadow = true;
    scene.add(blockMesh);

    // 7. Mini Floating Island Details (adding a voxel base for high-fidelity look)
    const baseGroup = new THREE.Group();
    scene.add(baseGroup);
    baseGroup.add(blockMesh);

    // Add smaller floating particles around it
    const particles = [];
    const particleGeometry = new THREE.BoxGeometry(0.12, 0.12, 0.12);
    const particleMat = new THREE.MeshStandardMaterial({ 
        color: 0x2ecc71, 
        emissive: 0x2ecc71, 
        emissiveIntensity: 0.3 
    });
    
    for (let i = 0; i < 12; i++) {
        const particle = new THREE.Mesh(particleGeometry, particleMat);
        // Random position surrounding the block
        particle.position.set(
            (Math.random() - 0.5) * 4,
            (Math.random() - 0.5) * 3 - 0.8,
            (Math.random() - 0.5) * 4
        );
        particle.userData = {
            speedY: 0.01 + Math.random() * 0.015,
            rotationSpeed: Math.random() * 0.05,
            originalY: particle.position.y,
            floatRange: 0.25 + Math.random() * 0.25,
            floatOffset: Math.random() * Math.PI * 2
        };
        scene.add(particle);
        particles.push(particle);
    }

    // 8. Interaction State
    let mouse = { x: 0, y: 0 };
    let targetRotation = { x: 0, y: 0 };
    let currentRotation = { x: 0, y: 0 };
    let blockState = 'grass'; // 'grass' or 'diamond'
    let isHovering = false;
    let targetScale = 1.0;
    
    const raycaster = new THREE.Raycaster();

    // Mouse Move Handling (parallax rotation)
    window.addEventListener('mousemove', (e) => {
        const rect = canvas.getBoundingClientRect();
        const x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        const y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
        
        // Raycast check
        if (x >= -1 && x <= 1 && y >= -1 && y <= 1) {
            mouse.x = x;
            mouse.y = y;
            
            raycaster.setFromCamera(mouse, camera);
            const intersects = raycaster.intersectObject(blockMesh);
            
            if (intersects.length > 0) {
                if (!isHovering) {
                    isHovering = true;
                    document.body.style.cursor = 'pointer';
                    targetScale = 1.15;
                    // Trigger diamond transformation
                    blockMesh.material = diamondMaterials;
                    blockState = 'diamond';
                    pointLight.color.setHex(0x00d2ff);
                    pointLight.intensity = 2.5;
                    particleMat.color.setHex(0x00d2ff);
                    particleMat.emissive.setHex(0x00d2ff);
                }
                
                // Tilt cube slightly towards pointer
                targetRotation.y = x * 0.8;
                targetRotation.x = -y * 0.8;
            } else {
                resetHoverState();
            }
        } else {
            resetHoverState();
        }
    });

    function resetHoverState() {
        if (isHovering) {
            isHovering = false;
            document.body.style.cursor = 'default';
            targetScale = 1.0;
            // Trigger grass restoration
            blockMesh.material = grassMaterials;
            blockState = 'grass';
            pointLight.color.setHex(0x2ecc71);
            pointLight.intensity = 1.2;
            particleMat.color.setHex(0x2ecc71);
            particleMat.emissive.setHex(0x2ecc71);
        }
        
        // Slow constant rotate targets
        targetRotation.x = 0;
        targetRotation.y = 0;
    }

    // Click handler: Spin cube rapidly on click
    window.addEventListener('click', (e) => {
        if (!isHovering) return;
        
        // Trigger quick full spin
        currentRotation.y += Math.PI * 2;
        currentRotation.x += Math.PI;
        
        // Play synthetic pop sound using Web Audio API
        triggerBlockPopSound();
    });

    // Sound Generator (Web Audio API)
    let audioCtx = null;
    function triggerBlockPopSound() {
        try {
            if (!audioCtx) {
                audioCtx = new (window.AudioContext || window.webkitAudioContext)();
            }
            if (audioCtx.state === 'suspended') {
                audioCtx.resume();
            }
            
            const osc = audioCtx.createOscillator();
            const gain = audioCtx.createGain();
            
            osc.connect(gain);
            gain.connect(audioCtx.destination);
            
            // Pop sound (low to high slide quickly)
            osc.type = 'triangle';
            osc.frequency.setValueAtTime(120, audioCtx.currentTime);
            osc.frequency.exponentialRampToValueAtTime(400, audioCtx.currentTime + 0.12);
            
            gain.gain.setValueAtTime(0.15, audioCtx.currentTime);
            gain.gain.linearRampToValueAtTime(0.01, audioCtx.currentTime + 0.12);
            
            osc.start();
            osc.stop(audioCtx.currentTime + 0.12);
        } catch(err) {
            // Audio context blocked or not supported
        }
    }

    // Resize Handler
    window.addEventListener('resize', () => {
        const width = container.clientWidth;
        const height = container.clientHeight;
        
        camera.aspect = width / height;
        camera.updateProjectionMatrix();
        
        renderer.setSize(width, height);
    });

    // 9. Animation Loop
    const clock = new THREE.Clock();

    function animate() {
        requestAnimationFrame(animate);
        
        const elapsedTime = clock.getElapsedTime();
        
        // Automatic floating idle animation (island bobbing)
        baseGroup.position.y = Math.sin(elapsedTime * 1.5) * 0.15;
        
        // Handle Hover & Parallax interpolations
        if (isHovering) {
            // Lerp to target mouse tilt
            currentRotation.y += (targetRotation.y - currentRotation.y) * 0.1;
            currentRotation.x += (targetRotation.x - currentRotation.x) * 0.1;
            
            // Spin block slightly on Z for extra dynamism
            blockMesh.rotation.z = Math.sin(elapsedTime * 3) * 0.05;
        } else {
            // Idle spinning
            currentRotation.y += 0.006;
            currentRotation.x = Math.sin(elapsedTime * 0.5) * 0.15;
            blockMesh.rotation.z = 0;
        }
        
        blockMesh.rotation.y = currentRotation.y;
        blockMesh.rotation.x = currentRotation.x;
        
        // Scale interpolations (expansion on hover)
        const scaleSpeed = 0.15;
        blockMesh.scale.x += (targetScale - blockMesh.scale.x) * scaleSpeed;
        blockMesh.scale.y += (targetScale - blockMesh.scale.y) * scaleSpeed;
        blockMesh.scale.z += (targetScale - blockMesh.scale.z) * scaleSpeed;

        // Particle floating
        particles.forEach(p => {
            p.position.y = p.userData.originalY + Math.sin(elapsedTime * 2 + p.userData.floatOffset) * p.userData.floatRange;
            p.rotation.x += p.userData.rotationSpeed;
            p.rotation.y += p.userData.rotationSpeed;
        });
        
        // Rotate light slightly
        pointLight.position.x = Math.sin(elapsedTime * 2) * 1.2;
        pointLight.position.z = Math.cos(elapsedTime * 2) * 1.2;

        renderer.render(scene, camera);
    }
    
    animate();
});
