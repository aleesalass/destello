const INTRO='destello-intro'
let introBusy=false
function introStored(){try{return localStorage.getItem(INTRO)}catch{return 'no'}}
function introEnabled(){return introStored()!=='no'}
function introStore(value){try{localStorage.setItem(INTRO,value)}catch{}}
const IGNITE=2.15,TITLE=3.05,LAND=5.1
const STAR=[[19.9,-60.7,-6.8,-69.6,-27.5,-96.3,-50.4,-152.9],[19.9,-60.7,53.3,-49.6,115,-93.4,156.3,-115.5],[70.3,-2.3,69.5,-29.9,117.6,-74.1,156.3,-115.5],[70.3,-2.3,71,20,116.1,46.3,144.4,78.8],[42.4,56.1,64.6,39.3,122,68.9,144.4,78.8],[42.4,56.1,25.8,68.6,32.8,100.2,28.7,142.6],[-18.9,65,4.3,72.2,10.5,106.9,28.7,142.6],[-18.9,65,-39.7,58.5,-92.5,93.2,-129.2,112],[-67,16.2,-61.3,40.8,-105.7,73.2,-129.2,112],[-67,16.2,-71,-0.9,-102.2,-14.2,-164.1,-30.8],[-51.6,-46.3,-68.7,-27.8,-93.8,-40.7,-164.1,-30.8],[-51.6,-46.3,-37.6,-61.4,-52.3,-98.5,-50.4,-152.9]]

