/**
 * Vision Pro 沉浸式体验 - 主 JavaScript
 * 支持空间计算、手势交互、3D 渲染
 */

class VisionProExperience {
    constructor() {
        this.canvas = null;
        this.scene = null;
        this.camera = null;
        this.renderer = null;
        this.particles = null;
        this.clock = new THREE.Clock();
        this.mouse = new THREE.Vector2();
        this.targetMouse = new THREE.Vector2();
        this.isHovering = false;
        this.currentMode = 'cosmos';
        this.settings = {
            audio: true,
            particles: true,
            motion: true
        };

        this.colorThemes = {
            purple: { primary: '#667eea', secondary: '#764ba2' },
            blue: { primary: '#00c6ff', secondary: '#0072ff' },
            sunset: { primary: '#f093fb', secondary: '#f5576c' },
            emerald: { primary: '#4facfe', secondary: '#00f2fe' }
        };

        this.init();
    }

    async init() {
        // 等待 DOM 加载完成
        await this.waitForDOM();

        // 初始化 Three.js 场景
        this.initThreeJS();

        // 创建粒子系统
        this.createParticles();

        // 创建环境几何体
        this.createEnvironment();

        // 设置事件监听
        this.setupEventListeners();

        // 设置空间音频
        this.setupSpatialAudio();

        // 初始化 WebXR 模块
        this.initWebXR();

        // 隐藏加载层
        this.hideLoading();

        // 开始动画循环
        this.animate();
    }

    initWebXR() {
        if (window.WebXRModule) {
            this.webXR = new WebXRModule(this);
        }
    }

    waitForDOM() {
        return new Promise(resolve => {
            if (document.readyState === 'complete') {
                resolve();
            } else {
                window.addEventListener('load', resolve);
            }
        });
    }

    initThreeJS() {
        this.canvas = document.getElementById('webgl-canvas');
        this.canvas.width = window.innerWidth * window.devicePixelRatio;
        this.canvas.height = window.innerHeight * window.devicePixelRatio;

        // 创建场景
        this.scene = new THREE.Scene();
        this.scene.background = new THREE.Color(0x0a0a0f);
        this.scene.fog = new THREE.FogExp2(0x0a0a0f, 0.001);

        // 创建相机
        this.camera = new THREE.PerspectiveCamera(
            75,
            window.innerWidth / window.innerHeight,
            0.1,
            10000
        );
        this.camera.position.z = 100;

        // 创建渲染器
        this.renderer = new THREE.WebGLRenderer({
            canvas: this.canvas,
            antialias: true,
            alpha: true
        });
        this.renderer.setSize(window.innerWidth, window.innerHeight);
        this.renderer.setPixelRatio(window.devicePixelRatio);

        // 添加环境光
        const ambientLight = new THREE.AmbientLight(0x404040, 0.5);
        this.scene.add(ambientLight);

        // 添加点光源
        const pointLight = new THREE.PointLight(0x667eea, 1, 1000);
        pointLight.position.set(50, 50, 50);
        this.scene.add(pointLight);

        // 窗口大小调整
        window.addEventListener('resize', () => this.onWindowResize(), false);
    }

