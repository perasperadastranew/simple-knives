// The product photographs of the first screen and the wave that turns one into another.
self.Plates=function(canvas){
  const gl=canvas.getContext('webgl',{alpha:false,antialias:false,powerPreference:'high-performance'});if(!gl)return null
  const vs='attribute vec2 a;varying vec2 u;void main(){u=vec2(a.x*.5+.5,.5-a.y*.5);gl_Position=vec4(a,0.,1.);}'
  const fs=`precision highp float;varying vec2 u;uniform sampler2D A,B;uniform vec2 fit,e;uniform float p,asp;
vec2 c(vec2 q){return (clamp(q,0.,1.)-.5)*fit+.5;}
vec3 a_(vec2 q){return texture2D(A,c(q)).rgb;}vec3 b_(vec2 q){return texture2D(B,c(q)).rgb;}
void main(){
  vec2 d=(u-e)*vec2(asp,1.);float r=length(d);vec3 o;
  if(p<=0.){o=a_(u);}
  else{                       // a wave from the point of impact
    float R=p*(asp*.62+.75),k=r-R,w=exp(-k*k*60.)*(1.-p*.75);
    vec2 n=d/max(r,.001)/vec2(asp,1.);vec2 q=u-n*w*.045*smoothstep(.18,.6,R);       // calm near the knife, refracts only once it is wide
    o=mix(b_(q),a_(q),smoothstep(-.03,.03,k));
    o+=(.10*exp(-k*k*500.)+.03*w)*(1.-p)*smoothstep(.05,.35,R);
  }
  gl_FragColor=vec4(o,1.);
}`
  const sh=(t,s)=>{const x=gl.createShader(t);gl.shaderSource(x,s);gl.compileShader(x);if(!gl.getShaderParameter(x,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(x));return x}
  const pr=gl.createProgram();gl.attachShader(pr,sh(gl.VERTEX_SHADER,vs));gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,fs));gl.linkProgram(pr);gl.useProgram(pr)
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW)
  gl.enableVertexAttribArray(0);gl.bindAttribLocation(pr,0,'a');gl.vertexAttribPointer(gl.getAttribLocation(pr,'a'),2,gl.FLOAT,false,0,0);gl.enableVertexAttribArray(gl.getAttribLocation(pr,'a'))
  const U={};for(const n of ['A','B','fit','e','p','asp'])U[n]=gl.getUniformLocation(pr,n)
  gl.uniform1i(U.A,0);gl.uniform1i(U.B,1)
  const T={};let W=1,H=1,D=1,Q=1
  return{T,
    async load(key,blob){if(T[key])return;const i=await createImageBitmap(await blob);if(T[key])return;const t=gl.createTexture();gl.activeTexture(gl.TEXTURE2);gl.bindTexture(gl.TEXTURE_2D,t)
      gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,i)
      for(const [k,v] of [[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR]])gl.texParameteri(gl.TEXTURE_2D,k,v)
      T[key]={t,w:i.width,h:i.height};i.close?.()},
    quality(q){Q=q;this.resize(W,H,D)},
    resize(w,h,d){W=w;H=h;D=d;const k=Math.min(d,1.5,Math.sqrt(2.6e6/(w*h)))*Q;canvas.width=w*k;canvas.height=h*k;gl.viewport(0,0,canvas.width,canvas.height)},
    draw(a,b,o){const x=T[a],y=T[b]||x;if(!x)return
      gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,x.t);gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,y.t)
      const s=Math.max(W/x.w,H/x.h);gl.uniform2f(U.fit,W/(x.w*s),H/(x.h*s));gl.uniform2f(U.e,o.e.x/W,o.e.y/H)
      gl.uniform1f(U.p,o.p);gl.uniform1f(U.asp,W/H);gl.drawArrays(gl.TRIANGLES,0,3)}}
}
