/**
 * WebXR 空间计算模块
 * 为 Vision Pro 提供原生沉浸式体验
 */

class WebXRModule {
    constructor(experience) {
        this.experience = experience;
        this.xrButton = null;
        this.xrSession = null;
        this.xrSupported = false;

        this.checkXRSupport();
    }

    async checkXRSupport() {
        if ('xr' in navigator) {
            try {
                // 检查 VR 支持
                const vrSupported = await navigator.xr.isSessionSupported('immersive-vr');
                // 检查 AR 支持
                const arSupported = await navigator.xr.isSessionSupported('immersive-ar');
                // 检查 inline 会话支持
                const inlineSupported = await navigator.xr.isSessionSupported('inline');

                this.xrSupported = vrSupported || arSupported || inlineSupported;

                console.log('WebXR 支持状态:', {
                    vr: vrSupported,
                    ar: arSupported,
                    inline: inlineSupported
                });

                if (this.xrSupported) {
                    this.createXRButton();
                }
            } catch (e) {
                console.log('WebXR 检测失败:', e);
            }
        }
    }

    createXRButton() {
        this.xrButton = document.createElement('button');
        this.xrButton.className = 'spatial-button xr-button';
        this.xrButton.innerHTML = `
            <span class="button-glow"></span>
            进入沉浸模式
        `;
        this.xrButton.style.cssText = `
            position: fixed;
            bottom: 120px;
            left: 50%;
            transform: translateX(-50%);
            z-index: 100;
        `;

        this.xrButton.addEventListener('click', () => {
            this.startXRSession();
        });

        // 添加到页面
        document.body.appendChild(this.xrButton);
    }

    async startXRSession() {
        if (!('xr' in navigator)) {
            alert('您的设备不支持 WebXR');
            return;
        }

        try {
            // 优先尝试 AR 模式
            let sessionMode = 'immersive-ar';
            let requiredFeatures = ['local-floor'];
            let optionalFeatures = ['hand-tracking', 'eye-tracking'];

            // 检查 AR 支持
            const arSupported = await navigator.xr.isSessionSupported('immersive-ar');
            const vrSupported = await navigator.xr.isSessionSupported('immersive-vr');

            if (!arSupported && vrSupported) {
                sessionMode = 'immersive-vr';
            }

            // 请求会话
            const session = await navigator.xr.requestSession(sessionMode, {
                requiredFeatures: ['local-floor'],
                optionalFeatures: ['hand-tracking', 'eye-tracking', 'layers']
            });

            this.xrSession = session;

            // 设置 XR 渲染
            await this.setupXRRenderer(session);

            // 隐藏 UI
            this.hideUI();

            session.addEventListener('end', () => {
                this.onXREnd();
            });

        } catch (e) {
            console.log('XR 会话启动失败:', e);
            // 回退到 inline 模式
            this.startInlineSession();
        }
    }

    async startInlineSession() {
        try {
            const session = await navigator.xr.requestSession('inline', {
                optionalFeatures: ['local-floor']
            });

            this.xrSession = session;
            await this.setupXRRenderer(session);

            session.addEventListener('end', () => {
                this.onXREnd();
            });

        } catch (e) {
            console.log('Inline 会话启动失败:', e);
            alert('无法启动 XR 模式，请继续使用标准 3D 模式');
        }
    }

    async setupXRRenderer(session) {
        const gl = this.experience.renderer.getContext();

        session.updateRenderState({
            baseLayer: new XRWebGLLayer(session, gl)
        });

        // XR 渲染循环
        const onXRFrame = (time, frame) => {
            if (session.requestState === 'ended') return;

            session.requestAnimationFrame(onXRFrame);

            const pose = frame.getViewerPose(session.referenceSpace);

            if (pose) {
                // 更新相机位置
                const camera = this.experience.camera;
                camera.position.fromArray(pose.transform.position);
                camera.quaternion.fromArray(pose.transform.orientation);

                // 更新相机矩阵
                camera.updateMatrixWorld();
            }

            // 渲染场景
            this.experience.renderer.render(this.experience.scene, this.experience.camera);
        };

        // 创建参考空间
        const referenceSpace = await session.requestReferenceSpace('local');
        session.referenceSpace = referenceSpace;

        // 开始 XR 循环
        session.requestAnimationFrame(onXRFrame);

        // 更新按钮状态
        if (this.xrButton) {
            this.xrButton.textContent = '退出沉浸模式';
            this.xrButton.onclick = () => this.endXRSession();
        }
    }

    endXRSession() {
        if (this.xrSession) {
            this.xrSession.end();
            this.xrSession = null;
        }
    }

    onXREnd() {
        this.xrSession = null;
        this.showUI();

        if (this.xrButton) {
            this.xrButton.textContent = '进入沉浸模式';
            this.xrButton.onclick = () => this.startXRSession();
        }
    }

    hideUI() {
        document.getElementById('ui-layer')?.style.setProperty('display', 'none');
    }

    showUI() {
        document.getElementById('ui-layer')?.style.setProperty('display', 'block');
    }

    // 手势识别（需要 Vision Pro 支持）
    setupHandTracking() {
        if (!this.xrSession) return;

        // 检查手部追踪支持
        if (this.xrSession.handTracking) {
            console.log('手部追踪已启用');

            this.xrSession.addEventListener('handinput', (event) => {
                this.handleHandInput(event);
            });
        }
    }

    handleHandInput(event) {
        // 处理手势输入
        const hand = event.hand;
        const joints = hand.joints;

        // 检测捏合手势
        if (this.detectPinch(joints)) {
            this.onPinchGesture();
        }

        // 检测挥手手势
        if (this.detectWave(joints)) {
            this.onWaveGesture();
        }
    }

    detectPinch(joints) {
        if (!joints) return false;

        // 拇指和食指指尖距离
        const thumbTip = joints[4];
        const indexTip = joints[8];

        if (thumbTip && indexTip) {
            const distance = thumbTip.position.distanceTo(indexTip.position);
            return distance < 0.02; // 2cm 阈值
        }

        return false;
    }

    detectWave(joints) {
        // 简单的挥手检测逻辑
        // 实际实现需要更复杂的手势识别
        return false;
    }

    onPinchGesture() {
        console.log('检测到捏合手势');
        // 触发选择确认
        this.experience.playSound('navClick');
    }

    onWaveGesture() {
        console.log('检测到挥手手势');
        // 可以触发菜单等操作
    }

    cleanup() {
        if (this.xrButton) {
            this.xrButton.remove();
        }
        if (this.xrSession) {
            this.endXRSession();
        }
    }
}

// 导出模块
window.WebXRModule = WebXRModule;