    createParticles() {
        const particleCount = 2000;
        const geometry = new THREE.BufferGeometry();
        const positions = new Float32Array(particleCount * 3);
        const colors = new Float32Array(particleCount * 3);
        const velocities = new Float32Array(particleCount * 3);

        const color1 = new THREE.Color(0x667eea);
        const color2 = new THREE.Color(0x764ba2);

        for (let i = 0; i < particleCount; i++) {
            // 位置 - 球形分布
            const radius = 200 + Math.random() * 300;
            const theta = Math.random() * Math.PI * 2;
            const phi = Math.acos(2 * Math.random() - 1);

            positions[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
            positions[i * 3 + 1] = radius * Math.sin(phi) * Math.sin(theta);
            positions[i * 3 + 2] = radius * Math.cos(phi);

            // 颜色渐变
            const mixedColor = color1.clone().lerp(color2, Math.random());
            colors[i * 3] = mixedColor.r;
            colors[i * 3 + 1] = mixedColor.g;
            colors[i * 3 + 2] = mixedColor.b;

            // 速度
            velocities[i * 3] = (Math.random() - 0.5) * 0.02;
            velocities[i * 3 + 1] = (Math.random() - 0.5) * 0.02;
            velocities[i * 3 + 2] = (Math.random() - 0.5) * 0.02;
        }

        geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
        geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
        geometry.userData.velocities = velocities;

        // 创建粒子材质
        const material = new THREE.PointsMaterial({
            size: 2,
            vertexColors: true,
            transparent: true,
            opacity: 0.8,
            sizeAttenuation: true
        });

        this.particles = new THREE.Points(geometry, material);
        this.scene.add(this.particles);

        // 存储粒子数据用于动画
        this.particleData = {
            count: particleCount,
            geometry: geometry,
            positions: positions,
            colors: colors,
            velocities: velocities
        };
    }

    createEnvironment() {
        // 创建中心几何体 - 二十面体
        const geometry = new THREE.IcosahedronGeometry(30, 1);
        const material = new THREE.MeshPhongMaterial({
            color: 0x667eea,
            wireframe: true,
            transparent: true,
            opacity: 0.3,
            shininess: 100
        });

        this.centerGeometry = new THREE.Mesh(geometry, material);
        this.scene.add(this.centerGeometry);

        // 创建外环
        const ringGeometry = new THREE.TorusGeometry(50, 2, 16, 100);
        const ringMaterial = new THREE.MeshPhongMaterial({
            color: 0x00c6ff,
            transparent: true,
            opacity: 0.5,
            side: THREE.DoubleSide
        });

        this.ring1 = new THREE.Mesh(ringGeometry, ringMaterial);
        this.ring1.rotation.x = Math.PI / 2;
        this.scene.add(this.ring1);

        const ring2 = new THREE.Mesh(ringGeometry, ringMaterial.clone());
        ring2.material.color.setHex(0x764ba2);
        ring2.rotation.x = Math.PI / 3;
        ring2.rotation.y = Math.PI / 4;
        this.ring2 = ring2;
        this.scene.add(ring2);

        // 添加更多星星背景
        this.createStarField();
    }

    createStarField() {
        const starCount = 5000;
        const geometry = new THREE.BufferGeometry();
        const positions = new Float32Array(starCount * 3);

        for (let i = 0; i < starCount; i++) {
            const radius = 800 + Math.random() * 400;
            const theta = Math.random() * Math.PI * 2;
            const phi = Math.acos(2 * Math.random() - 1);

            positions[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
            positions[i * 3 + 1] = radius * Math.sin(phi) * Math.sin(theta);
            positions[i * 3 + 2] = radius * Math.cos(phi);
        }

        geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));

        const material = new THREE.PointsMaterial({
            color: 0xffffff,
            size: 1,
            transparent: true,
            opacity: 0.6,
            sizeAttenuation: true
        });

        this.starField = new THREE.Points(geometry, material);
        this.scene.add(this.starField);
    }