function logoPath(x,px,py,k){
 const at=(c,i)=>[px+c[i]*k,py+c[i+1]*k],far=(c,q)=>Math.hypot(c[0]-q[0],c[1]-q[1])>.5;let q=STAR[0].slice(0,2)
 if(!STAR[1].slice(6).every((v,i)=>Math.abs(v-STAR[0][6+i])<.5))q=STAR[0].slice(6)
 x.moveTo(px+q[0]*k,py+q[1]*k)
 for(const c of STAR){const o=far(c,q)?[4,2,0]:[2,4,6];x.bezierCurveTo(...at(c,o[0]),...at(c,o[1]),...at(c,o[2]));q=c.slice(o[2],o[2]+2)}
 x.closePath()
}
function starMesh(){
 const out=[],N=26,M=5,TAU=Math.PI*2,wrap=a=>((a%TAU)+TAU*1.5)%TAU-Math.PI,smooth=(a,b,v)=>{v=Math.min(1,Math.max(0,(v-a)/(b-a)));return v*v*(3-2*v)}
 const sides=STAR.map(c=>{const t=Math.atan2(c[7],c[6]),w=wrap(Math.atan2(c[1],c[0])-t),g=Math.sign(w);return {c,t,w,n:[-Math.sin(t)*g,Math.cos(t)*g]}})
 for(const s of sides){
  const end=wrap(s.t+s.w),o=sides.filter(b=>Math.sign(b.w)!==Math.sign(s.w)).reduce((m,b)=>Math.abs(wrap(b.t+b.w-end))<Math.abs(wrap(m.t+m.w-end))?b:m)
  const vert=(i,j,face)=>{
   const t=i/N,v=j/M,k=1-t,e=[0,1].map(q=>k**3*s.c[q]+3*k*k*t*s.c[2+q]+3*k*t*t*s.c[4+q]+t**3*s.c[6+q])
   const x=s.c[6]*t*(1-v)+e[0]*v,y=s.c[7]*t*(1-v)+e[1]*v,r=Math.hypot(x,y),u=r<1?0:Math.max(0,wrap(Math.atan2(y,x)-s.t)/s.w),b=smooth(.35,1,u)*.5,open=smooth(6,60,r)*.95
   const n=[(s.n[0]*(1-b)+o.n[0]*b)*open,(s.n[1]*(1-b)+o.n[1]*b)*open],l=Math.hypot(n[0],n[1],1)
   return [x/200,-y/200,face*.27*(1-t)**.8*(1-v**1.6),n[0]/l,-n[1]/l,face/l]
  }
  for(const face of [1,-1])for(let i=0;i<N;i++)for(let j=0;j<M;j++){const a=vert(i,j,face),b=vert(i+1,j,face),c=vert(i,j+1,face),d=vert(i+1,j+1,face);out.push(...a,...b,...c,...c,...b,...d)}
 }
 return new Float32Array(out)
}
const GLSL={
 quad:'#version 300 es\nout vec2 uv;void main(){uv=vec2(gl_VertexID&1,gl_VertexID>>1)*2.;gl_Position=vec4(uv*2.-1.,0,1);}',
 star:'#version 300 es\nlayout(location=0) in vec3 p;layout(location=1) in vec3 n;uniform mat3 R;uniform vec4 C;uniform float A;out vec3 N,Q;void main(){vec3 q=R*p;N=R*n;Q=q;float w=1./(1.-q.z*.42);gl_Position=vec4((C.x+q.x*C.z*w)*2./A,(C.y+q.y*C.z*w)*2.,-q.z*.4,1);}',
 starF:'#version 300 es\nprecision highp float;in vec3 N,Q;uniform vec3 G;uniform float L,W,H;out vec4 o;float box(float v,float c,float s){return smoothstep(s,s*.35,abs(v-c));}void main(){vec3 n=normalize(N),v=normalize(vec3(-Q.xy*.42,1.));if(dot(n,v)<0.)n=-n;vec3 r=reflect(-v,n);float f=pow(1.-max(dot(n,v),0.),3.);float key=max(dot(n,normalize(vec3(-.55,.7,.46))),0.);vec3 ice=mix(vec3(1),G,.7);vec3 c=mix(ice*.86,vec3(1.16),smoothstep(.1,.7,key));float env=box(r.y,.72,.4)*.55+box(r.x,-.8,.3)*.4+box(r.x*.8+r.y*.5,W,.26)*1.5;c=c*(.12+.88*L)+G*f*.7+vec3(env)*(.12+.8*f);c+=(vec3(1)+G)*H*(.6+1.6*exp(-dot(Q.xy,Q.xy)*9.));o=vec4(c,1);}',
 dust:'#version 300 es\nlayout(location=0) in vec4 s;layout(location=1) in vec3 k;uniform vec4 C;uniform float A,T,I,X;uniform vec3 G;out vec4 c;out float soft,edge;float e,z,dep;vec2 at(float t){float day=k.x,ta=mix(I-.8,I-(day>.5?.34:.12),s.w),tb=ta-mix(1.,1.7,s.x);e=clamp((t-tb)/(ta-tb),0.,1.);e*=e*e;float a=s.x*6.2832,rad=mix(day>.5?.42:.35,day>.5?1.15:2.4,sqrt(s.y))*(day>.5?min(1.,A*1.3):1.);vec3 p=vec3(cos(a)*rad,sin(a)*rad,mix(-1.4,4.5,s.z)-t*.34);float w=e*2.7+t*.05;p.xy=mat2(cos(w),sin(w),-sin(w),cos(w))*p.xy*(1.-e);p.z*=1.-e;dep=p.z;z=1./max(.25,1.+p.z*.38);return p.xy*z;}void main(){float day=k.x,d=T-I,tail=1.;vec2 p=at(T-k.y*.34);float al=smoothstep(0.,.9,T)*(1.-e*.35)*(e<1.||day>.5?1.:0.);edge=0.;soft=0.;if(day>.5){vec2 q=at(T-k.y*.34-.012),v=(p-q)+vec2(1e-6,0);at(T-k.y*.34);vec2 n=normalize(vec2(-v.y,v.x));float wd=.0042*z*(1.-k.y*.8);p+=n*wd*k.z;edge=k.z;tail=pow(1.-k.y,1.7)*smoothstep(0.,.02,length(v)*4.)*2.4;if(d>-.02)al=0.;gl_PointSize=1.;}else{if(d>0.){float b=s.y*40.,sp=mix(.25,2.3,s.w*s.w);vec3 r=vec3(cos(b)*sp,sin(b)*sp*.8,(s.z-.62)*2.6)*(1.-exp(-d*1.7))+vec3(0.,.02*d,-.05*d);al=exp(-d*.62)*(.65+.35*sin(T*5.+s.x*60.))*1.2;dep=r.z;z=1./max(.25,1.+r.z*.38);p=r.xy*z;}float size=mix(.0016,.0042,s.x*s.x)*z;soft=smoothstep(1.5,2.6,z);size*=1.+soft*5.;gl_PointSize=max(1.5,size*X*2.2);tail=.75;}gl_Position=vec4((C.x+p.x)*2./A,(C.y+p.y)*2.,0,1);c=vec4(mix(G,vec3(1),day>.5?.6*(1.-k.y):s.w*.7),al*tail*(1.-soft*.86)*(1.+e*1.2));if(dep<-1.9)c.a=0.;}',
 trailF:'#version 300 es\nprecision highp float;in vec4 c;in float soft,edge;out vec4 o;void main(){o=vec4(c.rgb*c.a*exp(-edge*edge*3.5),0);}',
 dustF:'#version 300 es\nprecision highp float;in vec4 c;in float soft,edge;out vec4 o;void main(){float r=length(gl_PointCoord-.5)*2.;float f=mix(exp(-r*r*5.),smoothstep(1.,.8,r)*.5,soft);o=vec4(c.rgb*c.a*f*step(r,1.),0);}',
 fog:'#version 300 es\nprecision highp float;in vec2 uv;uniform vec4 C;uniform float A,T,P,D;uniform vec3 G;out vec4 o;float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*n(p);p=mat2(1.6,1.2,-1.2,1.6)*p;a*=.5;}return s;}void main(){vec2 q=(uv-.5)*vec2(A,1)-C.xy;float r=length(q);vec2 d=q/max(r,.001);vec2 m=q*2.6-d*D*.5;float a=fbm(m+vec2(T*.05,3.)),b=fbm(m*1.7+a*2.+vec2(0.,-T*.07));float f=smoothstep(.32,.95,a*.55+b*.62);float ang=fbm(d*3.2+vec2(T*.1,7.));float ray=pow(ang,2.6)*3.2*exp(-r*2.1);o=vec4(mix(G,vec3(1),exp(-r*5.)*.6)*P*(f/(1.+r*r*16.)*1.15+ray*.5),0);}',
 blur:'#version 300 es\nprecision highp float;in vec2 uv;uniform sampler2D S;uniform vec2 D;out vec4 o;void main(){vec3 c=texture(S,uv).rgb*.227;c+=(texture(S,uv+D*1.385).rgb+texture(S,uv-D*1.385).rgb)*.316;c+=(texture(S,uv+D*3.231).rgb+texture(S,uv-D*3.231).rgb)*.0703;o=vec4(c,1);}',
 bright:'#version 300 es\nprecision highp float;in vec2 uv;uniform sampler2D S;uniform float K;out vec4 o;void main(){vec4 t=texture(S,uv);o=vec4(max(t.rgb-K*t.a,0.),1);}',
 lens:'#version 300 es\nprecision highp float;in vec2 uv;uniform sampler2D S,B,E,F;uniform vec4 C;uniform float A,T,P,Y,Z,U,V,K;uniform vec3 G;out vec4 o;float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}void main(){vec2 q=(uv-.5)*vec2(A,1)-C.xy;float r=length(q),g=(r-Y)/(.009+Y*.03),ring=exp(-g*g)*Z;vec2 d=q/max(r,.001)/vec2(A,1),w=uv-d*ring*.045,ca=(uv-.5)*(.0025+ring*.02)*V;vec4 s=texture(S,w);vec3 c=vec3(texture(S,w+ca).r,s.g,texture(S,w-ca).b);c+=texture(B,uv).rgb*.75+texture(E,uv).rgb*.95+texture(F,w).rgb;c+=mix(G,vec3(1),.35)*ring*.34;c+=mix(G,vec3(1),exp(-r*30.))*P*(.0042/(r*r+.0016));float sx=abs(q.x),sy=abs(q.y);c+=G*U*(exp(-sy*70.)*exp(-sx*1.5)*.55+exp(-sy*420.)*exp(-sx*.7)*1.2);float a=max(s.a,clamp(K+(1.-K)*.55*V*smoothstep(.35,1.05,length((uv-.5)*vec2(A*.62,1.))*1.35),0.,1.));c+=(h(uv+fract(T))-.5)*.035*V;c=max(c,0.);c=mix(c,.72+.28*(1.-exp(-(c-.72)/.28)),step(.72,c));o=vec4(c,a)*1.;}'
}
function introStage(canvas,glow){
 const gl=canvas.getContext('webgl2',{alpha:true,premultipliedAlpha:true,antialias:false,depth:false,failIfMajorPerformanceCaveat:true,powerPreference:'high-performance'})
 if(!gl)return null
 const program=(v,f)=>{const p=gl.createProgram();for(const [type,src] of [[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){const x=gl.createShader(type);gl.shaderSource(x,src);gl.compileShader(x);gl.attachShader(p,x)}gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p)||'GLSL');const at={};return {p,u:n=>at[n]??=gl.getUniformLocation(p,n)}}
 const P={star:program(GLSL.star,GLSL.starF),dust:program(GLSL.dust,GLSL.dustF),trail:program(GLSL.dust,GLSL.trailF),fog:program(GLSL.quad,GLSL.fog),blur:program(GLSL.quad,GLSL.blur),bright:program(GLSL.quad,GLSL.bright),lens:program(GLSL.quad,GLSL.lens)}
 const float=!!gl.getExtension('EXT_color_buffer_float')||!!gl.getExtension('EXT_color_buffer_half_float'),fmt=float?gl.RGBA16F:gl.RGBA8
 const array=(data,layout)=>{const a=gl.createVertexArray();gl.bindVertexArray(a);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,data,gl.STATIC_DRAW);const stride=layout.reduce((n,k)=>n+k,0)*4;let off=0;layout.forEach((k,i)=>{gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,k,gl.FLOAT,false,stride,off);off+=k*4});return a}
 const mesh=starMesh(),star=array(mesh,[3,3]),empty=gl.createVertexArray()
 let seed=31;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647,dots=[],tails=[],small=innerWidth<733
 for(let i=0;i<31;i++){const s=[(i+rnd()*.6)/31,rnd(),.25+rnd()*.5,i/31];for(let k=0;k<28;k++)for(const [q,e] of [[k,-1],[k+1,-1],[k,1],[k,1],[k+1,-1],[k+1,1]])tails.push(...s,1,q/28,e)}
 for(let i=0;i<(small?900:2200);i++)dots.push(rnd(),rnd(),rnd(),rnd(),0,0,0)
 const dust=array(new Float32Array(dots),[4,3]),trail=array(new Float32Array(tails),[4,3])
 const target=(w,h,linear=true)=>{const t=gl.createTexture(),f=gl.createFramebuffer();gl.bindTexture(gl.TEXTURE_2D,t);gl.texStorage2D(gl.TEXTURE_2D,1,fmt,w,h);for(const [k,v] of [[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k,v);gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t,0);return {t,f,w,h}}
 let W,H,main,quarter,quarter2,tiny,tiny2,mist,multi
 const size=scale=>{
  for(const x of [main,quarter,quarter2,tiny,tiny2,mist])if(x){gl.deleteTexture(x.t);gl.deleteFramebuffer(x.f)}
  if(multi){gl.deleteFramebuffer(multi.f);multi.r.forEach(r=>gl.deleteRenderbuffer(r))}
  if(!W){const d=Math.min(devicePixelRatio||1,2,Math.sqrt(1.9e6/(innerWidth*innerHeight)));canvas.width=Math.max(2,Math.round(innerWidth*d));canvas.height=Math.max(2,Math.round(innerHeight*d))}
  W=Math.max(2,Math.round(canvas.width*scale));H=Math.max(2,Math.round(canvas.height*scale));const q=n=>[Math.max(2,W/n|0),Math.max(2,H/n|0)]
  main=target(W,H);quarter=target(...q(4));quarter2=target(...q(4));tiny=target(...q(14));tiny2=target(...q(14));mist=target(...q(5))
  const f=gl.createFramebuffer(),r=[gl.createRenderbuffer(),gl.createRenderbuffer()],n=Math.min(4,gl.getInternalformatParameter(gl.RENDERBUFFER,fmt,gl.SAMPLES)?.[0]||0)
  gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.bindRenderbuffer(gl.RENDERBUFFER,r[0]);gl.renderbufferStorageMultisample(gl.RENDERBUFFER,n,fmt,W,H);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.RENDERBUFFER,r[0])
  gl.bindRenderbuffer(gl.RENDERBUFFER,r[1]);gl.renderbufferStorageMultisample(gl.RENDERBUFFER,n,gl.DEPTH_COMPONENT16,W,H);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,r[1]);multi={f,r}
 }
 size(1)
 const quad=(p,to,textures,set)=>{gl.bindFramebuffer(gl.FRAMEBUFFER,to?.f||null);gl.viewport(0,0,to?.w||canvas.width,to?.h||canvas.height);gl.useProgram(p.p);Object.entries(textures).forEach(([n,t],i)=>{gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,t.t);gl.uniform1i(p.u(n),i)});set?.(p.u);gl.bindVertexArray(empty);gl.drawArrays(gl.TRIANGLES,0,3)}
 const smooth=(a,b,v)=>{v=Math.min(1,Math.max(0,(v-a)/(b-a)));return v*v*(3-2*v)},ease=v=>1-(1-Math.min(1,Math.max(0,v)))**4
 const render=(t,c,leave=0)=>{
  const A=W/H,d=t-IGNITE,lit=d>0,stay=1-leave,gather=smooth(.8,IGNITE-.14,t)*(1-smooth(IGNITE-.14,IGNITE-.02,t)*.93),flash=lit?Math.exp(-d*3.4):0,after=lit?Math.exp(-d*.75):0
  const shake=lit?Math.exp(-d*4)*.007:0,C=[c.x+Math.sin(t*71)*shake,c.y+Math.cos(t*83)*shake,c.r*(lit?.72+.28*ease(d/.9)+.035*d/3:0),0]
  gl.bindFramebuffer(gl.FRAMEBUFFER,multi.f);gl.viewport(0,0,W,H);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)
  if(lit&&!c.hidden){
   const k=1-ease(d/2.6),still=smooth(LAND-.7,LAND,t),y=-2.35*k+.16*Math.sin(d*.9)*(1-still)*smooth(1,2.4,d),x=.62*k,z=-.75*k,[cy,sy,cx,sx,cz,sz]=[Math.cos(y),Math.sin(y),Math.cos(x),Math.sin(x),Math.cos(z),Math.sin(z)]
   gl.disable(gl.BLEND);gl.enable(gl.DEPTH_TEST);gl.useProgram(P.star.p);const u=P.star.u
   gl.uniformMatrix3fv(u('R'),false,[cy*cz+sy*sx*sz,cx*sz,-sy*cz+cy*sx*sz,-cy*sz+sy*sx*cz,cx*cz,sy*sz+cy*sx*cz,sy*cx,-sx,cy*cx])
   gl.uniform4fv(u('C'),C);gl.uniform1f(u('A'),A);gl.uniform3fv(u('G'),glow);gl.uniform1f(u('L'),smooth(0,1.5,d));gl.uniform1f(u('W'),1.5-3*smooth(.7,2.5,d));gl.uniform1f(u('H'),flash*2.4+.08*after)
   gl.bindVertexArray(star);gl.drawArrays(gl.TRIANGLES,0,mesh.length/6);gl.disable(gl.DEPTH_TEST)
  }
  gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);for(const [p,shape,mode,count] of [[P.dust,dust,gl.POINTS,dots.length/7],[P.trail,trail,gl.TRIANGLES,tails.length/7]]){
   if(stay<.02||p===P.trail&&lit)continue
   const u=p.u;gl.useProgram(p.p);gl.uniform4fv(u('C'),C);gl.uniform1f(u('A'),A);gl.uniform1f(u('T'),t);gl.uniform1f(u('I'),IGNITE);gl.uniform1f(u('X'),H);gl.uniform3f(u('G'),glow[0]*stay,glow[1]*stay,glow[2]*stay)
   gl.bindVertexArray(shape);gl.drawArrays(mode,0,count)
  }
  gl.disable(gl.BLEND)
  gl.bindFramebuffer(gl.READ_FRAMEBUFFER,multi.f);gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,main.f);gl.blitFramebuffer(0,0,W,H,0,0,W,H,gl.COLOR_BUFFER_BIT,gl.NEAREST)
  const power=(gather*.55+flash*2.6+after*.62)*stay
  quad(P.fog,mist,{},u=>{gl.uniform4fv(u('C'),C);gl.uniform1f(u('A'),A);gl.uniform1f(u('T'),t);gl.uniform1f(u('P'),power);gl.uniform1f(u('D'),lit?1-Math.exp(-d*1.4):-gather*.5);gl.uniform3fv(u('G'),glow)})
  quad(P.bright,quarter,{S:main},u=>gl.uniform1f(u('K'),lit?.5+.32*smooth(0,1.6,d):0))
  const blur=(a,b,r)=>{quad(P.blur,b,{S:a},u=>gl.uniform2f(u('D'),r/a.w,0));quad(P.blur,a,{S:b},u=>gl.uniform2f(u('D'),0,r/a.h))}
  blur(quarter,quarter2,1);blur(quarter,quarter2,2);quad(P.bright,tiny,{S:quarter},u=>gl.uniform1f(u('K'),0));blur(tiny,tiny2,1);blur(tiny,tiny2,1.8)
  quad(P.lens,null,{S:main,B:quarter,E:tiny,F:mist},u=>{gl.uniform4fv(u('C'),C);gl.uniform1f(u('A'),A);gl.uniform1f(u('T'),t);gl.uniform1f(u('P'),(gather*.5+flash*4+after*.1)*stay);gl.uniform1f(u('Y'),lit?1.75*(1-Math.exp(-d*1.25)):0);gl.uniform1f(u('Z'),lit?Math.exp(-d*1.9)*smooth(0,.08,d):0);gl.uniform1f(u('U'),(gather**4*.35+flash*1.9+after*.34)*stay);gl.uniform1f(u('V'),stay);gl.uniform1f(u('K'),lit?0:.62*smooth(0,.3,t)+.38*(1-smooth(0,1.4,t)));gl.uniform3fv(u('G'),glow)})
 }
 return {render,size,close(){gl.getExtension('WEBGL_lose_context')?.loseContext()}}
}
async function introSound(level){
 try{
  audio??=new AudioContext();await Promise.race([audio.resume(),new Promise(r=>setTimeout(r,120))])
  if(audio.state!=='running')return null
  const c=audio,t=c.currentTime+.02,on=t+IGNITE,out=c.createGain(),wet=c.createConvolver(),send=c.createGain(),rate=c.sampleRate
  const noise=(sec,shape)=>{const b=c.createBuffer(2,rate*sec,rate);for(let k=0;k<2;k++){const d=b.getChannelData(k);for(let i=0;i<d.length;i++)d[i]=(Math.random()*2-1)*shape(i/d.length)}return b}
  wet.buffer=noise(3.4,x=>(1-x)**3.2);send.gain.value=.5;out.gain.value=level;const limit=c.createDynamicsCompressor();limit.threshold.value=-9;limit.ratio.value=12;limit.attack.value=.002;out.connect(limit).connect(c.destination);send.connect(wet).connect(out)
  const play=(node,from,to,curve,far=1)=>{const g=c.createGain();g.gain.value=0;g.gain.setValueAtTime(0,from);for(const [at,v,exp] of curve)exp?g.gain.exponentialRampToValueAtTime(Math.max(v,.0001),at):g.gain.linearRampToValueAtTime(v,at);node.connect(g);g.connect(out);if(far)g.connect(send);return g}
  const air=c.createBufferSource(),band=c.createBiquadFilter();air.buffer=noise(2.6,()=>1);band.type='bandpass';band.Q.value=1.1;band.frequency.setValueAtTime(180,t);band.frequency.exponentialRampToValueAtTime(2600,on-.12);air.connect(band);play(band,t,on,[[on-.16,.34],[on-.03,0]]);air.start(t);air.stop(on)
  const tone=(type,f0,f1,from,sec,curve,far)=>{const o=c.createOscillator();o.type=type;o.frequency.setValueAtTime(f0,from);if(f1!==f0)o.frequency.exponentialRampToValueAtTime(f1,from+sec);play(o,from,from+sec,curve,far);o.start(from);o.stop(from+sec+.05)}
  for(let i=0;i<31;i++){const at=on-.75+.63*i/31,f=[659.3,784,987.8,1174.7,1480][i%5]*(1+(i>15));tone('sine',f,f,at,.3,[[at+.008,.018+i*.0007],[at+.3,.0001,1]],1)}
  tone('sine',104,30,on,2.4,[[on+.012,.85],[on+2.4,.0001,1]],0);tone('triangle',52,41,on,1.6,[[on+.02,.32],[on+1.6,.0001,1]],1)
  const hit=c.createBufferSource(),low=c.createBiquadFilter();hit.buffer=noise(1.8,x=>(1-x)**4);low.type='lowpass';low.frequency.setValueAtTime(5200,on);low.frequency.exponentialRampToValueAtTime(240,on+1.5);hit.connect(low);play(low,on,on+1.8,[[on+.006,.5],[on+1.8,.0001,1]]);hit.start(on)
  for(const [f,v] of [[110,.13],[164.8,.1],[246.9,.075],[329.6,.055],[554.4,.03],[830.6,.016]])for(const de of [-1.6,1.7])tone(f<200?'triangle':'sine',f+de*f/440,f+de*f/440,on+.05,4.6,[[on+1.15,v],[on+4.6,.0001,1]],1)
  const land=t+LAND+.85;tone('sine',1318.5,1318.5,land,1.6,[[land+.01,.05],[land+1.6,.0001,1]],1)
  return {stop(sec=.5){out.gain.setTargetAtTime(0,c.currentTime,sec/3)}}
 }catch{return null}
}
function intro(force=false,sound=''){
 const today=new Date().toDateString()
 if(introBusy||dialog.open||!motionAllowed()||store.error||!force&&(!introEnabled()||introStored()===today))return false
 if(introEnabled())introStore(today)
 const root=document.documentElement,brand=document.querySelector('header strong'),img=brand.querySelector('img'),word=brand.querySelector('.nombre'),sky=document.querySelector('.cosmos')
 scrollTo(0,0)
 const layer=document.createElement('div');layer.className='intro';layer.setAttribute('aria-hidden','true')
 layer.innerHTML='<canvas></canvas><img src="'+img.src+'" alt=""><b>'+[...'DeSTELLO'].map((c,i)=>'<span'+(i<2?' class="fino"':'')+'>'+c+'</span>').join('')+'</b><p>Enero 2027</p><i></i><i></i>'
 introBusy=true;root.classList.add('con-intro');document.body.append(layer)
 const [canvas,star,name,date,top,bottom]=layer.children,out='cubic-bezier(.16,1,.3,1)',vw=innerWidth,vh=innerHeight,tall=vh>vw
 const radius=Math.min(vh*.235,vw*(tall?.4:.3)),cy=vh*(tall?.39:.375),fs=Math.min(vw*(tall?.155:.092),vh*.15)
 const unit=radius/200*1.0,place={left:vw/2-203.1*unit,top:cy-196.1*unit,width:400*unit,height:386*unit}
 Object.assign(star.style,Object.fromEntries(Object.entries(place).map(([k,v])=>[k,v+'px'])))
 name.style.fontSize=fs+'px';name.style.top=vh*(tall?.58:.64)+'px';date.style.top=vh*(tall?.58:.64)+fs*1.36+'px';date.style.fontSize=Math.max(13,fs*.17)+'px'
 star.decode?.().catch(()=>{})
 let stage=null
 try{stage=introStage(canvas,s.mode==='psycho'?[1,.56,.36]:[.5,.76,1])}catch{}
 const spot={x:0,y:.5-cy/vh,r:radius/vh},letters=[...name.children],drift=sky?.animate([{transform:'translate(-50%,0) scale(2)',opacity:0},{opacity:.3,offset:.3},{opacity:.34,offset:.42},{opacity:1,offset:.5},{transform:'translate(-50%,0) scale(1.25)',opacity:1}],{duration:LAND*1000,easing:'linear',fill:'both'})
 const bar=[top,bottom].map((el,i)=>el.animate([{transform:'translateY('+(i?100:-100)+'%)'},{transform:'none'}],{duration:900,easing:out,fill:'both'}))
 if(!stage)star.animate([{opacity:0,transform:'scale(.05) rotate(-80deg)',filter:'brightness(3) blur(12px)'},{opacity:1,offset:.3},{opacity:1,transform:'none',filter:'none'}],{duration:1500,delay:IGNITE*1000-300,easing:out,fill:'both'})
 else star.animate([{opacity:0},{opacity:1}],{duration:650,delay:LAND*1000-750,easing:'ease-in-out',fill:'both'})
 letters.forEach((el,i)=>{const far=(i-3.5)*.34;el.animate([{opacity:0,transform:'translateX('+far+'em) scale(1.12)',filter:'blur(14px)'},{opacity:1,filter:'blur(0)',offset:.42},{opacity:1,transform:'none',filter:'blur(0)'}],{duration:2050,delay:TITLE*1000+Math.abs(i-3.5)*55,easing:'cubic-bezier(.12,.75,.2,1)',fill:'both'})})
 date.animate([{opacity:0,letterSpacing:'.7em'},{opacity:.85,letterSpacing:'.34em'}],{duration:1500,delay:TITLE*1000+650,easing:out,fill:'both'})
 const start=performance.now(),level=sound||s.prefs.sound;let raf,landed=0,noise=null,last=0,slow=0,frames=0,scale=1
 if(['soft','full'].includes(level))introSound(level==='soft'?.3:.6).then(n=>{noise=n;if(landed)n?.stop(.3)})
 const frame=now=>{
  const t=(now-start)/1000,leave=landed?Math.min(1,(now-landed)/420):0
  if(last&&now-last>27)slow++;if(++frames%24===0){if(slow>12&&scale>.4)stage.size(scale=scale===1?.6:.4);slow=0}last=now
  spot.hidden=landed>0;stage.render(t,spot,leave)
  if(landed)canvas.style.opacity=1-leave
  if(leave<1)raf=requestAnimationFrame(frame);else{stage.close();canvas.remove()}
 }
 if(stage)raf=requestAnimationFrame(frame)
 const land=quick=>{
  if(landed)return
  landed=performance.now();clearTimeout(wait);if(quick)noise?.stop(.5)
  const ms=quick===true?460:1050,timing={duration:ms,easing:'cubic-bezier(.62,0,.12,1)',fill:'both'},a=img.getBoundingClientRect(),w=word.getBoundingClientRect(),n=name.getBoundingClientRect()
  for(const x of layer.getAnimations({subtree:true}))if(!bar.includes(x))x.finish()
  star.style.opacity=1
  star.animate([{transform:'none'},{transform:'translate('+(a.left+a.width/2-place.left-place.width/2)+'px,'+(a.top+a.height/2-place.top-place.height/2)+'px) scale('+a.width/place.width+')'}],timing)
  const shown=quick!==true||(landed-start)/1000>TITLE
  name.animate(w.width?[{transform:'none',opacity:shown?1:0},{opacity:1,offset:.5},{transform:'translate('+(w.left+w.width/2-n.left-n.width/2)+'px,'+(w.top+w.height/2-n.top-n.height/2)+'px) scale('+w.width/n.width+')',opacity:1}]:[{opacity:shown?1:0},{opacity:0}],{...timing,duration:w.width?ms:ms*.4})
  date.animate([{opacity:shown?.85:0},{opacity:0}],{duration:ms*.3,fill:'both'})
  bar.forEach((x,i)=>{x.effect.target.animate([{transform:getComputedStyle(x.effect.target).transform},{transform:'translateY('+(i?100:-100)+'%)'}],{duration:ms*.75,easing:'cubic-bezier(.6,0,.2,1)',fill:'both'})})
  if(sky){const now=getComputedStyle(sky),from={transform:now.transform,opacity:now.opacity};drift.cancel();sky.animate([from,{}],{duration:ms+300,easing:'cubic-bezier(.6,0,.15,1)'})
   sky.querySelector('.grieta').animate([{opacity:0,transform:'scale(.8)'},{opacity:1,transform:'none'}],{duration:1000,delay:ms*.45,easing:out,fill:'backwards'})}
  setTimeout(()=>{root.classList.replace('con-intro','intro-llega');arrive('route')},ms*.45)
  setTimeout(()=>{root.classList.remove('con-intro','intro-llega');introBusy=false;removeEventListener('keydown',skip,true);document.removeEventListener('visibilitychange',away);autoReveal()},ms+100)
  setTimeout(()=>{if(canvas.isConnected){cancelAnimationFrame(raf);stage?.close()}layer.remove()},ms+100)
 }
 const skip=()=>land(true),away=()=>{if(document.hidden)land(true)},wait=setTimeout(land,LAND*1000)
 layer.addEventListener('click',skip);addEventListener('keydown',skip,true);document.addEventListener('visibilitychange',away)
 return true
}
