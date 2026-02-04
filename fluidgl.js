/**
 * Fluid WebGL Background - Lightweight Version
 * Optimized for performance while maintaining visual presence
 */

class FluidGL {
    constructor(canvas) {
        this.canvas = canvas;

        // Performance: Check if reduced motion is preferred
        this.prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

        // Performance: Lower DPR cap and use simpler context
        this.gl = canvas.getContext('webgl', {
            alpha: true,
            premultipliedAlpha: false,
            antialias: false,  // Disabled for performance
            powerPreference: 'low-power'  // Request low power GPU
        });

        if (!this.gl || this.prefersReducedMotion) {
            this.fallback2D();
            return;
        }

        this.mouse = { x: 0.5, y: 0.5 };
        this.time = 0;
        this.breathPhase = 0;
        this.isLoaded = false;
        this.frameSkip = 0;  // For throttling

        this.init();
    }

    init() {
        this.resize();
        this.createShaders();
        this.createBuffers();
        this.bindEvents();
        this.animate();
    }

    resize() {
        // Performance: Cap DPR at 1.5 and limit canvas size
        const dpr = Math.min(window.devicePixelRatio, 1.5);
        const maxWidth = 1920;
        const maxHeight = 1080;

        this.canvas.width = Math.min(window.innerWidth * dpr, maxWidth);
        this.canvas.height = Math.min(window.innerHeight * dpr, maxHeight);
        this.gl.viewport(0, 0, this.canvas.width, this.canvas.height);
    }

    createShaders() {
        const gl = this.gl;

        const vertexSource = `
      attribute vec2 a_position;
      void main() {
        gl_Position = vec4(a_position, 0.0, 1.0);
      }
    `;

        // Simplified fragment shader - fewer iterations, simpler math
        const fragmentSource = `
      precision mediump float;
      
      uniform vec2 u_resolution;
      uniform float u_time;
      uniform vec2 u_mouse;
      uniform float u_breath;
      uniform float u_loaded;
      
      // Simple noise function (much faster than full simplex)
      float hash(vec2 p) {
        return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
      }
      
      float noise(vec2 p) {
        vec2 i = floor(p);
        vec2 f = fract(p);
        f = f * f * (3.0 - 2.0 * f);
        
        float a = hash(i);
        float b = hash(i + vec2(1.0, 0.0));
        float c = hash(i + vec2(0.0, 1.0));
        float d = hash(i + vec2(1.0, 1.0));
        
        return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
      }
      
      // Simplified FBM with only 3 octaves
      float fbm(vec2 p) {
        float f = 0.0;
        f += 0.5 * noise(p); p *= 2.0;
        f += 0.25 * noise(p); p *= 2.0;
        f += 0.125 * noise(p);
        return f;
      }
      
      void main() {
        vec2 uv = gl_FragCoord.xy / u_resolution;
        
        // Simplified flow
        float t = u_time * 0.1;
        float f = fbm(uv * 3.0 + t);
        f += fbm(uv * 2.0 - t * 0.5) * 0.5;
        
        // Mouse influence (simplified)
        float mouseDist = length(u_mouse - uv);
        float mouseGlow = smoothstep(0.4, 0.0, mouseDist) * 0.3;
        
        // Breathing
        float breath = sin(u_breath) * 0.1;
        f += breath;
        
        // Simple color gradient
        vec3 color1 = vec3(0.02, 0.04, 0.08);
        vec3 color2 = vec3(0.1, 0.2, 0.35);
        vec3 color3 = vec3(0.2, 0.4, 0.7);
        
        vec3 col = mix(color1, color2, f);
        col = mix(col, color3, mouseGlow);
        
        // Vignette
        float vignette = 1.0 - length(uv - 0.5) * 0.6;
        col *= vignette;
        
        // Fade in
        col *= u_loaded;
        
        gl_FragColor = vec4(col, 1.0);
      }
    `;

        const vertexShader = this.compileShader(gl.VERTEX_SHADER, vertexSource);
        const fragmentShader = this.compileShader(gl.FRAGMENT_SHADER, fragmentSource);

        this.program = gl.createProgram();
        gl.attachShader(this.program, vertexShader);
        gl.attachShader(this.program, fragmentShader);
        gl.linkProgram(this.program);

        if (!gl.getProgramParameter(this.program, gl.LINK_STATUS)) {
            console.error('Program link error');
            return;
        }

        gl.useProgram(this.program);

        this.uniforms = {
            resolution: gl.getUniformLocation(this.program, 'u_resolution'),
            time: gl.getUniformLocation(this.program, 'u_time'),
            mouse: gl.getUniformLocation(this.program, 'u_mouse'),
            breath: gl.getUniformLocation(this.program, 'u_breath'),
            loaded: gl.getUniformLocation(this.program, 'u_loaded')
        };
    }

