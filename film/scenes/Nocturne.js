function Nocturne(canvas){
  const gl = canvas.getContext('webgl2', { antialias: false, preserveDrawingBuffer: true, alpha: false });
  if(!gl)throw Error("此设备未开启 WebGL2");

  const W = 1920, H = 1080;
  const SW = 2880, SH = 1620;
  canvas.width = W; canvas.height = H;

  function mulberry32(a) {
    return function() {
      a |= 0; a = a + 0x6D2B79F5 | 0;
      let t = Math.imul(a ^ a >>> 15, 1 | a);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }
  const rng = mulberry32(20261225);

  const clamp = (x, lo, hi) => Math.max(lo, Math.min(hi, x));
  const lerp = (a, b, t) => a + (b - a) * t;
  const smoothstep = (e0, e1, x) => {
    const t = clamp((x - e0) / (e1 - e0), 0, 1);
    return t * t * (3 - 2 * t);
  };
  const smootherstep = (e0, e1, x) => {
    const t = clamp((x - e0) / (e1 - e0), 0, 1);
    return t * t * t * (t * (t * 6 - 15) + 10);
  };
  function spring(x, w = 11.0, z = 0.86) {
    if (x <= 0) return 0;
    const wd = w * Math.sqrt(Math.max(0.0001, 1 - z * z));
    return 1 - Math.exp(-z * w * x) * (Math.cos(wd * x) + (z * w / wd) * Math.sin(wd * x));
  }

  function compile(type, src) {
    const s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
    return s;
  }
  function makeProg(vs, fs) {
    const p = gl.createProgram();
    gl.attachShader(p, compile(gl.VERTEX_SHADER, vs));
    gl.attachShader(p, compile(gl.FRAGMENT_SHADER, fs));
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
    return p;
  }

  const hasFloat = !!gl.getExtension('EXT_color_buffer_float');
  const texInternal = hasFloat ? gl.RGBA16F : gl.RGBA8;
  const texType = hasFloat ? gl.HALF_FLOAT : gl.UNSIGNED_BYTE;
  function createFBO(w, h) {
    const tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texImage2D(gl.TEXTURE_2D, 0, texInternal, w, h, 0, gl.RGBA, texType, null);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    const fb = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
    return { fb, tex, w, h };
  }

  const sceneFBO = createFBO(SW, SH);
  const bloomA = createFBO(W >> 1, H >> 1);
  const bloomB = createFBO(W >> 1, H >> 1);
  const bloomC = createFBO(W >> 2, H >> 2);
  const bloomD = createFBO(W >> 2, H >> 2);
  const flareA = createFBO(W >> 2, H >> 2);
  const flareB = createFBO(W >> 2, H >> 2);

  const quadVAO = gl.createVertexArray();
  gl.bindVertexArray(quadVAO);
  const qBuf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, qBuf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1, 1,-1, -1,1, 1,1]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

  const bgProg = makeProg(`#version 300 es
    layout(location=0) in vec2 p; out vec2 uv;
    void main(){ uv = p * 0.5 + 0.5; gl_Position = vec4(p, 0.0, 1.0); }
  `, `#version 300 es
    precision highp float;
    in vec2 uv; out vec4 fragColor;
    uniform float uTime;
    uniform vec2 uCenterUV;
    uniform float uEnergy;
    uniform float uFlash;

    float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123); }
    vec2 hash2(vec2 p){
      p = vec2(dot(p, vec2(127.1, 311.7)), dot(p, vec2(269.5, 183.3)));
      return fract(sin(p) * 43758.5453123);
    }
    float noise(vec2 p){
      vec2 i = floor(p), f = fract(p);
      f = f * f * (3.0 - 2.0 * f);
      return mix(mix(hash(i), hash(i+vec2(1,0)), f.x), mix(hash(i+vec2(0,1)), hash(i+vec2(1,1)), f.x), f.y);
    }
    float fbm(vec2 p){
      float v = 0.0, a = 0.5;
      mat2 m = mat2(0.80, -0.60, 0.60, 0.80);
      for(int i = 0; i < 6; i++){
        v += a * noise(p);
        p = m * p * 2.06;
        a *= 0.5;
      }
      return v;
    }
    vec3 starLayer(vec2 suv, float scale, float density, float timeSeed, float mwBoost) {
      vec2 g = suv * scale;
      vec2 id = floor(g);
      vec2 f = fract(g) - 0.5;
      vec2 rnd = hash2(id + timeSeed);
      float h = hash(id * 1.37 + timeSeed * 3.1);
      float thresh = clamp(density * (1.0 + mwBoost * 0.65), 0.0, 0.14);
      if (h > thresh) return vec3(0.0);
      vec2 d = f - (rnd - 0.5) * 0.47;
      float dist2 = dot(d, d);
      float dist = sqrt(dist2);
      float sizeVar = 0.37 + pow(fract(h * 17.3), 1.6) * .58;
      float core = exp(-dist2 * (58.0 / (sizeVar * sizeVar)));
      float halo = exp(-dist * (9.5 / sizeVar)) * 0.34;
      float tw = 0.68 + 0.32 * sin(uTime * (1.8 + rnd.x * 3.2) + rnd.y * 62.8);
      vec3 scol = (rnd.x < 0.36) ? vec3(0.55, 0.84, 1.00)
                : (rnd.x < 0.68) ? vec3(1.00, 0.86, 0.48)
                : (rnd.x < 0.86) ? vec3(1.00, 0.97, 0.94)
                :                  vec3(1.00, 0.56, 0.84);
      float bright = (0.35 + pow(fract(h * 53.7), 1.9) * 1.25) * tw;
      return mix(scol,vec3(.36,.69,1.),.47)*(core+halo)*bright*(1.-smoothstep(.16,.26,dist));
    }

    void main(){
      vec2 p = uv - uCenterUV;
      p.x *= 1.7778;
      float r = length(p);


      vec2 q=p+vec2(.052*sin(uTime*.45)+.065*smoothstep(2.5,7.2,uTime),.02*cos(uTime*.7)+.041*smoothstep(2.5,7.2,uTime));
      float h=fbm(q*vec2(2.1,3.1)+vec2(uTime*.026,8.2));
      float bands=fbm(q*vec2(4.2,6.)+h*1.45+vec2(-uTime*.025,3.2));
      float arc=q.y-.13-.24*sin(q.x*3.4+.7)-.26*(h-.48);
      float mist=exp(-abs(arc)*7.)*pow(bands,2.35);
      vec3 col=vec3(.0025,.007,.022)+vec3(.004,.019,.046)*h;
      col+=vec3(.003,.115,.115)*mist+vec3(.009,.026,.074)*bands*bands;
      col*=.17+.38*exp(-1.8*r*r);
      col+=vec3(.009,.032,.06)*exp(-5.*r)*(.3+.7*uEnergy);
      col+=starLayer(q+vec2(.01*uTime,0.),106.,.031,9.,mist)*.37;
      col+=starLayer(q+vec2(.014*uTime,.004*uTime),37.,.018,3.,mist)*.55;
      col+=vec3(1.,.58,.235)*uFlash*exp(-4.6*r)*.86;
      fragColor=vec4(col,1.);
    }
  `);
  const partProg = makeProg(`#version 300 es
    precision highp float;
    layout(location=0) in vec3 aPos;
    layout(location=1) in vec3 aCol;
    layout(location=2) in vec4 aMeta; // x: size, y: phase, z: kind, w: aux
    uniform mat4 uVP;uniform float uAngle;
    uniform float uTime;
    uniform float uHeight;
    uniform float uBeatPulse;
    uniform float uReflect; // +1.0 normal, -1.0 live shimmering star-sea reflection pass!
    out vec3 vCol;
    out float vKind;
    out float vAlpha;

    float sstep(float e0, float e1, float x){
      float t = clamp((x - e0) / (e1 - e0), 0.0, 1.0);
      return t * t * (3.0 - 2.0 * t);
    }
    float springVal(float x, float w, float z){
      if (x <= 0.0) return 0.0;
      float wd = w * sqrt(max(0.001, 1.0 - z * z));
      return 1.0 - exp(-z * w * x) * (cos(wd * x) + (z * w / wd) * sin(wd * x));
    }
    vec2 rot2(vec2 v, float a){
      float c = cos(a), s = sin(a);
      return vec2(c * v.x - s * v.y, s * v.x + c * v.y);
    }

    void main() {
      vec3 pos = aPos;
      vec3 col = aCol;
      float sz = aMeta.x;
      float phase = aMeta.y;
      float kind = aMeta.z;
      float aux = aMeta.w;
      float alpha = 1.0;

      const float floorY = -2.65;
      const float baseY = -1.52;
      const float treeH = 4.66;
      const float topY = baseY + treeH + 0.24; // +3.38

      if (uReflect < 0.0 && ((kind > 2.5 && kind < 4.5) || (kind > 10.5 && kind < 11.5))) {
        gl_Position = vec4(2.0, 2.0, 2.0, 1.0); gl_PointSize = 0.0;
        vAlpha = 0.0; vCol = vec3(0.0); vKind = kind; return;
      }

      float pWeave = clamp((uTime - 2.50) / 5.42, 0.0, 1.0);
      float weaveU = 1.0 - pow(1.0 - pWeave, 1.52);

      float waveGlow = 0.0;
      if (uTime >= 8.0) {
        float barLocal = mod(uTime - 8.0, 2.000);
        float waveU = barLocal * 0.85;
        float uNorm = clamp((pos.y - baseY) / treeH, 0.0, 1.0);
        waveGlow = exp(-pow((uNorm - waveU) * 7.2, 2.0)) * (1.0 - sstep(1.25, 1.9, barLocal));
      }

      if (kind < 0.5) {
        float u = aux;
        float tBirth = 2.52 + (1.0 - pow(max(0.0, 1.0 - u), 1.0 / 1.52)) * 5.38;
        float age = uTime - tBirth;
        if (age <= 0.0) {
          gl_Position = vec4(2.0, 2.0, 2.0, 1.0); gl_PointSize = 0.0;
          vAlpha = 0.0; vCol = vec3(0.0); vKind = 0.0; return;
        }
        float bloom = max(0.0, springVal(age, 14.5, 0.70));
        float settle = clamp(age / 0.68, 0.0, 1.0);
        float inv = 1.0 - (1.0 - pow(1.0 - settle, 3.0));
        pos.xz = rot2(pos.xz * (0.20 + 0.80 * bloom), uTime * 0.128 + inv * 1.18);
        pos.y += inv * (-0.32 + sin(phase * 18.0) * 0.16);

        float birthFlash = exp(-age * 4.5);
        float glint = (phase > 0.78) ? pow(0.5 + 0.5 * sin(uTime * 8.6 + phase * 190.0), 7.0) * 2.8 : 0.0;
        col = mix(col, vec3(1.0, 0.97, 1.0), clamp(birthFlash * 0.82 + glint * 0.58 + waveGlow * 0.52, 0.0, 1.0));
        float tw = 0.58 + 0.42 * sin(uTime * (3.6 + phase * 4.2) + phase * 92.0);
        float apexTame = 1.0 - 0.28 * sstep(0.74, 0.98, u);
        float skirtBoost = (0.092 + 0.132 * pow(1.0 - u, 1.35)) * apexTame;
        col = pow(col, vec3(1.16)) * (skirtBoost + birthFlash * 0.36 + waveGlow * 0.28 + glint * 0.48);
        alpha = sstep(0.0, 0.10, age) * tw;
        sz *= (0.86 + 0.14 * (1.0 - u) + 0.36 * birthFlash + 0.20 * waveGlow + glint * 0.44);
      }

      else if (kind < 1.5) {
        float u = aux;
        float strand = floor(phase * 4.0);
        if (uTime < 2.48) {
          gl_Position = vec4(2.0, 2.0, 2.0, 1.0); gl_PointSize = 0.0;
          vAlpha = 0.0; vCol = vec3(0.0); vKind = 1.0; return;
        }
        float visible = sstep(u - 0.025, u + 0.015, weaveU);
        if (visible <= 0.001) {
          gl_Position = vec4(2.0, 2.0, 2.0, 1.0); gl_PointSize = 0.0;
          vAlpha = 0.0; vCol = vec3(0.0); vKind = 1.0; return;
        }
        float ang = uTime * 0.16 + (strand - 1.5) * 0.08 * sin(uTime * 0.8);
        pos.xz = rot2(pos.xz, ang);
        pos.y += sin(uTime * 2.8 + u * 20.0 + strand * 1.6) * 0.032;

        float headDist = abs(u - weaveU);
        float headGlow = (uTime < 8.35) ? exp(-headDist * 22.0) * (1.0 - sstep(5.88, 6.95, uTime)) : 0.0;
        if (headGlow > 0.08 && uTime < 8.05) {
          float spray = fract(phase * 37.0) * headGlow;
          pos.xz *= (1.0 + spray * 0.20);
          pos.y -= spray * 0.14;
        }
        float flowSpark = 0.65 + 0.75 * pow(0.5 + 0.5 * sin(u * 26.0 - uTime * 6.0 + strand * 1.6), 3.0);
        col = mix(col, vec3(1.0, 0.99, 0.96), headGlow * 0.90);
        col = pow(col, vec3(1.22)) * (0.18 * flowSpark + headGlow * 1.65 + waveGlow * 0.46);
        alpha = visible * (0.76 + 0.24 * sin(uTime * 5.4 + phase * 62.0));
        sz *= (0.96 + headGlow * 1.35 + waveGlow * 0.24);
      }

      else if (kind < 2.5) {
        float u = aux;
        float tBirth = 2.66 + (1.0 - pow(max(0.0, 1.0 - u), 1.0 / 1.52)) * 5.24;
        float age = uTime - tBirth;
        if (age <= 0.0) {
          gl_Position = vec4(2.0, 2.0, 2.0, 1.0); gl_PointSize = 0.0;
          vAlpha = 0.0; vCol = vec3(0.0); vKind = 2.0; return;
        }
        float pop = max(0.0, springVal(age, 18.0, 0.48));
        pos.xz = rot2(pos.xz, uTime * 0.128);
        float beatGlow = 1.0 + uBeatPulse * 0.58 + waveGlow * 1.15;
        float tw = 0.58 + 0.65 * pow(0.5 + 0.5 * sin(uTime * (3.8 + phase * 4.5) + phase * 55.0), 2.0);
        col = pow(col, vec3(1.14)) * 2.05 * beatGlow;
        alpha = min(1.0, age * 6.0) * tw;
        sz *= pop * (0.92 + 0.36 * tw + uBeatPulse * 0.18);
      }

      else if (kind < 3.5) {
        float rDist = length(pos.xz);
        float wakeR = max(0.0, (uTime - 0.96) * 7.2);
        float wake = sstep(rDist - 0.65, rDist + 0.15, wakeR);
        float preDust = exp(-rDist * 0.55) * 0.08;
        float vis = max(preDust, wake);

        float angSpd = 0.08 + 0.45 / (rDist + 0.85);
        pos.xz = rot2(pos.xz, uTime * angSpd * 0.28);

        float swell = sin(rDist * 2.1 - uTime * 2.9) * 0.095 + cos(rDist * 3.8 + pos.x * 0.6 - uTime * 2.1) * 0.042;
        swell *= smoothstep(0.35, 1.8, rDist) * (0.75 + 0.45 * uBeatPulse);

        float ringPhase = mod(max(0.0, uTime - 1.0), 2.000);
        float rWave = ringPhase * 4.6;
        float ringGlow = (uTime >= 1.0) ? exp(-pow((rDist - rWave) * 2.6, 2.0)) * (1.0 - sstep(1.35, 2.04, ringPhase)) : 0.0;
        float imp1 = (uTime > 1.0 && uTime < 3.8) ? exp(-pow((rDist - (uTime - 1.0) * 4.5) * 2.2, 2.0)) * exp(-(uTime - 1.0) * 0.78) : 0.0;
        float imp2 = (uTime > 8.0 && uTime < 11.5) ? exp(-pow((rDist - (uTime - 8.0) * 4.8) * 1.9, 2.0)) * exp(-(uTime - 8.0) * 0.70) : 0.0;
        float totalRing = clamp(ringGlow * 0.85 + imp1 * 1.65 + imp2 * 1.75, 0.0, 2.2);

        pos.y = floorY + swell + totalRing * 0.16;

        float crest = smoothstep(-0.02, 0.11, swell);
        float innerCarpet = exp(-rDist * 0.38);
        float trunkPool = exp(-rDist * 1.15);
        float trunkContrast = 0.52 + 0.48 * sstep(0.25, 1.55, rDist);
        vec3 rippleTint = mix(vec3(0.45, 0.88, 1.0), vec3(1.0, 0.90, 0.58), 0.5 + 0.5 * sin(rDist * 1.8 - uTime * 2.2));
        col = mix(col, rippleTint, clamp(crest * 0.14 + innerCarpet * 0.06 + totalRing * 0.62, 0.0, 1.0));
        col = pow(col, vec3(1.16)) * (0.30 + innerCarpet * 0.18 + trunkPool * 0.05 + crest * 0.24 + totalRing * 1.05) * trunkContrast;
        alpha = vis * (0.78 + 0.22 * sin(uTime * 3.4 + phase * 58.0));
        sz *= (1.14 + innerCarpet * 0.16 + crest * 0.24 + totalRing * 0.58);
      }

      else if (kind < 4.5) {
        if (aux > 0.65) {
          float isBelt = step(0.90, aux);
          float tw = 0.45 + 0.55 * sin(uTime * (2.2 + phase * 3.8) + phase * 90.0);
          col = pow(col, vec3(1.25)) * (isBelt > 0.5 ? 0.58 : 0.52);
          alpha = tw * (isBelt > 0.5 ? (0.42 + 0.58 * sstep(1.2, 4.5, uTime)) : 1.0);
        } else {
          float fallSpd = 0.31 + aux * 0.59;
          pos.y = mod(pos.y - uTime * fallSpd + 6.5, 13.0) - 6.5;
          pos.x += sin(uTime * 0.68 + phase * 12.0) * 0.36;
          pos.z += cos(uTime * 0.58 + phase * 9.0) * 0.30;
          float snowVis = 0.14 + 0.35 * sstep(2.5, 6.5, uTime) + 0.52 * sstep(7.9, 8.6, uTime);
          col = pow(col, vec3(1.32)) * 0.24;
          alpha = snowVis * (0.60 + 0.40 * sin(uTime * 2.2 + phase * 30.0));
        }
      }

      else if (kind < 5.5) {
        float isCore = step(0.95, aux);
        float preGlow = sstep(6.93, 7.78, uTime) * 0.68;
        float ignite = (uTime >= 8.0) ? springVal(uTime - 8.0, 15.0, 0.42) : 0.0;
        float burstFlash = (uTime >= 8.0) ? exp(-(uTime - 8.0) * 3.2) * 2.0 : 0.0;
        float vis = max(preGlow, ignite);
        if (vis <= 0.005) {
          gl_Position = vec4(2.0, 2.0, 2.0, 1.0); gl_PointSize = 0.0;
          vAlpha = 0.0; vCol = vec3(0.0); vKind = 5.0; return;
        }
        vec3 rel = pos - vec3(0.0, topY, 0.0);

        rel*=.11+.89*sstep(6.94,7.80,uTime)+.15*(ignite-sstep(8.,8.25,uTime));
        rel.xz=rot2(rel.xz,-uAngle+.35*sin(uTime*1.8)+1.48*(1.-sstep(6.94,7.8,uTime)));
        pos = vec3(0.0, topY, 0.0) + rel;
        float pulse = 1.0 + uBeatPulse * 0.35 + burstFlash;
        col = pow(col, vec3(1.18)) * (isCore > 0.5 ? 2.35 : 1.18) * pulse;
        alpha = vis * (0.88 + 0.16 * sin(uTime * 5.5 + phase * 20.0));
        sz *= (0.45 + 0.55 * vis) * (1.0 + burstFlash * 0.50 + uBeatPulse * 0.12);
      }

      else if (kind < 6.5) {
        if (uTime > 1.62) {
          gl_Position = vec4(2.0, 2.0, 2.0, 1.0); gl_PointSize = 0.0;
          vAlpha = 0.0; vCol = vec3(0.0); vKind = 6.0; return;
        }
        float p = clamp(uTime / 1.00, 0.0, 1.0);
        float shrink = 1.0 - pow(p, 2.05);
        vec3 centerP = vec3(0.0, mix(0.22, floorY + 0.18, pow(p, 1.6)), 0.0);
        float hotCore = exp(-abs(uTime - 1.0) * 8.5);
        float fadeIn = sstep(0.0, 0.10, uTime);
        float fadeOut = 1.0 - sstep(1.02, 1.58, uTime);

        if (aux >= 0.92) {
          float subR = (uTime <= 1.0)
            ? (0.28 + (1.0 - p) * 1.15 + sin(uTime * 9.0 + phase * 18.0) * 0.08)
            : (0.20 + (uTime - 1.0) * 16.5);
          vec3 rp = aPos * subR;
          rp.xz = rot2(rp.xz, uTime * (5.2 + p * 8.0) + phase * 6.28);
          rp.xy = rot2(rp.xy, uTime * 3.1);
          pos = centerP + rp;
          col = mix(col, vec3(1.0, 0.98, 0.92), hotCore * 0.85);
          col = pow(col, vec3(1.16)) * (1.52 + hotCore * 3.4);
          alpha = fadeIn * fadeOut * (0.78 + 0.25 * sin(uTime * 14.0 + phase * 70.0));
          sz *= (1.18 + hotCore * 0.95);
        } else {
          float ringNorm = aux / 0.92;
          float ringIdx = floor(ringNorm * 3.0); // 0, 1, 2
          float subFrac = fract(ringNorm * 3.0);
          float isNode = step(0.84, subFrac);
          float isWake = step(0.62, subFrac) * (1.0 - isNode);
          float wakeLag = isWake * fract(phase * 17.3) * 0.20;
          float tEff = max(0.0, uTime - wakeLag);
          float pEff = clamp(tEff / 1.00, 0.0, 1.0);
          float shEff = 1.0 - pow(pEff, 2.05);

          float radiusScale = (tEff <= 1.0)
            ? (0.08 + shEff * (3.35 + ringIdx * 0.82))
            : (0.08 + (tEff - 1.0) * 15.2 * (0.82 + ringIdx * 0.25));

          float spinSpd = 2.4 + pEff * 6.8;
          vec3 rp = aPos * radiusScale;
          rp.xz = rot2(rp.xz, tEff * spinSpd * (ringIdx == 1.0 ? -1.0 : 1.0) + ringIdx * 1.05);
          if (ringIdx < 0.5) {
            rp.xy = rot2(rp.xy, 0.42 + tEff * 1.25);
          } else if (ringIdx < 1.5) {
            rp.yz = rot2(rp.yz, -0.58 - tEff * 1.45);
          } else {
            rp.xy = rot2(rp.xy, -0.75 + tEff * 1.65);
            rp.yz = rot2(rp.yz, 0.35);
          }
          pos = centerP + rp;

          col = mix(col, vec3(1.0, 0.98, 0.92), hotCore * 0.82 + isNode * 0.45);
          col = pow(col, vec3(1.18)) * (isWake > 0.5 ? 1.15 : (1.95 + isNode * 1.45)) * (1.0 + hotCore * 1.65);
          alpha = fadeIn * fadeOut * (isWake > 0.5 ? 0.68 : 0.94) * (0.80 + 0.22 * sin(uTime * 13.0 + phase * 64.0));
          sz *= (1.22 + hotCore * 0.78 + isNode * 0.88 - isWake * 0.22);
        }
      }

      else if (kind < 7.5) {
        if (aux < 0.45) {
          float dt = uTime - 1.00;
          if (dt <= 0.0 || dt > 3.0) {
            gl_Position = vec4(2.0, 2.0, 2.0, 1.0); gl_PointSize = 0.0;
            vAlpha = 0.0; vCol = vec3(0.0); vKind = 7.0; return;
          }
          float ringK = floor((aux / 0.45) * 3.0); // 0, 1, 2
          float spd = 1.30 - ringK * 0.24;
          float rad = (1.0 - exp(-dt * 2.5)) * 8.2 * spd + dt * 1.45 * spd;
          vec3 dir = normalize(vec3(aPos.x, 0.0, aPos.z) + vec3(0.0001));
          pos = vec3(dir.x * rad, floorY + 0.08 + ringK * 0.10 + aPos.y * (0.22 + dt * 0.28), dir.z * rad);
          float fade = sstep(0.0, 0.05, dt) * (1.0 - sstep(1.15, 2.95, dt));
          col = pow(col, vec3(1.22)) * 1.55 * fade;
          alpha = fade * (0.82 + 0.24 * sin(uTime * 10.0 + phase * 40.0));
          sz *= (1.22 - 0.50 * sstep(0.0, 2.8, dt));
        } else if (aux >= 0.84) {
          float trailLag = (aux - 0.84) / 0.16; // 0 head -> 1 tail
          float dt = uTime - 8.00 - trailLag * 0.22;
          if (dt <= 0.0 || dt > 4.6) {
            gl_Position = vec4(2.0, 2.0, 2.0, 1.0); gl_PointSize = 0.0;
            vAlpha = 0.0; vCol = vec3(0.0); vKind = 7.0; return;
          }
          float speed = 0.72 + phase * 0.95;
          float rad = (1.0 - exp(-dt * 2.5)) * 10.5 * speed + dt * 1.35 * speed;
          vec3 dir = aPos;
          dir.xz = rot2(dir.xz, dt * 0.34);
          pos = vec3(0.0, topY, 0.0) + dir * rad;
          pos.y -= dt * dt * 0.26;
          float fade = sstep(0.0, 0.04, dt) * (1.0 - sstep(0.38, 1.72, dt));
          float tailFade = pow(1.0 - trailLag, 1.25);
          float sparkle = 0.72 + 0.55 * sin(uTime * 15.0 + phase * 96.0);
          col = mix(col, vec3(1.0, 0.98, 0.94), (1.0 - trailLag) * 0.38);
          col = pow(col, vec3(1.14)) * 1.55 * fade * tailFade * sparkle;
          alpha = fade * tailFade;
          sz *= (1.48 - 0.60 * trailLag) * (1.0 - 0.36 * sstep(0.8, 4.4, dt));
        } else {
          float isRing = step(aux, 0.66);
          float dt = uTime - 8.00;
          if (dt <= 0.0 || dt > 5.0) {
            gl_Position = vec4(2.0, 2.0, 2.0, 1.0); gl_PointSize = 0.0;
            vAlpha = 0.0; vCol = vec3(0.0); vKind = 7.0; return;
          }
          float speed = (isRing > 0.5) ? (0.94 + phase * 0.10) : (0.58 + phase * 1.18);
          float rad = (1.0 - exp(-dt * 2.35)) * (isRing > 0.5 ? 10.8 : 9.8) * speed + dt * 1.25 * speed;
          vec3 dir = aPos;
          dir.xz = rot2(dir.xz, dt * (isRing > 0.5 ? 0.55 : 0.36));
          pos = vec3(0.0, topY, 0.0) + dir * rad;
          pos.y -= dt * dt * (isRing > 0.5 ? 0.08 : 0.18);
          float fade = sstep(0.0, 0.04, dt) * (1.0 - sstep(0.48, 2.1, dt));
          float sparkle = 0.72 + 0.56 * sin(uTime * 14.0 + phase * 88.0);
          col = pow(col, vec3(1.14)) * (isRing > 0.5 ? 1.52 : 1.34) * fade * sparkle;
          alpha = fade;
          sz *= (1.48 - 0.56 * sstep(0.0, 4.8, dt));
        }
      }

      else if (kind < 8.5) {
        float fwIdx = floor(aux * 4.0);
        float trailLag = fract(aux * 4.0);
        float t0 = (fwIdx < 0.5) ? 9.00 : (fwIdx < 1.5 ? 10.00 : (fwIdx < 2.5 ? 11.50 : 12.00));
        float dt = uTime - t0 - trailLag * 0.16;
        if (dt <= 0.0 || dt > 2.8) {
          gl_Position = vec4(2.0, 2.0, 2.0, 1.0); gl_PointSize = 0.0;
          vAlpha = 0.0; vCol = vec3(0.0); vKind = 8.0; return;
        }
        vec3 origin;

        float signX = mod(fwIdx,2.)==0. ? -1. : 1.;
        vec3 off = vec3(signX*(fwIdx<1.5?5.4:6.65),fwIdx<1.5?2.35:1.45,-3.6);
        off.xz=rot2(off.xz,-(.18+.25*(t0-8.)));
        origin=off;
        float rad = (1.0 - exp(-dt * 2.8)) * (2.48 + .61*sin(aPos.x*182.+aPos.z*156.));
        vec3 pOut = origin + aPos * rad;
        pOut.y -= dt * dt * 0.40;
        pos = pOut;

        float fade = sstep(0.0, 0.05, dt) * (1.0 - sstep(1.1, 2.75, dt));
        float tailFade = pow(1.0 - trailLag, 1.25);
        float tw = 0.65 + 0.55 * sin(uTime * 15.0 + phase * 90.0);
        col = pow(col, vec3(1.26)) * 1.38 * fade * tailFade * tw;
        alpha = fade * tailFade;
        sz *= (1.12 - 0.52 * trailLag) * (1.0 - 0.45 * sstep(0.6, 2.7, dt));
      }

      else if (kind < 9.5) {
        float v = aux;
        float tBirth = 1.05 + v * 1.25;
        float age = uTime - tBirth;
        if (age <= 0.0) {
          gl_Position = vec4(2.0, 2.0, 2.0, 1.0); gl_PointSize = 0.0;
          vAlpha = 0.0; vCol = vec3(0.0); vKind = 9.0; return;
        }
        float settle = clamp(age / 0.62, 0.0, 1.0);
        float inv = 1.0 - (1.0 - pow(1.0 - settle, 3.0));
        pos.xz = rot2(pos.xz * (1.0 + inv * 1.15), uTime * 0.128 + inv * 1.18);
        pos.y -= inv * 0.38;

        float veinPulse = pow(0.5 + 0.5 * sin(v * 14.0 - uTime * 4.4 + phase * 6.28), 3.6);
        float birthFlash = exp(-age * 4.0);
        float topBlend = 1.0 - sstep(0.68, 1.0, v);
        float tw = 0.78 + 0.22 * sin(uTime * 3.0 + phase * 42.0);
        col = mix(col, vec3(1.0, 0.92, 0.54), clamp(birthFlash * 0.65 + veinPulse * 0.48 + waveGlow * 0.60, 0.0, 1.0));
        col = pow(col, vec3(1.24)) * (0.58 + veinPulse * 0.48 + birthFlash * 0.85 + waveGlow * 0.80);
        alpha = sstep(0.0, 0.14, age) * tw * topBlend;
        sz *= (1.06 + 0.35 * birthFlash + 0.24 * veinPulse);
      }

      else if (kind < 10.5) {
        float seg = floor(aux * 8.0);
        float u = fract(aux * 8.0);
        float tEnable = 2.85 + (1.0 - pow(max(0.0, 1.0 - u), 1.0 / 1.52)) * 5.05;
        float enableVis = sstep(tEnable, tEnable + 0.85, uTime);
        if (enableVis <= 0.002) {
          gl_Position = vec4(2.0, 2.0, 2.0, 1.0); gl_PointSize = 0.0;
          vAlpha = 0.0; vCol = vec3(0.0); vKind = 10.0; return;
        }
        float cycleDur = 2.2 + fract(phase * 13.7) * 1.45;
        float lagSec = seg * 0.042;
        float localT = mod(uTime - lagSec + phase * cycleDur * 3.7, cycleDur);
        float frac = localT / cycleDur;

        float detachTime = uTime - localT;
        vec3 startP = aPos;
        startP.xz = rot2(startP.xz, detachTime * 0.128 + localT * 0.14);

        float totalDrop = max(0.85, startP.y - floorY);
        pos.y = startP.y - totalDrop * pow(frac, 1.24);
        float outFlare = 1.0 + 0.22 * pow(frac, 0.75);
        float sway = (0.04 + 0.16 * frac);
        pos.x = startP.x * outFlare + sin(uTime * 1.8 + phase * 31.4 + frac * 4.5) * sway;
        pos.z = startP.z * outFlare + cos(uTime * 1.5 + phase * 27.1 + frac * 4.0) * sway;

        float lifeEnv = sstep(0.0, 0.10, frac) * (1.0 - sstep(0.80, 1.0, frac));
        float tailFade = pow(1.0 - seg / 8.0, 1.45);
        float climaxRich = 0.62 + 0.58 * sstep(7.9, 8.6, uTime) + uBeatPulse * 0.38;
        float sparkle = 0.68 + 0.52 * sin(uTime * 10.0 + phase * 88.0 - seg * 0.75);
        float isHead = step(seg, 0.5);

        col = mix(col, vec3(1.0, 0.98, 0.90), isHead * 0.65);
        col = pow(col, vec3(1.26)) * (isHead > 0.5 ? 1.75 : 0.72) * climaxRich * sparkle;
        alpha = enableVis * lifeEnv * tailFade;
        sz *= (isHead > 0.5 ? 1.32 : (0.98 - seg * 0.095)) * (0.78 + 0.32 * lifeEnv);
      }

      else if (kind < 11.5) {
        float u = aux;
        float tBirth = 2.58 + (1.0 - pow(max(0.0, 1.0 - u), 1.0 / 1.52)) * 5.32;
        float age = uTime - tBirth;
        if (age <= 0.0) {
          gl_Position = vec4(2.0, 2.0, 2.0, 1.0); gl_PointSize = 0.0;
          vAlpha = 0.0; vCol = vec3(0.0); vKind = 11.0; return;
        }
        float grow = sstep(0.0, 0.75, age);
        pos.xz = rot2(pos.xz * (0.45 + 0.55 * grow), uTime * 0.24);
        pos.y += sin(uTime * 1.4 + phase * 18.0) * 0.04;
        float apexGuard = 1.0 - 0.55 * sstep(0.68, 0.96, u);
        float breathe = 0.82 + 0.22 * sin(uTime * 2.2 + u * 6.0) + uBeatPulse * 0.16 + waveGlow * 0.35;
        col = pow(col, vec3(1.22)) * 0.0155 * breathe * apexGuard;
        alpha = grow * (0.75 + 0.25 * sin(uTime * 1.8 + phase * 30.0));
        sz *= (0.75 + 0.25 * grow);
      }

      else {
        float u = aux;
        float tBirth = 2.45 + (1.0 - pow(max(0.0, 1.0 - u), 1.0 / 1.52)) * 5.45;
        float age = uTime - tBirth;
        if (age <= 0.0) {
          gl_Position = vec4(2.0, 2.0, 2.0, 1.0); gl_PointSize = 0.0;
          vAlpha = 0.0; vCol = vec3(0.0); vKind = 12.0; return;
        }
        float settle = sstep(0.0, 0.55, age);
        pos.xz = rot2(pos.xz * (0.65 + 0.35 * settle), uTime * 0.62 - u * 1.2);
        float riseWave = pow(0.5 + 0.5 * sin(u * 16.0 - uTime * 4.8 + phase * 6.28), 3.2);
        float birthFlash = exp(-age * 4.0);
        float apexTame = 1.0 - 0.38 * sstep(0.72, 0.98, u);
        float tw = 0.68 + 0.32 * sin(uTime * 4.6 + phase * 74.0);
        col = mix(col, vec3(1.0, 0.98, 0.96), clamp(birthFlash * 0.65 + riseWave * 0.35, 0.0, 1.0));
        col = pow(col, vec3(1.16)) * (0.14 + riseWave * 0.24 + birthFlash * 0.45 + uBeatPulse * 0.14 + waveGlow * 0.28) * apexTame;
        alpha = settle * tw;
        sz *= (0.92 + riseWave * 0.36 + birthFlash * 0.35);
      }

      if (uReflect < 0.0) {
        if (pos.y < floorY) {
          gl_Position = vec4(2.0, 2.0, 2.0, 1.0); gl_PointSize = 0.0;
          vAlpha = 0.0; vCol = vec3(0.0); vKind = kind; return;
        }
        float hAbove = pos.y - floorY;
        pos.y = floorY - hAbove;
        float rDist = length(pos.xz);
        float rip = sin(rDist * 3.8 - uTime * 3.4 + hAbove * 2.4) * (0.028 + 0.020 * hAbove);
        pos.x += rip;
        pos.z += rip * 0.7;
        alpha *= 0.34 * exp(-hAbove * 0.30);
        if (kind > 1.5 && kind < 2.5) alpha *= 0.38; // Keep mirror reflection silky, not cluttered with bright star discs!
      }

      
      float viewZ=dot(pos.xz,vec2(sin(uAngle),cos(uAngle)));
      float front=sstep(-.84,.74,viewZ);
      if(kind<.5){
        float hot=pow(phase,14.);
        vec3 fir=mix(vec3(.009,.29,.28),vec3(.05,.87,.68),sstep(.42,1.0,aCol.g));
        fir=mix(fir,vec3(.38,.86,1.0),sstep(.87,1.,aCol.b)*.54);
        vec3 tint=mix(fir,vec3(1.,.56,.11),hot);
        col=tint*length(col)*(.14+.88*front)*(.56+.75*phase);
        sz*=1.02;
      }else if(kind<1.5){
        col=length(col)*vec3(1.0,.445+.19*phase,.065+.11*phase)*(.045+1.15*front);
        sz*=1.14;
      }else if(kind<2.5){
        col=vec3(1.,.53+.31*phase,.115+.27*phase)*length(col)*(.12+.72*front);
        sz*=.76;
      }else if(kind<3.5){
        col=mix(vec3(.025,.31,.64),vec3(1.,.53,.082),sstep(.48,.96,aCol.r))*length(col)*.36;
        sz*=.76;
      }else if(kind<4.5){
        col=vec3(.67,.92,1.)*length(col)*.54;
      }else if(kind<5.5){
        col*=aMeta.x>.5 ? .84 : .31;
      }else if(kind<6.5){
        col=mix(vec3(1.,.49,.102),vec3(.13,.86,1.),sstep(.22,.88,aCol.b))*length(col)*.62;
      }else if(kind<8.5){
        col=mix(vec3(1.,.43,.052),vec3(.23,.86,1.),step(.78,phase))*length(col)*(kind<7.5?.30:1.02);
        sz*=kind<7.5?.76:1.08;
      }else if(kind<9.5){col*=.55;}
      else if(kind<10.5){col=vec3(1.,.56,.14)*length(col)*.57;}
      else if(kind<11.5){col=length(col)*vec3(.012,.36,.35)*.2;}
      else{col=length(col)*vec3(.03,.66,.54)*.22;}
      vec4 clip = uVP * vec4(pos, 1.0);
      gl_Position = clip;
      float dist = max(clip.w, 0.38);
      if(kind>2.1 && kind<2.3){
        col=phase<.75 ? vec3(1.,.016,.007):vec3(1.,.35,.02);
        sz*=.83;
        alpha*=sstep(-.06,.39,viewZ)*1.24;
      }
      vCol = col;
      vKind = kind;
      vAlpha = alpha;
      float starMaxPt = mix(106.0, 198.0, sstep(4.2, 9.6, dist));
      float maxPt = (kind > 1.5 && kind < 2.5) ? starMaxPt
                  : (kind > 6.5 && kind < 8.5) ? 40.0
                  : (kind > 2.5 && kind < 3.5) ? 24.0
                  : 220.0;
      float minPt = (kind > 6.5 && kind < 8.5) ? 4.4
                  : (kind > 2.5 && kind < 3.5) ? 3.8
                  : (kind > 3.5 && kind < 4.5) ? 1.4
                  : 2.05;
      gl_PointSize = clamp(sz * (uHeight * 0.52) / dist, minPt, maxPt);
    }
  `, `#version 300 es
    precision highp float;
    in vec3 vCol;
    in float vKind;
    in float vAlpha;
    out vec4 fragColor;
    void main() {
      if (vAlpha <= 0.002) discard;
      vec2 p = gl_PointCoord * 2.0 - 1.0;
      float r2 = dot(p, p);
      if (r2 > 1.0) discard;
      float r = sqrt(r2);

      float shape = 0.0;
      if(vKind>2.1 && vKind<2.3){
        vec3 n=vec3(p,sqrt(max(0.,1.-r2)));
        float a=max(0.,dot(n,normalize(vec3(-.5,-.75,.45))));
        float spark=exp(-100.*dot(p+vec2(.35,.48),p+vec2(.35,.48)));
        float glow=pow(1.-n.z,2.);
        vec3 rgb=vCol*(.16+.72*a+glow*1.6+.5*pow(r,5.));
        rgb+=vec3(1.,.83,.42)*(spark*3.+.43*glow+.26*pow(a,20.));
        fragColor=vec4(rgb*vAlpha*(1.-smoothstep(.9,1.,r)),1.);
        return;
      }else if (vKind > 4.5 && vKind < 5.5) {
        float core = exp(-r * 6.8);
        float ray1 = exp(-abs(p.x) * 22.0) * exp(-abs(p.y) * 1.45);
        float ray2 = exp(-abs(p.y) * 22.0) * exp(-abs(p.x) * 1.45);
        vec2 rp = mat2(0.7071, -0.7071, 0.7071, 0.7071) * p;
        float ray3 = exp(-abs(rp.x) * 26.0) * exp(-abs(rp.y) * 2.2) * 0.85;
        float ray4 = exp(-abs(rp.y) * 26.0) * exp(-abs(rp.x) * 2.2) * 0.85;
        shape = clamp(core * 1.9 + (ray1 + ray2 + ray3 + ray4) * 1.35, 0.0, 3.2);
      } else if (vKind > 1.5 && vKind < 2.5) {
        float edgeFade = smoothstep(1.0, 0.68, r);
        float core = exp(-r * 11.5);
        float innerGlow = exp(-r * 5.8) * 0.28;
        float r1 = exp(-abs(p.x) * 38.0) * exp(-abs(p.y) * 1.10);
        float r2 = exp(-abs(p.y) * 38.0) * exp(-abs(p.x) * 1.10);
        vec2 rp = mat2(0.7071, -0.7071, 0.7071, 0.7071) * p;
        float r3 = exp(-abs(rp.x) * 44.0) * exp(-abs(rp.y) * 1.65) * 0.85;
        float r4 = exp(-abs(rp.y) * 44.0) * exp(-abs(rp.x) * 1.65) * 0.85;
        shape = clamp((core * 2.95 + innerGlow + (r1 + r2 + r3 + r4) * 1.95) * edgeFade, 0.0, 4.2);
      } else if (vKind > 2.5 && vKind < 3.5) {
        float core = exp(-r2 * 7.8);
        float glow = exp(-r * 4.2) * 0.30;
        float rim = smoothstep(1.0, 0.42, r) * 0.14;
        shape = core * 1.18 + glow + rim;
      } else if (vKind > 6.5 && vKind < 8.5) {
        float core = exp(-r2 * 7.6);
        float glow = exp(-r * 4.0) * 0.34;
        float glint = (exp(-abs(p.x) * 20.0) * exp(-abs(p.y) * 2.4) + exp(-abs(p.y) * 20.0) * exp(-abs(p.x) * 2.4)) * 0.52;
        shape = core * 1.32 + glow + glint;
      } else if (vKind > 3.5 && vKind < 4.5) {
        float core = exp(-r2 * 5.2);
        float disc = smoothstep(1.0, 0.18, r) * 0.44;
        shape = core * 1.15 + disc * 0.58;
      } else if (vKind > 11.5) {
        float core = exp(-r2 * 8.2);
        float glow = exp(-r * 3.8) * 0.38;
        shape = core * 1.20 + glow;
      } else if (vKind > 10.5) {
        float puff = exp(-r2 * 3.8) * smoothstep(1.0, 0.12, r);
        shape = puff;
      } else if (vKind > 9.5) {
        float core = exp(-r2 * 8.2);
        float vStreak = exp(-abs(p.x) * 22.0) * exp(-abs(p.y) * 1.10) * 1.10;
        float hGlint = exp(-abs(p.y) * 22.0) * exp(-abs(p.x) * 4.2) * 0.55;
        shape = core * 1.35 + vStreak + hGlint;
      } else {
        float core = exp(-r2 * 13.5);
        float glow = exp(-r * 5.0) * 0.28;
        float micro = (exp(-abs(p.x) * 22.0) * exp(-abs(p.y) * 5.5) + exp(-abs(p.y) * 22.0) * exp(-abs(p.x) * 5.5)) * 0.22;
        shape = core + glow + micro;
      }
      fragColor = vec4(vCol * shape * vAlpha, 1.0);
    }
  `);

  const blurProg = makeProg(`#version 300 es
    layout(location=0) in vec2 p; out vec2 uv;
    void main(){ uv = p * 0.5 + 0.5; gl_Position = vec4(p, 0.0, 1.0); }
  `, `#version 300 es
    precision highp float;
    in vec2 uv; out vec4 fragColor;
    uniform sampler2D uTex;
    uniform vec2 uDir;
    uniform float uThresh;
    vec3 sampleC(vec2 c){
      vec3 v = texture(uTex, c).rgb;
      if (uThresh > 0.0) {
        float l = dot(v, vec3(0.2126, 0.7152, 0.0722));
        v *= max(0.0, l - uThresh) / max(l, 0.0001);
      }
      return v;
    }
    void main() {
      vec3 sum = sampleC(uv) * 0.227027;
      sum += sampleC(uv + uDir * 1.384615) * 0.316216;
      sum += sampleC(uv - uDir * 1.384615) * 0.316216;
      sum += sampleC(uv + uDir * 3.230769) * 0.070270;
      sum += sampleC(uv - uDir * 3.230769) * 0.070270;
      fragColor = vec4(sum, 1.0);
    }
  `);

  const compProg = makeProg(`#version 300 es
    layout(location=0) in vec2 p; out vec2 uv;
    void main(){ uv = p * 0.5 + 0.5; gl_Position = vec4(p, 0.0, 1.0); }
  `, `#version 300 es
    precision highp float;
    in vec2 uv; out vec4 fragColor;
    uniform sampler2D uScene;
    uniform sampler2D uBloom1;
    uniform sampler2D uBloom2;
    uniform sampler2D uFlare;
    uniform vec2 uInvScene; // (1/2880, 1/1620)
    uniform float uTime;
    vec3 aces(vec3 x){
      return clamp((x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14), 0.0, 1.0);
    }
    float hash12(vec2 p){
      vec3 p3 = fract(vec3(p.xyx) * 0.1031);
      p3 += dot(p3, p3.yzx + 33.33);
      return fract((p3.x + p3.y) * p3.z);
    }
    void main(){
      vec3 hdr = (
        texture(uScene, uv + uInvScene * vec2( 0.38,  0.14)).rgb +
        texture(uScene, uv + uInvScene * vec2(-0.14,  0.38)).rgb +
        texture(uScene, uv + uInvScene * vec2(-0.38, -0.14)).rgb +
        texture(uScene, uv + uInvScene * vec2( 0.14, -0.38)).rgb
      ) * 0.25;

      vec3 blurRef = (
        texture(uScene, uv + uInvScene * vec2( 1.2,  0.0)).rgb +
        texture(uScene, uv + uInvScene * vec2(-1.2,  0.0)).rgb +
        texture(uScene, uv + uInvScene * vec2( 0.0,  1.2)).rgb +
        texture(uScene, uv + uInvScene * vec2( 0.0, -1.2)).rgb
      ) * 0.25;
      hdr = max(vec3(0.0), hdr + (hdr - blurRef) * 0.22);

      vec3 b1 = texture(uBloom1, uv).rgb;
      vec3 b2 = texture(uBloom2, uv).rgb;
      vec3 fl = texture(uFlare, uv).rgb;
      vec3 col = hdr + b1 * 0.42 + b2 * 0.30 + fl * vec3(1.14, 0.94, 0.72) * 0.20;
      col = aces(col * 1.01);
      col = pow(col, vec3(1.0 / 2.2));

      vec2 v = uv - 0.5;
      col *= 1.0 - dot(v, v) * 0.24;

      float r1 = hash12(gl_FragCoord.xy + fract(uTime * 17.3) * 100.0);
      float r2 = hash12(gl_FragCoord.xy + fract(uTime * 31.7) * 100.0 + 47.0);
      col += (r1 + r2 - 1.0) * (1.2 / 255.0);

      col *= (1.-smoothstep(14.53,15.,uTime)) * (.18+.82*smoothstep(0.,.2,uTime));fragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
    }
  `);

  const positions = [], colors = [], metas = [];
  function pushP(x, y, z, r, g, b, size, kind, aux) {
    positions.push(x, y, z);
    colors.push(r, g, b);
    metas.push(size, rng(), kind, aux);
  }

  const floorY = -2.65;
  const baseY = -1.52;
  const treeH = 4.66;
  const maxR = 3.08; // Dramatic sweeping concave bell-skirt matching reference image!
  const topY = baseY + treeH + 0.24; // +3.38
  const tiers = 9;   // 9 BOLD, UNMISTAKABLE CASCADING CRYSTAL PINE BOUGH TIERS!

  function treeProfileR(u) {
    return Math.pow(Math.max(0.0, 1.0 - u * 0.96), 1.58) * maxR + 0.12;
  }

  for (let tIdx = 0; tIdx < tiers; tIdx++) {
    const uTier = tIdx / (tiers - 0.55); // 0.0 at flared bottom skirt -> ~0.95 near crown
    const tierMaxR = treeProfileR(uTier);
    const branchCount = Math.max(8, Math.round(26 - uTier * 18));
    const tierWeight = Math.pow(1.0 - uTier * 0.78, 1.50);
    const ptsPerBranch = Math.max(700, Math.round(4700 * tierWeight));
    const tierY0 = baseY + uTier * treeH + 0.20 * (1.0 - uTier);

    for (let bIdx = 0; bIdx < branchCount; bIdx++) {
      const baseAng = (bIdx / branchCount) * Math.PI * 2 + tIdx * 0.618 * Math.PI + (rng() - 0.5) * 0.10;
      const bLen = tierMaxR * (0.94 + rng() * 0.14);
      const swirlSweep = 0.44 + rng() * 0.14; // Graceful sweeping arc curl!

      for (let k = 0; k < ptsPerBranch; k++) {
        const s = Math.pow(rng(), 0.68); // Dense toward the sweeping illuminated outer bough arcs!
        const rad = 0.06 + s * bLen;
        const ang = baseAng + s * swirlSweep;
        const catenaryDrop = (-0.42 * Math.sin(s * Math.PI * 0.78) + 0.11 * Math.pow(s, 3.0)) * (1.0 - uTier * 0.52);
        const bx = Math.cos(ang) * rad;
        const bz = Math.sin(ang) * rad;
        const by = tierY0 + catenaryDrop;

        const tx = Math.cos(ang), tz = Math.sin(ang);
        const sx = -tz, sz = tx;

        const isSpine = k < ptsPerBranch * 0.42; // 42% blazing frosted diamond-white & silver-lavender arching bough ridge!
        let px, py, pz, cr, cg, cb, szP;

        if (isSpine) {
          const crestSpread = (0.030 + 0.072 * Math.sin(s * Math.PI)) * (1.0 - uTier * 0.45);
          const jitter = (rng() - 0.5) * crestSpread;
          px = bx + sx * jitter;
          pz = bz + sz * jitter;
          py = by + 0.045 + (rng() - 0.5) * 0.032;

          const spRoll = rng();
          if (s > 0.42 && spRoll < 0.50) {
            const lav = rng() < 0.48;
            cr = lav ? 0.90 : 1.00;
            cg = lav ? 0.80 : 0.98;
            cb = 1.00;
          } else if (spRoll < 0.70) {
            cr = 1.00; cg = 0.95; cb = 0.88; // Pearl-champagne spine highlight
          } else if (spRoll < 0.82) {
            cr = 1.00; cg = 0.78; cb = 0.26; // Molten gold crest accent
          } else if (spRoll < 0.93) {
            cr = 1.00; cg = 0.42; cb = 0.78; // Sakura rose-pink jewel highlight!
          } else {
            cr = 0.30; cg = 0.78; cb = 1.00; // Sapphire-cyan crystal spark
          }
          const tipBoost = 1.16 + 0.42 * Math.pow(s, 1.4);
          cr *= tipBoost; cg *= tipBoost; cb *= tipBoost;
          szP = 0.020 + rng() * 0.039 * (0.72 + 0.48 * s);
        } else {
          const sideSign = (k % 2 === 0) ? 1.0 : -1.0;
          const needleLen = (0.11 + 0.32 * Math.sin(s * Math.PI * 0.90 + 0.14)) * (1.0 - uTier * 0.48);
          const nFrac = Math.pow(rng(), 0.68);
          const fwd = nFrac * needleLen * 0.56;
          const lat = sideSign * nFrac * needleLen * 0.86;
          const vDrop = -nFrac * needleLen * 0.34 + (rng() - 0.5) * 0.038;

          px = bx + tx * fwd + sx * lat;
          pz = bz + tz * fwd + sz * lat;
          py = by + vDrop;

          const shade = 0.60 + 0.40 * (1.0 - nFrac * 0.42);
          const cRoll = rng();
          if (nFrac > 0.74 && cRoll < 0.40) {
            cr = 0.94; cg = 0.84; cb = 1.00; // Frosted diamond-lavender needle tips
          } else if (cRoll < 0.40) {
            cr = 1.00; cg = 0.72 + rng() * 0.16; cb = 0.18 + rng() * 0.16; // Warm molten gold core
          } else if (cRoll < 0.60) {
            cr = 1.00; cg = 0.94; cb = 0.82; // Champagne diamond ivory
          } else if (cRoll < 0.76) {
            cr = 1.00; cg = 0.38 + rng() * 0.18; cb = 0.74 + rng() * 0.14; // Lush Sakura & Rose-Pink crystals!
          } else if (cRoll < 0.84) {
            cr = 0.84; cg = 0.46; cb = 1.00; // Amethyst-orchid violet jewel
          } else if (cRoll < 0.92) {
            cr = 0.24; cg = 0.72; cb = 1.00; // Sapphire ice-blue crystal
          } else if (cRoll < 0.97) {
            cr = 0.24; cg = 0.96; cb = 0.78; // Emerald-aqua mint crystal
          } else {
            cr = 1.00; cg = 0.48; cb = 0.28; // Ruby-coral warm fire facet
          }
          cr *= shade; cg *= shade; cb *= shade;
          szP = 0.015 + rng() * 0.030;
        }
        const uNorm = clamp((py - baseY) / treeH, 0.005, 0.995);
        pushP(px, py, pz, cr, cg, cb, szP, 0.0, uNorm);
      }
    }
  }

  for (let i = 0; i < 110000; i++) {
    const u = Math.pow(rng(), 1.48) * 0.88 + 0.02;
    const maxAtU = treeProfileR(u);
    const rFrac = 0.14 + 0.62 * Math.sqrt(rng());
    const rad = maxAtU * rFrac;
    const whorlArm = (i % 7);
    const theta = (whorlArm / 7) * Math.PI * 2 + u * 9.5 + (rng() - 0.5) * 0.78;
    const droop = -0.18 * rFrac * (1.0 - u * 0.5);
    const px = Math.cos(theta) * rad;
    const pz = Math.sin(theta) * rad;
    const py = baseY + u * treeH + droop + (rng() - 0.5) * 0.18;

    const depthShade = 0.52 + 0.32 * rFrac; // Subtle depth shading so outer white-lavender boughs pop crisply in front!
    const cp = rng();
    let cr, cg, cb;
    if (cp < 0.44) { cr = 1.00; cg = 0.70 + rng() * 0.14; cb = 0.18 + rng() * 0.12; }       // Rich Warm Molten Gold
    else if (cp < 0.64) { cr = 1.00; cg = 0.40 + rng() * 0.16; cb = 0.76 + rng() * 0.12; }  // Lush Sakura Rose-Pink
    else if (cp < 0.80) { cr = 0.24; cg = 0.72; cb = 1.00; }                                // Deep Sapphire Ice-Blue
    else if (cp < 0.92) { cr = 1.00; cg = 0.92; cb = 0.82; }                                // Soft Champagne Pearl
    else { cr = 0.84; cg = 0.48; cb = 1.00; }                                               // Amethyst Violet Jewel
    pushP(px, py, pz, cr * depthShade, cg * depthShade, cb * depthShade, 0.017 + rng() * 0.029, 0.0, clamp(u, 0.01, 0.96));
  }

  for (let strand = 0; strand < 4; strand++) {
    const offset = (strand % 2)*Math.PI + Math.floor(strand/2)*0.28;
    const nPerStrand = 18000;
    for (let i = 0; i < nPerStrand; i++) {
      const u = i / nPerStrand;
      const turns = 3.3;
      const theta = u * turns * Math.PI * 2 + offset;
      const tierWave = Math.sin(u * tiers * Math.PI * 2);
      const scatter = Math.pow(rng(), 2.1) * 0.072 * (rng() < 0.5 ? -1 : 1);
      const rad = (treeProfileR(u) * (1.03 + 0.05 * tierWave)) + scatter;
      const y = baseY + u * treeH + tierWave * 0.045 + (rng() - 0.5) * 0.050;
      const ph = (strand + rng() * 0.96) / 4.0;
      positions.push(Math.cos(theta) * rad, y, Math.sin(theta) * rad);
      const jewelSpark = rng();
      if (jewelSpark < 0.14) {
        const j = Math.floor(rng() * 4);
        if (j === 0) colors.push(0.32, 0.80, 1.0);       // Sapphire jewel spark
        else if (j === 1) colors.push(1.0, 0.40, 0.76);  // Rose-magenta spark
        else if (j === 2) colors.push(0.84, 0.48, 1.0);  // Amethyst spark
        else colors.push(0.28, 0.96, 0.80);              // Aqua-emerald spark
      } else if (strand === 0) colors.push(1.0, 0.98, 1.0);
      else if (strand === 1) colors.push(0.86, 0.76, 1.0);
      else if (strand === 2) colors.push(1.0, 0.78 + rng() * 0.16, 0.24);
      else colors.push(0.76, 0.90, 1.0);
      metas.push(0.018 + rng() * 0.034, ph, 1.0, u);
    }
  }

  for (let i = 0; i < 182; i++) {
    const isHero = i < 32;
    const tIdx = Math.floor(Math.pow(rng(), 1.42) * tiers);
    const uTier = tIdx / (tiers - 0.55);
    const u = clamp(uTier + (rng() - 0.5) * 0.042, 0.02, 0.94);
    const theta = rng() * Math.PI * 2;
    const rad = treeProfileR(u) * (0.95 + rng() * 0.13);
    const pal = i % 10;
    let r, g, b;
    if (pal === 0 || pal === 3) { r = 1.00; g = 0.38; b = 0.76; }       // Vivid Rose-Pink Diamond Flare!
    else if (pal === 5 || pal === 8) { r = 1.00; g = 0.58; b = 0.86; }  // Dreamy Sakura-Blush Pink Flare!
    else if (pal === 1 || pal === 6) { r = 1.00; g = 0.99; b = 1.00; }  // Blazing Pure Diamond White
    else if (pal === 2 || pal === 7) { r = 1.00; g = 0.82; b = 0.28; }  // Radiant Molten Gold
    else if (pal === 4) { r = 0.30; g = 0.80; b = 1.00; }               // Electric Ice Sapphire Blue
    else { r = 0.88; g = 0.64; b = 1.00; }                              // Luminous Amethyst Lavender
    const sz = isHero
      ? (0.44 + Math.pow(rng(), 1.38) * 0.34)   // BIG blazing hero optical diamond starbursts!
      : (0.17 + Math.pow(rng(), 1.75) * 0.25);  // Crisp bright jewel accent starbursts!
    pushP(Math.cos(theta)*rad, baseY + u*treeH, Math.sin(theta)*rad, r, g, b, sz, 2.0, u);
  }

  for (let i = 0; i < 62000; i++) {
    let dist, theta, bandType = 0;
    if (i < 44000) {
      dist = Math.min(13.0, Math.sqrt(-Math.log(1.0 - rng() * 0.996)) * 3.15);
      theta = rng() * Math.PI * 2;
      const swirlVal = Math.sin(theta * 2.0 + dist * 1.28);
      bandType = (swirlVal + (rng() - 0.5) * 0.26) > -0.04 ? 1 : 0;
    } else {
      const arm = i % 4;
      dist = Math.min(13.2, 0.55 + Math.sqrt(-Math.log(1.0 - rng() * 0.994)) * 3.85);
      theta = arm * (Math.PI * 0.5) + dist * 0.66 + (rng() - 0.5) * (0.62 + dist * 0.09);
      bandType = (arm % 2 === 0) ? 1 : 0;
    }
    const fade = Math.max(0.20, Math.exp(-dist * 0.130));
    const cPick = rng();
    let cr, cg, cb;
    if (bandType === 1) {
      if (cPick < 0.46) { cr = 0.08; cg = 0.46; cb = 1.00; }       // Deep Royal Sapphire Blue
      else if (cPick < 0.78) { cr = 0.22; cg = 0.78; cb = 1.00; }  // Luminous Electric Ice-Blue
      else if (cPick < 0.90) { cr = 0.78; cg = 0.92; cb = 1.00; }  // Frost Diamond Blue-White
      else { cr = 1.00; cg = 0.48; cb = 0.82; }                    // Sakura Pink Accent Spark
    } else {
      if (cPick < 0.60) { cr = 1.00; cg = 0.76; cb = 0.22; }       // Molten Gold
      else if (cPick < 0.84) { cr = 1.00; cg = 0.95; cb = 0.86; }  // Diamond Champagne White
      else if (cPick < 0.94) { cr = 0.22; cg = 0.72; cb = 1.00; }  // Sapphire Sparkle
      else { cr = 1.00; cg = 0.46; cb = 0.80; }                    // Rose-Pink Accent
    }
    pushP(
      Math.cos(theta) * dist,
      floorY,
      Math.sin(theta) * dist,
      cr * fade, cg * fade, cb * fade,
      0.044 + rng() * 0.068, 3.0, dist
    );
  }

  for (let i = 0; i < 110; i++) {
    const th = rng() * Math.PI * 2;
    const ph = Math.acos(2 * rng() - 1);
    const rr = 17.5 + rng() * 13.5;
    const cp = rng();
    let cr, cg, cb;
    if (cp < 0.38) { cr = 1.0; cg = 0.84; cb = 0.42; }       // Warm Gold Orb
    else if (cp < 0.72) { cr = 0.34; cg = 0.80; cb = 1.0; }  // Sapphire Blue Orb
    else if (cp < 0.88) { cr = 1.0; cg = 0.54; cb = 0.84; }  // Soft Sakura Pink Orb
    else { cr = 1.0; cg = 0.97; cb = 0.95; }                 // Diamond White Orb
    pushP(
      rr * Math.sin(ph) * Math.cos(th),
      Math.abs(rr * Math.cos(ph)) - 2.0,
      rr * Math.sin(ph) * Math.sin(th),
      cr, cg, cb, 0.085 + rng() * 0.115, 4.0, 0.82
    );
  }
  for (let i = 0; i < 135; i++) {
    const sz = 0.095 + rng() * 0.145; // Exclusively sparse, larger glowing bokeh light orbs!
    const cp = rng();
    let cr, cg, cb;
    if (cp < 0.42) { cr = 1.0; cg = 0.82; cb = 0.34; }       // Warm Gold Bokeh
    else if (cp < 0.74) { cr = 0.28; cg = 0.78; cb = 1.0; }  // Sapphire Blue Bokeh
    else if (cp < 0.90) { cr = 1.0; cg = 0.50; cb = 0.82; }  // Rose-Pink Bokeh
    else { cr = 1.0; cg = 0.97; cb = 0.92; }                 // Champagne White Bokeh
    pushP((rng()-0.5)*21.0, (rng()-0.5)*13.5, (rng()-0.5)*16.5,
      cr, cg, cb, sz, 4.0, rng() * 0.55);
  }


  const apex=(j)=>{const a=Math.PI*(.5+.2*j),r=j%2===0?.47:.206;return [Math.cos(a)*r,Math.sin(a)*r]};
  for(let i=0;i<30500;i++){
    const j=i%10,a=apex(j),b=apex(j+1);
    const edge=i<3200,fil=i>=3200&&i<5000;
    const r=edge?.992+rng()*.016:Math.sqrt(rng()), k=fil?rng()*.015:rng();
    const x=r*lerp(a[0],b[0],k),y=r*lerp(a[1],b[1],k);
    const z=.112*(1-r)+.047*r*(j%2?k:1-k);
    const v=edge?1.36:fil?1.17:(j%2?.92:.22)*(.77+.23*Math.sin(j*4.3));
    pushP(x,topY+y,z,v,v*(edge?.58:.37),v*(edge?.12:.036),edge?.033:.035,5.,.99);
  }
  pushP(0,topY,.15,1,.85,.38,1.12,5,.99);
  for (let ring = 0; ring < 3; ring++) {
    for (let i = 0; i < 7600; i++) {
      const a = (i / 7600) * Math.PI * 2 + (rng() - 0.5) * 0.003;
      const subBand = i % 5;
      const railOffset = (subBand === 0) ? 0.0 : (subBand === 1 ? 0.042 : (subBand === 2 ? -0.042 : (rng() - 0.5) * 0.058));
      const rad = 1.0 + railOffset + (rng() - 0.5) * 0.014;
      const yJit = (rng() - 0.5) * (subBand < 3 ? 0.018 : 0.048);
      const cp = rng();
      let cr, cg, cb;
      if (cp < 0.46) { cr = 1.00; cg = 0.78; cb = 0.24; }       // Molten Imperial Gold
      else if (cp < 0.74) { cr = 1.00; cg = 0.97; cb = 0.92; }  // Diamond Champagne White
      else if (cp < 0.84) { cr = 0.88; cg = 0.66; cb = 1.00; }  // Amethyst Violet
      else if (cp < 0.92) { cr = 0.34; cg = 0.84; cb = 1.00; }  // Ice Sapphire Glint
      else { cr = 1.00; cg = 0.44; cb = 0.78; }                 // Rose-Magenta Jewel Glint
      pushP(
        Math.cos(a) * rad, yJit, Math.sin(a) * rad,
        cr, cg, cb, 0.025 + rng() * 0.032,
        6.0, ((ring + rng() * 0.58) / 3.0) * 0.92
      );
    }
    for (let i = 0; i < 2600; i++) {
      const a = rng() * Math.PI * 2;
      const rad = 1.0 + (rng() - 0.42) * 0.18;
      const yJit = (rng() - 0.5) * 0.13;
      const cp = rng();
      const cr = cp < 0.52 ? 1.0 : (cp < 0.78 ? 0.86 : 0.38);
      const cg = cp < 0.52 ? 0.82 : (cp < 0.78 ? 0.70 : 0.84);
      const cb = cp < 0.52 ? 0.28 : 1.0;
      pushP(
        Math.cos(a) * rad, yJit, Math.sin(a) * rad,
        cr, cg, cb, 0.022 + rng() * 0.032,
        6.0, ((ring + 0.64 + rng() * 0.18) / 3.0) * 0.92
      );
    }
    for (let n = 0; n < 12; n++) {
      const a0 = (n / 12) * Math.PI * 2;
      for (let j = 0; j < 50; j++) {
        const isRadialSpike = (j % 2 === 0);
        const s = (rng() - 0.5);
        const a = a0 + (isRadialSpike ? s * 0.006 : s * 0.024);
        const rad = 1.0 + (isRadialSpike ? s * 0.11 : s * 0.012);
        const yJit = (rng() - 0.5) * 0.018;
        const isJewel = (n % 2 === 1);
        const cr = isJewel ? (ring === 0 ? 1.0 : (ring === 1 ? 0.36 : 0.88)) : 1.0;
        const cg = isJewel ? (ring === 0 ? 0.46 : (ring === 1 ? 0.86 : 0.64)) : 0.98;
        const cb = isJewel ? (ring === 0 ? 0.78 : 1.0) : 0.90;
        pushP(
          Math.cos(a) * rad, yJit, Math.sin(a) * rad,
          cr, cg, cb, 0.020 + rng() * 0.032,
          6.0, ((ring + 0.86 + rng() * 0.12) / 3.0) * 0.92
        );
      }
    }
  }
  for (let i = 0; i < 3600; i++) {
    const u = rng() * 2 - 1;
    const th = rng() * Math.PI * 2;
    const s = Math.sqrt(1 - u * u);
    const rr = Math.pow(rng(), 0.75);
    const cp = rng();
    const cr = cp < 0.55 ? 1.0 : (cp < 0.82 ? 1.0 : 0.84);
    const cg = cp < 0.55 ? 0.84 : (cp < 0.82 ? 0.98 : 0.78);
    const cb = cp < 0.55 ? 0.30 : (cp < 0.82 ? 0.92 : 1.0);
    pushP(s * Math.cos(th) * rr, u * rr * 0.65, s * Math.sin(th) * rr, cr, cg, cb, 0.022 + rng() * 0.036, 6.0, 0.96);
  }

  for (let i = 0; i < 14000; i++) {
    const a = rng() * Math.PI * 2;
    const sub = rng();
    const cp = rng();
    let cr, cg, cb;
    if (cp < 0.48) { cr = 1.00; cg = 0.80; cb = 0.26; }
    else if (cp < 0.78) { cr = 1.00; cg = 0.97; cb = 0.90; }
    else if (cp < 0.88) { cr = 0.88; cg = 0.72; cb = 1.00; }
    else if (cp < 0.95) { cr = 0.38; cg = 0.84; cb = 1.00; }
    else { cr = 1.00; cg = 0.48; cb = 0.78; }
    pushP(Math.cos(a), (rng()-0.5)*0.44, Math.sin(a),
      cr, cg, cb, 0.024 + rng()*0.038, 7.0, sub * 0.44);
  }
  for (let i = 0; i < 5500; i++) {
    const a = rng() * Math.PI * 2;
    const tilt = (i < 2750)
      ? Math.sin(a) * 0.24 + (rng() - 0.5) * 0.14
      : Math.cos(a) * -0.44 + (rng() - 0.5) * 0.14;
    const dx = Math.cos(a), dy = tilt, dz = Math.sin(a);
    const cp = rng();
    let cr, cg, cb;
    if (cp < 0.45) { cr = 1.00; cg = 0.82; cb = 0.26; }
    else if (cp < 0.74) { cr = 1.00; cg = 0.98; cb = 0.94; }
    else if (cp < 0.87) { cr = 1.00; cg = 0.46; cb = 0.80; }
    else { cr = 0.34; cg = 0.82; cb = 1.00; }
    pushP(dx, dy, dz, cr, cg, cb, 0.062 + rng() * 0.086, 7.0, 0.56);
  }
  for (let i = 0; i < 7500; i++) {
    const u = rng() * 2 - 1;
    const th = rng() * Math.PI * 2;
    const s = Math.sqrt(1 - u * u);
    const dx = s * Math.cos(th), dy = u, dz = s * Math.sin(th);
    const cp = rng();
    let cr, cg, cb;
    if (cp < 0.36) { cr = 1.00; cg = 0.80; cb = 0.24; }
    else if (cp < 0.62) { cr = 1.00; cg = 0.97; cb = 0.92; }
    else if (cp < 0.78) { cr = 1.00; cg = 0.42; cb = 0.78; }
    else if (cp < 0.90) { cr = 0.30; cg = 0.82; cb = 1.00; }
    else { cr = 0.86; cg = 0.56; cb = 1.00; }
    pushP(dx, dy, dz, cr, cg, cb, 0.062 + rng() * 0.094, 7.0, 0.74);
  }
  for (let rIdx = 0; rIdx < 1000; rIdx++) {
    const u = rng() * 2 - 1;
    const th = rng() * Math.PI * 2;
    const s = Math.sqrt(1 - u * u);
    const dx = s * Math.cos(th), dy = u * 0.82 + 0.14, dz = s * Math.sin(th);
    const rayPhase = rng();
    const cp = rng();
    let cr, cg, cb;
    if (cp < 0.40) { cr = 1.00; cg = 0.82; cb = 0.26; }
    else if (cp < 0.66) { cr = 1.00; cg = 0.98; cb = 0.94; }
    else if (cp < 0.82) { cr = 1.00; cg = 0.44; cb = 0.78; }
    else if (cp < 0.92) { cr = 0.32; cg = 0.84; cb = 1.00; }
    else { cr = 0.86; cg = 0.56; cb = 1.00; }
    for (let seg = 0; seg < 8; seg++) {
      const lag = seg / 8.0;
      positions.push(dx, dy, dz);
      colors.push(cr, cg, cb);
      metas.push(0.052 + (1.0 - lag) * 0.068, rayPhase, 7.0, 0.842 + lag * 0.152);
    }
  }

  for (let fw = 0; fw < 4; fw++) {
    const rays = 300, perRay = 10;
    for (let rIdx = 0; rIdx < rays; rIdx++) {
      const u = rng() * 2 - 1;
      const th = rng() * Math.PI * 2;
      const s = Math.sqrt(1 - u * u);
      const dx = s * Math.cos(th), dy = u, dz = s * Math.sin(th);
      const pal = (fw + rIdx) % 5;
      let cr, cg, cb;
      if (pal === 0) { cr = 1.00; cg = 0.82; cb = 0.26; }
      else if (pal === 1) { cr = 1.00; cg = 0.97; cb = 0.92; }
      else if (pal === 2) { cr = 1.00; cg = 0.46; cb = 0.78; }
      else if (pal === 3) { cr = 0.36; cg = 0.84; cb = 1.00; }
      else { cr = 0.86; cg = 0.56; cb = 1.00; }
      for (let k = 0; k < perRay; k++) {
        const lag = k / perRay;
        pushP(dx, dy, dz, cr, cg, cb, 0.056 + (1.0 - lag) * 0.068, 8.0, (fw + lag * 0.95) / 4.0);
      }
    }
  }

  const trunkH = 2.08;
  for (let i = 0; i < 15000; i++) {
    const v = (i < 4200) ? Math.pow(rng(), 1.80) * 0.38 : Math.pow(rng(), 0.90);
    const y = floorY + v * trunkH;
    const th = rng() * Math.PI * 2;
    const rootFlare = 0.78 * Math.pow(1.0 - v, 2.25) * (0.76 + 0.40 * Math.cos(th * 5.0 + v * 1.8));
    const barkFlute = 0.92 + 0.09 * Math.cos(th * 11.0 + v * 6.0);
    const coreTaper = 1.0 - v * 0.52;
    const outerR = (0.42 * coreTaper + rootFlare) * barkFlute;
    const radialFill = rng() < 0.86 ? (0.74 + 0.26 * rng()) : rng() * 0.74;
    const rad = outerR * radialFill;
    const x = Math.cos(th) * rad, z = Math.sin(th) * rad;

    const veinCheck = Math.abs(Math.sin((th + v * 2.5) * 1.5));
    let r, g, b;
    if (veinCheck < 0.19 && radialFill > 0.80) {
      r = 1.00; g = 0.94; b = 0.58;
    } else if (rng() < 0.68) {
      r = 0.90; g = 0.45 + rng() * 0.14; b = 0.08 + rng() * 0.06;
    } else {
      r = 1.00; g = 0.68 + rng() * 0.14; b = 0.16;
    }
    pushP(x, y, z, r, g, b, (veinCheck < 0.19 ? 0.028 : 0.023) + rng() * 0.032, 9.0, v);
  }

  const dropStreams = 2200;
  for (let sIdx = 0; sIdx < dropStreams; sIdx++) {
    const fromCrown = sIdx < 220;
    const u = fromCrown ? (0.94 + rng() * 0.06) : (0.04 + Math.pow(rng(), 0.76) * 0.92);
    const tierPhase = (u * tiers) % 1.0;
    const boughWave = 0.78 + 0.28 * Math.pow(1.0 - tierPhase, 0.74);
    const th = rng() * Math.PI * 2;
    const outerR = fromCrown ? (0.18 + rng() * 0.48) : (treeProfileR(u) * (0.94 + rng() * 0.16));
    const sx = Math.cos(th) * outerR;
    const sz = Math.sin(th) * outerR;
    const sy = fromCrown ? (topY - 0.04) : (baseY + u * treeH - 0.04);

    const isPearl = rng() < 0.42;
    const cr = 1.0, cg = isPearl ? 0.97 : (0.80 + rng() * 0.14), cb = isPearl ? 0.90 : (0.26 + rng() * 0.14);
    const streamPhase = rng();
    const baseSz = 0.026 + rng() * 0.036;
    for (let seg = 0; seg < 8; seg++) {
      positions.push(sx, sy, sz);
      colors.push(cr, cg, cb);
      metas.push(baseSz, streamPhase, 10.0, (seg + clamp(u, 0.01, 0.98) * 0.98) / 8.0);
    }
  }

  for (let i = 0; i < 12000; i++) {
    const u = Math.pow(rng(), 1.38) * 0.88 + 0.02;
    const rad = treeProfileR(u) * (0.06 + 0.56 * Math.sqrt(rng()));
    const th = rng() * Math.PI * 2;
    const px = Math.cos(th) * rad;
    const pz = Math.sin(th) * rad;
    const py = baseY + u * treeH + (rng() - 0.5) * 0.24;
    const cp = rng();
    let cr, cg, cb;
    if (cp < 0.48) { cr = 1.00; cg = 0.74; cb = 0.26; }       // Warm Champagne Gold Volumetric Glow
    else if (cp < 0.74) { cr = 1.00; cg = 0.46; cb = 0.80; }  // Soft Sakura Rose-Blush Core Mist
    else if (cp < 0.92) { cr = 0.22; cg = 0.68; cb = 1.00; }  // Ethereal Sapphire Blue Core Mist
    else { cr = 0.86; cg = 0.64; cb = 1.00; }                 // Soft Amethyst Mist
    pushP(px, py, pz, cr, cg, cb, 0.24 + rng() * 0.26, 11.0, clamp(u, 0.01, 0.96));
  }

  for (let strand = 0; strand < 2; strand++) {
    const isBlue = (strand === 1);
    const nPts = 12000;
    for (let i = 0; i < nPts; i++) {
      const u = i / nPts;
      const y = (floorY + 0.85) + u * (topY - floorY - 0.95);
      const turns = 4.2;
      const th = u * turns * Math.PI * 2 + strand * Math.PI;
      const coreR = (0.34 * Math.pow(1.0 - u * 0.72, 0.85) + 0.04) * (0.72 + 0.56 * rng());
      const scatter = Math.pow(rng(), 1.8) * 0.14 * (rng() < 0.5 ? -1 : 1);
      const rad = Math.max(0.02, coreR + scatter);
      const px = Math.cos(th) * rad;
      const pz = Math.sin(th) * rad;
      const py = y + (rng() - 0.5) * 0.08;
      let cr, cg, cb;
      if (isBlue) {
        const bPick = rng();
        if (bPick < 0.55) { cr = 0.18; cg = 0.78; cb = 1.00; }
        else if (bPick < 0.85) { cr = 0.08; cg = 0.52; cb = 1.00; }
        else { cr = 0.76; cg = 0.94; cb = 1.00; }
      } else {
        const gPick = rng();
        if (gPick < 0.62) { cr = 1.00; cg = 0.80; cb = 0.26; }
        else if (gPick < 0.84) { cr = 1.00; cg = 0.48; cb = 0.82; }
        else { cr = 1.00; cg = 0.97; cb = 0.90; }
      }
      pushP(px, py, pz, cr, cg, cb, 0.020 + rng() * 0.034, 12.0, clamp(u, 0.01, 0.99));
    }
  }


  // Ruby and amber glass baubles
  for(let k=0;k<8;k++){
    let num=18-2*k;
    for(let i=0;i<num;i++){
      const u=k/8.45+.027+rng()*.024,rad=treeProfileR(u)*1.038;
      const a=(i+rng()*.28)*2*Math.PI/num+k*2.39;
      pushP(rad*Math.cos(a),baseY+u*treeH-.16,rad*Math.sin(a),1,.1,.025,
       (.27+rng()*.24)*(1-u*.38),2.18,u);
    }
  }
  const count = positions.length / 3;
  const pVAO = gl.createVertexArray();
  gl.bindVertexArray(pVAO);
  function bindAttr(loc, data, size) {
    const b = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, b);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(data), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, size, gl.FLOAT, false, 0, 0);
  }
  bindAttr(0, positions, 3);
  bindAttr(1, colors, 3);
  bindAttr(2, metas, 4);

  function perspective(fov, aspect, near, far) {
    const f = 1.0 / Math.tan(fov / 2), nf = 1 / (near - far);
    return new Float32Array([
      f / aspect, 0, 0, 0,
      0, f, 0, 0,
      0, 0, (far + near) * nf, -1,
      0, 0, 2 * far * near * nf, 0
    ]);
  }
  function lookAt(eye, center, up) {
    let zx = eye[0]-center[0], zy = eye[1]-center[1], zz = eye[2]-center[2];
    let l = Math.hypot(zx, zy, zz); zx/=l; zy/=l; zz/=l;
    let xx = up[1]*zz - up[2]*zy, xy = up[2]*zx - up[0]*zz, xz = up[0]*zy - up[1]*zx;
    l = Math.hypot(xx, xy, xz); xx/=l; xy/=l; xz/=l;
    let yx = zy*xz - zz*xy, yy = zz*xx - zx*xz, yz = zx*xy - zy*xx;
    return new Float32Array([
      xx, yx, zx, 0,
      xy, yy, zy, 0,
      xz, yz, zz, 0,
      -(xx*eye[0]+xy*eye[1]+xz*eye[2]),
      -(yx*eye[0]+yy*eye[1]+yz*eye[2]),
      -(zx*eye[0]+zy*eye[1]+zz*eye[2]),
      1
    ]);
  }
  function mulMat(a, b) {
    const o = new Float32Array(16);
    for (let c = 0; c < 4; c++)
      for (let r = 0; r < 4; r++)
        o[c*4+r] = a[r]*b[c*4] + a[4+r]*b[c*4+1] + a[8+r]*b[c*4+2] + a[12+r]*b[c*4+3];
    return o;
  }


  function getCamera(t){
    const S=(a,b)=>smootherstep(a,b,t),H=(a,b)=>smoothstep(a,b,t);
    const u=clamp((t-2.5)/5.5,0,1),grow=1-Math.pow(1-u,1.52);
    const rise=H(2.30,3.18),start=S(0,1.06),Dive=S(.99,2.55);
    const x=Math.max(0,t-8);
    const brake=1-Math.exp(-x*3.32);
    const circle=1-Math.exp(-x*.11);
    const roll=H(6.2,7.93);
    let angle=-4.37+.39*start+.55*Dive+3.61*(grow-.044*(1-H(2.5,3.24))*Math.sin(u*14.5))+2.92*circle;
    let radius=11.35-4.15*start-2.46*Dive+.23*Math.sin(Math.PI*u)-1.44*grow-1.03*roll+9.74*brake+.55*S(8.32,10.4)-1.03*S(11.5,15);
    const wave=baseY+treeH*grow;
    let camY=2.22-2.48*start-1.91*Dive+(wave+1.52)*rise*.88+.98*roll;
    let lookY=lerp(.13,-2.43,start)+1.11*Dive;
    lookY=lerp(lookY,wave-.06,rise)+.27*roll;
    let bank=-.06*(1-start)-.085*Math.sin(Math.PI*u)+.036*Math.sin(x*2.6)*Math.exp(-.84*x);
    let fov=44+4*start+12*Dive-15*grow-4*roll;
    if(t>=8){
      const lift=1-Math.exp(-2.92*x);
      lookY=lerp(lookY,.21,lift);
      camY=lerp(camY,1.48,S(8,9.72))+1.13*Math.sin(x*.93)*Math.exp(-.13*x)-.94*S(10.,13.95);
      fov+=6*brake+3.3*Math.sin(x*5.)*Math.exp(-2.8*x)-2.6*S(9.,12.);
    }
    const impulse=(d)=>d<0?0:.083*Math.sin(54*d)*Math.exp(-10*d);
    camY+=impulse(t-1)+impulse(t-8);
    const eye=[Math.sin(angle)*radius,camY,Math.cos(angle)*radius];
    return {eye,angle,center:[0,lookY,0],up:[Math.sin(bank),Math.cos(bank),0],fov,lookX:0};
  }

  function runBlur(srcTex, dstA, dstB, w, h, passes, thresh, scaleX, scaleY) {
    gl.useProgram(blurProg);
    gl.bindVertexArray(quadVAO);
    gl.disable(gl.BLEND);
    gl.viewport(0, 0, w, h);
    let cur = srcTex;
    for (let i = 0; i < passes; i++) {
      gl.bindFramebuffer(gl.FRAMEBUFFER, dstA.fb);
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, cur);
      gl.uniform1i(gl.getUniformLocation(blurProg, 'uTex'), 0);
      gl.uniform1f(gl.getUniformLocation(blurProg, 'uThresh'), i === 0 ? thresh : 0.0);
      gl.uniform2f(gl.getUniformLocation(blurProg, 'uDir'), scaleX / w, 0);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);

      gl.bindFramebuffer(gl.FRAMEBUFFER, dstB.fb);
      gl.bindTexture(gl.TEXTURE_2D, dstA.tex);
      gl.uniform1f(gl.getUniformLocation(blurProg, 'uThresh'), 0.0);
      gl.uniform2f(gl.getUniformLocation(blurProg, 'uDir'), 0, scaleY / h);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      cur = dstB.tex;
    }
  }

  function runAnamorphicFlare(srcTex) {
    gl.useProgram(blurProg);
    gl.bindVertexArray(quadVAO);
    gl.disable(gl.BLEND);
    gl.viewport(0, 0, flareA.w, flareA.h);
    let cur = srcTex;
    const steps = [1.1, 1.9, 3.1, 4.8, 7.2];
    for (let i = 0; i < steps.length; i++) {
      const dst = (i % 2 === 0) ? flareA : flareB;
      gl.bindFramebuffer(gl.FRAMEBUFFER, dst.fb);
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, cur);
      gl.uniform1i(gl.getUniformLocation(blurProg, 'uTex'), 0);
      gl.uniform1f(gl.getUniformLocation(blurProg, 'uThresh'), i === 0 ? 2.35 : 0.0);
      gl.uniform2f(gl.getUniformLocation(blurProg, 'uDir'), steps[i] / flareA.w, 0.0);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      cur = dst.tex;
    }
    return cur;
  }

  return function(t,preview) {
    const cam = getCamera(t);
    const vp = mulMat(perspective(cam.fov * Math.PI / 180, W / H, 0.1, 140), lookAt(cam.eye, cam.center, cam.up));


    const beatPulse=Math.exp(-((t*2)%1)*5.5)*(t<1?.28:t<6.51?.65:t<8?.065:t<14.1?1:.29);
    const energy = smoothstep(0.95, 2.5, t) * 0.45 + smoothstep(2.5, 8.0, t) * 0.55;
    let flash = 0.0;
    if (t >= 1.0 && t < 1.9) flash += Math.exp(-(t - 1.0) * 6.5) * 0.58;
    if (t >= 8.0 && t < 9.2) flash += Math.exp(-(t - 8.0) * 5.2) * 0.68;

    gl.bindFramebuffer(gl.FRAMEBUFFER, sceneFBO.fb);
    gl.viewport(0, 0, SW, SH);
    gl.disable(gl.DEPTH_TEST);
    gl.disable(gl.BLEND);

    gl.useProgram(bgProg);
    gl.bindVertexArray(quadVAO);
    gl.uniform1f(gl.getUniformLocation(bgProg, 'uTime'), t);
    gl.uniform2f(gl.getUniformLocation(bgProg, 'uCenterUV'), 0.5 - cam.lookX * 0.080, 0.46);
    gl.uniform1f(gl.getUniformLocation(bgProg, 'uEnergy'), energy);
    gl.uniform1f(gl.getUniformLocation(bgProg, 'uFlash'), flash);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);

    gl.enable(gl.BLEND);
    gl.blendFunc(gl.CONSTANT_ALPHA,gl.ONE);
    const samples = preview ? 1 : (t<1.5|| (t>=2.5&&t<5.8)|| (t>=8.0&&t<8.65)) ? 4 : 2;
    gl.blendColor(0,0,0,1/samples);
    const now=t;
    for(let j=0;j<samples;j++){
      const t=Math.max(0,now+((j+.5)/samples-.5)*.0075);
      const cam=getCamera(t),vp=mulMat(perspective(cam.fov*Math.PI/180,W/H,.1,140),lookAt(cam.eye,cam.center,cam.up));


    if (t >= 1.00) {
      gl.useProgram(partProg);
      gl.bindVertexArray(pVAO);
      gl.uniformMatrix4fv(gl.getUniformLocation(partProg, 'uVP'), false, vp);gl.uniform1f(gl.getUniformLocation(partProg,'uAngle'),cam.angle);
      gl.uniform1f(gl.getUniformLocation(partProg, 'uTime'), t);
      gl.uniform1f(gl.getUniformLocation(partProg, 'uHeight'), SH);
      gl.uniform1f(gl.getUniformLocation(partProg, 'uBeatPulse'), beatPulse);
      gl.uniform1f(gl.getUniformLocation(partProg, 'uReflect'), -1.0);
      gl.drawArrays(gl.POINTS, 0, count);
    }

    gl.useProgram(partProg);
    gl.bindVertexArray(pVAO);
    gl.uniformMatrix4fv(gl.getUniformLocation(partProg, 'uVP'), false, vp);gl.uniform1f(gl.getUniformLocation(partProg,'uAngle'),cam.angle);
    gl.uniform1f(gl.getUniformLocation(partProg, 'uTime'), t);
    gl.uniform1f(gl.getUniformLocation(partProg, 'uHeight'), SH);
    gl.uniform1f(gl.getUniformLocation(partProg, 'uBeatPulse'), beatPulse);
    gl.uniform1f(gl.getUniformLocation(partProg, 'uReflect'), 1.0);
    gl.drawArrays(gl.POINTS, 0, count);

    }
    runBlur(sceneFBO.tex, bloomA, bloomB, bloomA.w, bloomA.h, 2, 0.72, 1.7, 1.7);
    runBlur(bloomB.tex, bloomC, bloomD, bloomC.w, bloomC.h, 3, 0.0, 1.9, 1.9);
    const flareTex = runAnamorphicFlare(sceneFBO.tex);

    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, W, H);
    gl.disable(gl.BLEND);
    gl.useProgram(compProg);
    gl.bindVertexArray(quadVAO);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, sceneFBO.tex);
    gl.uniform1i(gl.getUniformLocation(compProg, 'uScene'), 0);
    gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, bloomB.tex);
    gl.uniform1i(gl.getUniformLocation(compProg, 'uBloom1'), 1);
    gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, bloomD.tex);
    gl.uniform1i(gl.getUniformLocation(compProg, 'uBloom2'), 2);
    gl.activeTexture(gl.TEXTURE3); gl.bindTexture(gl.TEXTURE_2D, flareTex);
    gl.uniform1i(gl.getUniformLocation(compProg, 'uFlare'), 3);
    gl.uniform2f(gl.getUniformLocation(compProg, 'uInvScene'), 1.0 / SW, 1.0 / SH);
    gl.uniform1f(gl.getUniformLocation(compProg, 'uTime'), t);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);


    
  };


}