    setupEventListeners() {
        // 鼠标/触摸移动
        document.addEventListener('mousemove', (e) => this.handleMouseMove(e));
        document.addEventListener('touchmove', (e) => this.handleTouchMove(e));

        // 点击事件
        document.getElementById('start-btn')?.addEventListener('click', () => {
            this.startExperience();
        });

        // 面板关闭按钮
        document.getElementById('close-panel')?.addEventListener('click', () => {
            document.getElementById('control-panel')?.classList.add('hidden');
        });

        document.getElementById('close-gallery')?.addEventListener('click', () => {
            document.getElementById('gallery-panel')?.classList.add('hidden');
        });

        document.getElementById('close-settings')?.addEventListener('click', () => {
            document.getElementById('settings-panel')?.classList.add('hidden');
        });

        // 模式切换
        document.querySelectorAll('.mode-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                document.querySelectorAll('.mode-btn').forEach(b => b.classList.remove('active'));
                e.target.classList.add('active');
                this.setMode(e.target.dataset.mode);
            });
        });

        // 颜色选择
        document.querySelectorAll('.color-option').forEach(option => {
            option.addEventListener('click', (e) => {
                document.querySelectorAll('.color-option').forEach(o => o.classList.remove('active'));
                e.target.classList.add('active');
                this.setColorTheme(e.target.dataset.color);
            });
        });

        // 导航切换
        document.querySelectorAll('.nav-item').forEach(item => {
            item.addEventListener('click', (e) => {
                document.querySelectorAll('.nav-item').forEach(i => i.classList.remove('active'));
                e.currentTarget.classList.add('active');
                this.switchView(e.currentTarget.dataset.view);
            });
        });

        // 密度滑块
        document.getElementById('density-slider')?.addEventListener('input', (e) => {
            this.updateParticleDensity(parseInt(e.target.value));
        });

        // 设置切换
        document.getElementById('audio-toggle')?.addEventListener('change', (e) => {
            this.settings.audio = e.target.checked;
        });

        document.getElementById('particles-toggle')?.addEventListener('change', (e) => {
            this.settings.particles = e.target.checked;
            if (this.particles) {
                this.particles.visible = e.target.checked;
            }
        });

        document.getElementById('motion-toggle')?.addEventListener('change', (e) => {
            this.settings.motion = e.target.checked;
        });

        // 键盘快捷键
        document.addEventListener('keydown', (e) => {
            switch(e.key) {
                case 'Escape':
                    this.closeAllPanels();
                    break;
                case ' ':
                    this.startExperience();
                    break;
                case '1':
                case '2':
                case '3':
                    this.switchView(['home', 'gallery', 'settings'][parseInt(e.key) - 1]);
                    break;
            }
        });

        // 设备方向支持 (用于 Vision Pro 空间追踪)
        if (window.DeviceOrientationEvent) {
            window.addEventListener('deviceorientation', (e) => {
                this.handleDeviceOrientation(e);
            });
        }

        // WebXR 支持检测
        this.checkWebXRAvailability();
    }

    handleMouseMove(e) {
        // 归一化鼠标坐标
        this.targetMouse.x = (e.clientX / window.innerWidth) * 2 - 1;
        this.targetMouse.y = -(e.clientY / window.innerHeight) * 2 + 1;

        // 平滑插值
        this.mouse.x += (this.targetMouse.x - this.mouse.x) * 0.1;
        this.mouse.y += (this.targetMouse.y - this.mouse.y) * 0.1;

        // 相机跟随
        if (this.settings.motion) {
            this.camera.position.x += (this.mouse.x * 20 - this.camera.position.x) * 0.02;
            this.camera.position.y += (this.mouse.y * 20 - this.camera.position.y) * 0.02;
            this.camera.lookAt(this.scene.position);
        }
    }

    handleTouchMove(e) {
        if (e.touches.length > 0) {
            const touch = e.touches[0];
            this.targetMouse.x = (touch.clientX / window.innerWidth) * 2 - 1;
            this.targetMouse.y = -(touch.clientY / window.innerHeight) * 2 + 1;
        }
    }

    handleDeviceOrientation(e) {
        // 使用设备方向控制相机
        if (this.settings.motion) {
            const gamma = e.gamma || 0; // 左右倾斜
            const beta = e.beta || 0;   // 前后倾斜

            this.camera.rotation.y = gamma * Math.PI / 180;
            this.camera.rotation.x = beta * Math.PI / 180;
        }
    }

    checkWebXRAvailability() {
        if (navigator.xr) {
            console.log('WebXR 可用');
            // 可以在这里添加 VR/AR 模式按钮
        } else {
            console.log('WebXR 不可用，使用标准 3D 模式');
        }
    }

    startExperience() {
        const welcomePanel = document.getElementById('welcome-panel');
        const nav = document.getElementById('spatial-nav');

        // 淡出欢迎面板
        if (welcomePanel) {
            welcomePanel.style.animation = 'panelExit 0.4s ease forwards';
            setTimeout(() => {
                welcomePanel.classList.add('hidden');
            }, 400);
        }

        // 显示导航
        nav?.classList.remove('hidden');

        // 显示控制面板
        setTimeout(() => {
            document.getElementById('control-panel')?.classList.remove('hidden');
        }, 500);

        // 播放音效
        this.playSound('start');

        // 显示信息卡片
        this.showInfoCard('空间探索已启动', '使用视线或鼠标与 3D 环境交互');
    }

    setMode(mode) {
        this.currentMode = mode;

        const modeColors = {
            cosmos: { bg: 0x0a0a0f, particle1: 0x667eea, particle2: 0x764ba2 },
            ocean: { bg: 0x001a1a, particle1: 0x00c6ff, particle2: 0x0072ff },
            forest: { bg: 0x0a1a0a, particle1: 0x4ade80, particle2: 0x22c55e }
        };

        const colors = modeColors[mode];

        // 更改背景
        this.scene.background = new THREE.Color(colors.bg);
        this.scene.fog.color.setHex(colors.bg);

        // 更新粒子颜色
        if (this.particleData) {
            const color1 = new THREE.Color(colors.particle1);
            const color2 = new THREE.Color(colors.particle2);

            for (let i = 0; i < this.particleData.count; i++) {
                const mixedColor = color1.clone().lerp(color2, Math.random());
                this.particleData.colors[i * 3] = mixedColor.r;
                this.particleData.colors[i * 3 + 1] = mixedColor.g;
                this.particleData.colors[i * 3 + 2] = mixedColor.b;
            }

            this.particleData.geometry.attributes.color.needsUpdate = true;
        }

        this.playSound('modeChange');
    }

    setColorTheme(colorName) {
        const theme = this.colorThemes[colorName];
        if (theme && this.centerGeometry) {
            this.centerGeometry.material.color.setHex(new THREE.Color(theme.primary).getHex());
            this.playSound('colorChange');
        }
    }

    switchView(view) {
        // 隐藏所有面板
        this.closeAllPanels();

        // 显示对应面板
        switch(view) {
            case 'home':
                document.getElementById('control-panel')?.classList.remove('hidden');
                break;
            case 'gallery':
                document.getElementById('gallery-panel')?.classList.remove('hidden');
                break;
            case 'settings':
                document.getElementById('settings-panel')?.classList.remove('hidden');
                break;
        }

        this.playSound('navClick');
    }

    closeAllPanels() {
        document.querySelectorAll('.floating-panel').forEach(panel => {
            if (!panel.classList.contains('welcome-panel')) {
                panel.classList.add('hidden');
            }
        });
    }

    showInfoCard(title, description) {
        const card = document.getElementById('info-card');
        const titleEl = document.getElementById('card-title');
        const descEl = document.getElementById('card-description');

        if (card && titleEl && descEl) {
            titleEl.textContent = title;
            descEl.textContent = description;
            card.classList.remove('hidden');

            // 3 秒后自动隐藏
            setTimeout(() => {
                card.classList.add('hidden');
            }, 3000);
        }
    }

    updateParticleDensity(count) {
        if (this.particles) {
            this.scene.remove(this.particles);

            const geometry = new THREE.BufferGeometry();
            const positions = new Float32Array(count * 3);
            const colors = new Float32Array(count * 3);

            const color1 = new THREE.Color(0x667eea);
            const color2 = new THREE.Color(0x764ba2);

            for (let i = 0; i < count; i++) {
                const radius = 200 + Math.random() * 300;
                const theta = Math.random() * Math.PI * 2;
                const phi = Math.acos(2 * Math.random() - 1);

                positions[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
                positions[i * 3 + 1] = radius * Math.sin(phi) * Math.sin(theta);
                positions[i * 3 + 2] = radius * Math.cos(phi);

                const mixedColor = color1.clone().lerp(color2, Math.random());
                colors[i * 3] = mixedColor.r;
                colors[i * 3 + 1] = mixedColor.g;
                colors[i * 3 + 2] = mixedColor.b;
            }

            geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
            geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));

            const material = new THREE.PointsMaterial({
                size: 2,
                vertexColors: true,
                transparent: true,
                opacity: 0.8,
                sizeAttenuation: true
            });

            this.particles = new THREE.Points(geometry, material);
            this.scene.add(this.particles);

            this.particleData = {
                count: count,
                geometry: geometry,
                positions: positions,
                colors: colors
            };
        }
    }

    setupSpatialAudio() {
        // 创建音频上下文
        try {
            this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
            this.listener = new THREE.AudioListener();
            this.camera.add(this.listener);

            // 创建空间音频源
            this.audio = new THREE.PositionalAudio(this.listener);

            // 注意：实际音频需要加载音频文件
            console.log('空间音频系统已初始化');
        } catch (e) {
            console.log('音频系统不可用');
        }
    }

    playSound(type) {
        if (!this.settings.audio || !this.audioContext) return;

        // 创建简单的合成音效
        const oscillator = this.audioContext.createOscillator();
        const gainNode = this.audioContext.createGain();

        oscillator.connect(gainNode);
        gainNode.connect(this.audioContext.destination);

        const now = this.audioContext.currentTime;

        switch(type) {
            case 'start':
                oscillator.frequency.setValueAtTime(440, now);
                oscillator.frequency.exponentialRampToValueAtTime(880, now + 0.3);
                gainNode.gain.setValueAtTime(0.3, now);
                gainNode.gain.exponentialRampToValueAtTime(0.01, now + 0.3);
                oscillator.start(now);
                oscillator.stop(now + 0.3);
                break;
            case 'modeChange':
                oscillator.frequency.setValueAtTime(660, now);
                oscillator.frequency.exponentialRampToValueAtTime(880, now + 0.2);
                gainNode.gain.setValueAtTime(0.2, now);
                gainNode.gain.exponentialRampToValueAtTime(0.01, now + 0.2);
                oscillator.start(now);
                oscillator.stop(now + 0.2);
                break;
            case 'colorChange':
                oscillator.frequency.setValueAtTime(523, now);
                oscillator.frequency.exponentialRampToValueAtTime(659, now + 0.15);
                gainNode.gain.setValueAtTime(0.15, now);
                gainNode.gain.exponentialRampToValueAtTime(0.01, now + 0.15);
                oscillator.start(now);
                oscillator.stop(now + 0.15);
                break;
            case 'navClick':
                oscillator.frequency.setValueAtTime(880, now);
                gainNode.gain.setValueAtTime(0.1, now);
                gainNode.gain.exponentialRampToValueAtTime(0.01, now + 0.1);
                oscillator.start(now);
                oscillator.stop(now + 0.1);
                break;
        }
    }

    hideLoading() {
        const loadingOverlay = document.getElementById('loading-overlay');
        if (loadingOverlay) {
            loadingOverlay.classList.add('loaded');
            setTimeout(() => {
                loadingOverlay.style.display = 'none';
            }, 500);
        }
    }

    onWindowResize() {
        this.camera.aspect = window.innerWidth / window.innerHeight;
        this.camera.updateProjectionMatrix();
        this.renderer.setSize(window.innerWidth, window.innerHeight);
    }

    animate() {
        requestAnimationFrame(() => this.animate());

        const delta = this.clock.getDelta();
        const time = this.clock.getElapsedTime();

        if (this.settings.motion) {
            // 旋转中心几何体
            if (this.centerGeometry) {
                this.centerGeometry.rotation.y += 0.002;
                this.centerGeometry.rotation.x += 0.001;
            }

            // 旋转环
            if (this.ring1) {
                this.ring1.rotation.z += 0.003;
            }
            if (this.ring2) {
                this.ring2.rotation.x += 0.002;
                this.ring2.rotation.y += 0.001;
            }

            // 旋转星场
            if (this.starField) {
                this.starField.rotation.y += 0.0001;
            }

            // 粒子动画
            if (this.particles && this.settings.particles) {
                const positions = this.particleData.positions;
                const velocities = this.particleData.velocities;

                for (let i = 0; i < this.particleData.count; i++) {
                    positions[i * 3] += velocities[i * 3];
                    positions[i * 3 + 1] += velocities[i * 3 + 1];
                    positions[i * 3 + 2] += velocities[i * 3 + 2];

                    // 边界检查 - 包裹粒子
                    const x = positions[i * 3];
                    const y = positions[i * 3 + 1];
                    const z = positions[i * 3 + 2];
                    const distance = Math.sqrt(x * x + y * y + z * z);

                    if (distance > 500) {
                        const ratio = 200 / distance;
                        positions[i * 3] = x * ratio;
                        positions[i * 3 + 1] = y * ratio;
                        positions[i * 3 + 2] = z * ratio;
                    }
                }

                this.particleData.geometry.attributes.position.needsUpdate = true;

                // 整体旋转粒子系统
                this.particles.rotation.y += 0.0005;
            }
        }

        // 相机缓慢移动
        if (!this.isHovering && this.settings.motion) {
            this.camera.position.x += Math.sin(time * 0.5) * 0.1;
            this.camera.position.y += Math.cos(time * 0.3) * 0.1;
            this.camera.lookAt(this.scene.position);
        }

        this.renderer.render(this.scene, this.camera);
    }
}

// 启动应用
document.addEventListener('DOMContentLoaded', () => {
    window.visionProExperience = new VisionProExperience();
});

// 服务_worker 注册用于 PWA
if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('/sw.js').catch(() => {
        console.log('Service Worker 注册失败（可选功能）');
    });
}