    compileShader(type, source) {
        const gl = this.gl;
        const shader = gl.createShader(type);
        gl.shaderSource(shader, source);
        gl.compileShader(shader);

        if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
            console.error('Shader compile error');
            gl.deleteShader(shader);
            return null;
        }

        return shader;
    }

    createBuffers() {
        const gl = this.gl;
        const positions = new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]);

        const buffer = gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
        gl.bufferData(gl.ARRAY_BUFFER, positions, gl.STATIC_DRAW);

        const positionLocation = gl.getAttribLocation(this.program, 'a_position');
        gl.enableVertexAttribArray(positionLocation);
        gl.vertexAttribPointer(positionLocation, 2, gl.FLOAT, false, 0, 0);
    }

    bindEvents() {
        // Debounced resize
        let resizeTimeout;
        window.addEventListener('resize', () => {
            clearTimeout(resizeTimeout);
            resizeTimeout = setTimeout(() => this.resize(), 200);
        });

        // Throttled mouse tracking
        let lastMouseUpdate = 0;
        document.addEventListener('mousemove', (e) => {
            const now = Date.now();
            if (now - lastMouseUpdate > 50) {  // Max 20fps for mouse
                this.mouse.x = e.clientX / window.innerWidth;
                this.mouse.y = 1.0 - e.clientY / window.innerHeight;
                lastMouseUpdate = now;
            }
        }, { passive: true });

        document.addEventListener('touchmove', (e) => {
            if (e.touches.length > 0) {
                this.mouse.x = e.touches[0].clientX / window.innerWidth;
                this.mouse.y = 1.0 - e.touches[0].clientY / window.innerHeight;
            }
        }, { passive: true });
    }

    animate() {
        // Throttle to ~30fps for better performance
        this.frameSkip++;
        if (this.frameSkip < 2) {
            requestAnimationFrame(() => this.animate());
            return;
        }
        this.frameSkip = 0;

        const gl = this.gl;

        this.time += 0.02;
        this.breathPhase += 0.03;

        if (!this.isLoaded) {
            this.loadProgress = (this.loadProgress || 0) + 0.05;
            if (this.loadProgress >= 1) this.isLoaded = true;
        }

        gl.uniform2f(this.uniforms.resolution, this.canvas.width, this.canvas.height);
        gl.uniform1f(this.uniforms.time, this.time);
        gl.uniform2f(this.uniforms.mouse, this.mouse.x, this.mouse.y);
        gl.uniform1f(this.uniforms.breath, this.breathPhase);
        gl.uniform1f(this.uniforms.loaded, Math.min(this.loadProgress || 0, 1));

        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);

        requestAnimationFrame(() => this.animate());
    }

    fallback2D() {
        // Static gradient fallback (no animation)
        const ctx = this.canvas.getContext('2d');
        if (!ctx) return;

        this.canvas.width = window.innerWidth;
        this.canvas.height = window.innerHeight;

        const gradient = ctx.createRadialGradient(
            this.canvas.width / 2, this.canvas.height / 2, 0,
            this.canvas.width / 2, this.canvas.height / 2, this.canvas.width / 2
        );
        gradient.addColorStop(0, '#1a3050');
        gradient.addColorStop(0.5, '#0d1f30');
        gradient.addColorStop(1, '#050a12');

        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
    }

    // Method to pause/resume for when not visible
    pause() {
        this.paused = true;
    }

    resume() {
        this.paused = false;
    }
}

// Initialize when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    const canvas = document.getElementById('fluidCanvas');
    if (canvas) {
        window.fluidGL = new FluidGL(canvas);

        // Pause when page is not visible
        document.addEventListener('visibilitychange', () => {
            if (document.hidden && window.fluidGL) {
                window.fluidGL.pause();
            } else if (window.fluidGL) {
                window.fluidGL.resume();
            }
        });
    }
});
