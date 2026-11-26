
import * as THREE from 'three';
import './style.css';

const $ = (s) => document.querySelector(s);
const sceneRoot = $('#scene-root');
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x87939a);
scene.fog = new THREE.FogExp2(0x89979b, 0.0095);
const camera = new THREE.PerspectiveCamera(36, innerWidth / innerHeight, 0.1, 500);
camera.position.set(31, 22, 39);
const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.8));
renderer.setSize(innerWidth, innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.32;
renderer.shadowMap.autoUpdate = true;
renderer.info.autoReset = true;
sceneRoot.appendChild(renderer.domElement);

const hemi = new THREE.HemisphereLight(0xd6e4ee, 0x48534a, 2.05); scene.add(hemi);
const moon = new THREE.DirectionalLight(0xffe1b8, 4.8); moon.position.set(-32, 48, 34); moon.castShadow = true; moon.shadow.mapSize.set(2048,2048); moon.shadow.camera.left=-40;moon.shadow.camera.right=40;moon.shadow.camera.top=45;moon.shadow.camera.bottom=-45;scene.add(moon);
const warm = new THREE.PointLight(0xffc982, 165, 105); warm.position.set(8, 15, -10); scene.add(warm);
const cool = new THREE.PointLight(0xa8d7ef, 100, 120); cool.position.set(-25, 9, 5); scene.add(cool);
const daySun = new THREE.DirectionalLight(0xfff0d6, 0); daySun.position.set(-32, 42, 20); daySun.castShadow=true;daySun.shadow.mapSize.set(2048,2048);daySun.shadow.camera.left=-55;daySun.shadow.camera.right=55;daySun.shadow.camera.top=55;daySun.shadow.camera.bottom=-55;scene.add(daySun);
const apartmentPracticalLights=[]; const streetPracticalLights=[];
let lightingMode='day'; let weatherMode='clear'; let timeOfDay=12; let walkMode=false; let activeDestination='residences'; let airplane=null; const pedestrianObjects=[]; const petObjects=[];

const mat = (color, roughness=.7, metalness=0) => new THREE.MeshStandardMaterial({ color, roughness, metalness });
const concrete = mat(0xb6b2aa,.88), darkConcrete=mat(0x4a5154,.9), white=mat(0xe6e3dc,.85), bronze=mat(0x987653,.35,.65), glass=new THREE.MeshPhysicalMaterial({color:0x8da8b0,metalness:.42,roughness:.075,transparent:true,opacity:.58,transmission:.28,thickness:.45,clearcoat:1,clearcoatRoughness:.06}), darkGlass=new THREE.MeshPhysicalMaterial({color:0x182a32,metalness:.4,roughness:.2,transparent:true,opacity:.72}), wood=mat(0x805e43,.62), green=mat(0x314a43,.9), waterMat=new THREE.MeshPhysicalMaterial({color:0x247f91,roughness:.24,metalness:.08,transparent:false,clearcoat:.72,clearcoatRoughness:.14}), asphalt=mat(0x252c31,.95), roadLine=mat(0xb9aa8d,.8);
// Optional local Poly Haven CC0 PBR maps; procedural materials remain as fallbacks.
const textureLoader = new THREE.TextureLoader();
function loadPBR(id, material, repeat=2){
 const base=`/assets/polyhaven/${id}`;
 textureLoader.load(`${base}_diffuse_1k.jpg`, tex=>{tex.colorSpace=THREE.SRGBColorSpace;tex.wrapS=tex.wrapT=THREE.RepeatWrapping;tex.repeat.set(repeat,repeat);material.map=tex;material.needsUpdate=true;},undefined,()=>{});
 textureLoader.load(`${base}_rough_1k.jpg`, tex=>{tex.wrapS=tex.wrapT=THREE.RepeatWrapping;tex.repeat.set(repeat,repeat);material.roughnessMap=tex;material.needsUpdate=true;},undefined,()=>{});
 textureLoader.load(`${base}_nor_gl_1k.jpg`, tex=>{tex.wrapS=tex.wrapT=THREE.RepeatWrapping;tex.repeat.set(repeat,repeat);material.normalMap=tex;material.normalScale.set(.35,.35);material.needsUpdate=true;},undefined,()=>{});
}
loadPBR('concrete_wall_009',concrete,2);loadPBR('asphalt_02',asphalt,5);loadPBR('wood_floor_deck',wood,2);
const root = new THREE.Group(); scene.add(root);
const building = new THREE.Group(); root.add(building);
const floorGroups=[]; const apartmentMeshes=[]; const pinObjects=[]; const carObjects=[]; const floorFronts=[]; const floorSlabs=[]; const amenityObjects=[];
const worldColliders=[];
function addWorldCollider(cx,cz,w,d,padding=0.55){
 worldColliders.push({minX:cx-w/2-padding,maxX:cx+w/2+padding,minZ:cz-d/2-padding,maxZ:cz+d/2+padding});
}
function isBlockedWorldPosition(x,z){
 return worldColliders.some(c=>x>c.minX&&x<c.maxX&&z>c.minZ&&z<c.maxZ);
}
function isWalkPositionBlocked(x,z){
 if(isBlockedWorldPosition(x,z))return true;
 const inRiver=z < -17.8 && z > -50.2 && Math.abs(x)<50.5;
 return inRiver;
}
const FLOORS=8, FLOOR_H=3.35, WIDTH=18, DEPTH=12, BASE_Y=.55;
// Shared vertical offset keeps the apartment stack aligned with its podium.
const FLOOR_START_OFFSET = 0.70;
addWorldCollider(0,-1.5,WIDTH+1.4,DEPTH+.5,0.8);
const homes=[];
const roomNames=['TQS River Suite','TQS Corner Loft','TQS Garden Residence','TQS Skyline Home'];
const photoSets=[
 ['https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?w=1000&q=85','https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=1000&q=85','https://images.unsplash.com/photo-1600566753086-00f18fb6b3ea?w=1000&q=85'],
 ['https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?w=1000&q=85','https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?w=1000&q=85','https://images.unsplash.com/photo-1600607687644-c7171b42498f?w=1000&q=85'],
 ['https://images.unsplash.com/photo-1600210491892-03d54c0aaf87?w=1000&q=85','https://images.unsplash.com/photo-1600566752355-35792bedcfea?w=1000&q=85','https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=1000&q=85'],
 ['https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=1000&q=85','https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?w=1000&q=85','https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?w=1000&q=85']
];
function box(parent,w,h,d,material,x,y,z,cast=true,receive=true){const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),material);m.position.set(x,y,z);m.castShadow=cast;m.receiveShadow=receive;parent.add(m);return m;}
function cylinder(parent,r1,r2,h,material,x,y,z,segments=12){const m=new THREE.Mesh(new THREE.CylinderGeometry(r1,r2,h,segments),material);m.position.set(x,y,z);m.castShadow=true;parent.add(m);return m;}

// Ground plane, river edge and site landscape.
// Premium green landscaped township base
const landscapeBase = new THREE.MeshStandardMaterial({
  color: 0x526f49,
  roughness: 1,
  metalness: 0
});

box(root,180,.35,220,landscapeBase,0,-.1,-8,false,true);
// Deep river basin prevents the terrain slab from showing through the water.
box(root,104,.72,36,mat(0x102f3c,.24,.2),0,-.62,-34,false,true);
const riverGeometry=new THREE.PlaneGeometry(100,34,96,32);const river = new THREE.Mesh(riverGeometry,waterMat);river.rotation.x=-Math.PI/2;river.position.set(0,.265,-34);river.receiveShadow=true;root.add(river);
const riverEdge=box(root,100,.82,1.8,mat(0x9b9a88,.86),0,.02,-17.4,false,true);
box(root,100,.65,1.5,mat(0x9b9a88,.86),0,-.02,-50.6,false,true);
// River retaining edge and layered promenade
box(root,100,.28,5.4,mat(0x8b978e,.88),0,.05,-14.1,false,true);
box(root,100,.12,.45,bronze,0,.24,-16.55,false,false);
// road in front of the building
box(root,100,.16,12,asphalt,0,.12,17,false,true);
for(let x=-48;x<50;x+=7) box(root,.0+3.3,.025,.12,roadLine,x,.215,17,false,false);
// sidewalks
box(root,100,.28,3.2,mat(0x8b8c83),0,.12,9.2,false,true);box(root,100,.28,3.2,mat(0x8b8c83),0,.12,24.5,false,true);

// Building podium
box(building,WIDTH+2,1.2,DEPTH+1,mat(0x343b3c),0,BASE_Y,-1.5);
box(building,WIDTH+1.4,.16,DEPTH+.5,bronze,0,BASE_Y+.68,-1.5);
const podiumGlass=box(building,WIDTH-1,.82,DEPTH-.7,darkGlass,0,BASE_Y+.1,-1.5); podiumGlass.material=darkGlass;

for(let f=0;f<FLOORS;f++){
 const y=BASE_Y+FLOOR_START_OFFSET+f*FLOOR_H;
 const fg=new THREE.Group();fg.userData.floor=f+1;building.add(fg);floorGroups.push(fg);
 // slab and structural columns
 const floorSlab=box(fg,WIDTH,.22,DEPTH,concrete,0,y,-1.5); floorSlabs.push(floorSlab);
 box(fg,WIDTH+.2,.13,DEPTH+.2,bronze,0,y+.18,-1.5);
 for(const x of [-8.55,8.55]) for(const z of [-6.9,3.9]) box(fg,.28,FLOOR_H-.2,.28,darkConcrete,x,y+FLOOR_H/2,-1.5+z);
 // back and side core
 box(fg,WIDTH,.18,.22,white,0,y+FLOOR_H-.16,-7.45);
 box(fg,.22,FLOOR_H-.2,DEPTH,white,-9,y+FLOOR_H/2,-1.5);
 box(fg,.22,FLOOR_H-.2,DEPTH,white,9,y+FLOOR_H/2,-1.5);
 // Front facade is grouped separately so floor selection can reveal a true open cutaway.
 const frontFacade=new THREE.Group();fg.add(frontFacade);floorFronts.push(frontFacade);
 box(frontFacade,WIDTH-.55,FLOOR_H-.35,.12,glass,0,y+FLOOR_H/2,4.55,false,false);
 // Continuous sill/spandrel closes the visible dark seam at the slab-to-glass junction.
 box(frontFacade,WIDTH-.42,.24,.28,mat(0xc4beb1,.72),0,y+.16,4.55,false,true);
 box(frontFacade,WIDTH-.42,.09,.34,bronze,0,y+.31,4.57,false,false);
 for(let x=-8;x<=8;x+=2.65) box(frontFacade,.065,FLOOR_H-.28,.2,bronze,x,y+FLOOR_H/2,4.48,false,false);
 // Balcony slab, frameless rail and recessed soffit.
 box(frontFacade,WIDTH-.6,.16,1.15,concrete,0,y+.25,5.12);
 box(frontFacade,WIDTH-.6,.06,.07,bronze,0,y+.83,5.66,false,false);
 for(let x=-8.4;x<8.5;x+=.9) box(frontFacade,.035,.58,.035,glass,x,y+.52,5.66,false,false);
 box(frontFacade,WIDTH-.7,.08,.45,mat(0x5a5044,.55),0,y+FLOOR_H-.2,4.48,false,false);
 // Balcony planter troughs and repeating facade fins create depth at street scale.
 for(const x of [-7.1,-2.35,2.35,7.1]){
   box(frontFacade,1.25,.34,.42,mat(0x4a5148,.85),x,y+.39,5.55,false,true);
   const shrub=new THREE.Mesh(new THREE.IcosahedronGeometry(.32,1),green);shrub.position.set(x,y+.68,5.55);frontFacade.add(shrub);
 }
 for(const x of [-8.72,8.72])box(frontFacade,.12,FLOOR_H-.12,.3,bronze,x,y+FLOOR_H/2,4.35,false,false);
 // White section returns remain visible when the selected floor facade is opened.
 const cutWhite=mat(0xf0eee8,.78);
 box(fg,.16,FLOOR_H-.12,.16,cutWhite,-9.12,y+FLOOR_H/2,4.52,false,false);
 box(fg,.16,FLOOR_H-.12,.16,cutWhite,9.12,y+FLOOR_H/2,4.52,false,false);
 // warm interior bands
 for(let x=-7.4;x<=7.4;x+=2.65){const lamp=new THREE.PointLight(0xf6c18b,2.1,5);lamp.position.set(x,y+2.5,2.5);fg.add(lamp);apartmentPracticalLights.push(lamp);}
 // 4 homes each floor, each gets a visible floor plate and pin anchor
 for(let a=0;a<4;a++){
  const col=a%2,row=Math.floor(a/2);const cx=col===0?-4.45:4.45;const cz=row===0?1.55:-3.5;
  const unit=new THREE.Group();unit.position.set(cx,y+.2,cz);unit.userData={floor:f+1,home:a+1};fg.add(unit);
  // interior floor, partitions and warm furniture blocks
  box(unit,8.35,.07,4.7,wood,0,.06,0,false,true);
  box(unit,.12,2.55,4.7,white,-4.1,1.32,0,false,false);
  box(unit,8.2,2.55,.12,white,0,1.32,-2.3,false,false);
  box(unit,2.6,.48,1.1,mat(0xbbb1a1),-1.55,.48,-.45,true,true);
  box(unit,1.1,.42,.75,mat(0x4a4b48),1.9,.42,.7,true,true);
  box(unit,1.45,.72,.12,mat(0xddd4c4),1.9,.83,.95,true,true);
  cylinder(unit,.52,.52,.1,bronze,-2.6,.2,1.25,20);
  const bed=box(unit,2.1,.35,1.45,mat(0xd7d0c5),2.4,.35,-1.15,true,true);
  // warm wall feature
  box(unit,2.1,1.2,.08,wood,-1.8,1.15,-2.2,false,false);
  // Layered furnishings: rug, low table, sofa cushions, dining chairs and a floor lamp.
  box(unit,3.65,.035,2.25,mat(0x9b8b78,.98),-.65,.105,.15,false,true);
  box(unit,1.35,.16,.82,mat(0x6c5140,.42),-.45,.27,.2,true,true);
  box(unit,.92,.12,.72,mat(0xc8bba8,.82),-.45,.405,.2,false,true);
  for(const sx of [-1.25,-.35]) box(unit,.72,.2,.68,mat(0xb8aa98,.9),sx,.72,.42,true,true);
  for(const sx of [-.8,.15]) cylinder(unit,.045,.045,.55,bronze,sx,.38,-.55,10);
  cylinder(unit,.055,.055,1.35,bronze,3.45,.72,1.35,10);
  const shade=new THREE.Mesh(new THREE.ConeGeometry(.28,.32,16),mat(0xe3d2b2,.65));shade.position.set(3.45,1.48,1.35);unit.add(shade);
  const plantPot=cylinder(unit,.18,.22,.34,mat(0x9b8269,.8),3.55,.24,-1.75,12);
  const plantCrown=new THREE.Mesh(new THREE.IcosahedronGeometry(.34,1),green);plantCrown.position.set(3.55,.72,-1.75);unit.add(plantCrown);
  // Dedicated room details make the teleport destinations visually distinct.
  const tile=mat(0xb9b8ae,.48),cabinet=mat(0x6d6255,.42),ceramic=mat(0xe8e7df,.24),metal=mat(0x68777a,.28,.72);
  box(unit,2.35,.045,1.95,tile,-2.85,.105,-1.28,false,true);
  // Bathroom enclosure with an open doorway, vanity, basin, WC and shower glass.
  box(unit,.12,2.25,1.05,white,-1.62,1.18,-1.72,false,false);box(unit,.12,2.25,.78,white,-1.62,1.18,-.58,false,false);
  box(unit,1.25,2.25,.1,white,-3.35,1.18,-2.25,false,false);
  box(unit,.9,.78,.48,cabinet,-3.35,.48,-.72,true,true);box(unit,1.0,.08,.55,ceramic,-3.35,.91,-.72,false,true);
  cylinder(unit,.19,.19,.09,ceramic,-3.35,1.0,-.72,20);
  box(unit,.48,.38,.72,ceramic,-2.35,.28,-1.8,true,true);const wc= new THREE.Mesh(new THREE.SphereGeometry(.28,16,10),ceramic);wc.scale.set(1,.48,1.25);wc.position.set(-2.35,.45,-1.38);unit.add(wc);
  box(unit,.05,2.0,1.45,glass,-2.05,1.08,-1.5,false,false);
  // Bathroom finishes: shower tray, rain head, mixer and a softly reflective mirror.
  box(unit,1.12,.07,1.02,ceramic,-2.85,.16,-1.72,false,true);
  cylinder(unit,.055,.055,.06,metal,-2.85,2.02,-1.72,16);
  cylinder(unit,.035,.035,.48,metal,-2.85,1.78,-1.72,12);
  box(unit,.82,.72,.035,glass,-3.35,1.72,-1.48,false,false);
  box(unit,.82,.72,.035,metal,-3.35,1.72,-1.455,false,false);
  box(unit,.55,.08,.08,white,-3.35,1.35,-.45,false,false);
  // Kitchen finishes: tall refrigerator, backsplash, sink bowl and tap.
  box(unit,.62,1.95,.62,mat(0x858b88,.28,.22),1.28,1.02,-1.95,true,true);
  box(unit,2.3,.55,.045,mat(0x9c9a90,.55),-.1,1.3,-2.28,false,false);
  box(unit,.55,.055,.38,metal,-.58,1.0,-1.93,false,false);
  cylinder(unit,.025,.025,.28,metal,-.35,1.14,-1.82,12);
  box(unit,.12,.045,.42,mat(0xb7b4a9,.4),.78,.98,-1.93,false,false);
  // Kitchen cabinetry, stone worktop, sink and hob along the rear service wall.
  box(unit,2.35,.78,.62,cabinet,-.1,.48,-1.95,true,true);box(unit,2.45,.09,.72,mat(0xd1c9b9,.3),-.1,.91,-1.95,false,true);
  box(unit,2.15,.62,.32,cabinet,-.1,1.78,-2.12,false,false);box(unit,.55,.035,.42,metal,-.58,.97,-1.9,false,false);
  for(const hx of [.35,.62])cylinder(unit,.1,.1,.035,metal,hx,.97,-1.9,16);
  box(unit,.46,.035,.36,metal,-.62,.97,-1.62,false,false);
  const id=`L${String(f+1).padStart(2,'0')}-0${a+1}`;
  const home={id,floor:f+1,unit:a+1,name:roomNames[a],beds:a===1?3:2,baths:a===2?1:2,area:[1180,1325,1040,1260][a]+f*8,group:unit,anchor:new THREE.Vector3(cx,y+2.2,5.5),photos:photoSets[a]};homes.push(home);
  unit.traverse(o=>{if(o.isMesh){o.userData.homeId=id;apartmentMeshes.push(o);}});
 }
 // floor number signage on side
 const sign=box(fg,.9,.55,.12,bronze,-9.14,y+1.55,-1.5,false,false);
}
// Rooftop parapet and rooftop lounge
const roofY=BASE_Y+FLOOR_START_OFFSET+FLOORS*FLOOR_H;
box(building,WIDTH+.3,.45,DEPTH+.3,concrete,0,roofY,-1.5);
box(building,WIDTH+.3,.16,DEPTH+.3,bronze,0,roofY+.3,-1.5);
for(let x=-7;x<=7;x+=2.4){box(building,.7,.55,.7,green,x,roofY+.65,-2);cylinder(building,.32,.32,.12,wood,x,roofY+.55,1.5,12);}
// Vertical corner feature and entry canopy
box(building,.35,roofY-BASE_Y, .35,bronze,9.3,(roofY+BASE_Y)/2,-7.5);
box(building,8,.25,3,mat(0x252c30),0,BASE_Y+1.35,6.2);

// Landscape planters, trees and bollard lights

// Frontage landscaping: balanced trees on both sides, leaving the entrance clear.
const frontageTreePositions = [-34, -22, -12, 12, 22, 34];

for (const x of frontageTreePositions) {
  // Raised planter
  box(root, 2.8, .55, 1.6, mat(0x424d43), x, .35, 9.8);

  // Tree trunk
  cylinder(root, .18, .32, 2.5, mat(0x514439), x, .95, 9.8, 8);

  // Tree crown
  const crown = new THREE.Mesh(
    new THREE.IcosahedronGeometry(1.45, 1),
    mat(0x344a43, .95)
  );

  crown.position.set(x, 2.55, 9.8);
  crown.scale.set(1, 1.25, 1);
  crown.castShadow = true;
  root.add(crown);

  // Warm landscape lighting
  const glow = new THREE.PointLight(0xe4b47f, 5, 5);
  glow.position.set(x + 1, 1.3, 9.0);
  root.add(glow);
  streetPracticalLights.push(glow);
}

// Roadside marker sticks removed as requested.
// Dusk sky accents: a warm horizon glow, moon disc and restrained star field.
const moonDisc=new THREE.Mesh(new THREE.SphereGeometry(3.0,32,24),new THREE.MeshBasicMaterial({color:0xfff0c8,toneMapped:false}));
moonDisc.position.set(-34,43,-62);root.add(moonDisc);
const moonHalo=new THREE.Mesh(new THREE.SphereGeometry(5.6,24,16),new THREE.MeshBasicMaterial({color:0xffe5b4,transparent:true,opacity:.13,depthWrite:false,toneMapped:false}));
moonHalo.position.copy(moonDisc.position);root.add(moonHalo);
const moonGlow=new THREE.PointLight(0xffdca7,85,115);moonGlow.position.copy(moonDisc.position);root.add(moonGlow);
const starPositions=[];
for(let i=0;i<180;i++){starPositions.push(THREE.MathUtils.randFloatSpread(150),THREE.MathUtils.randFloat(18,62),THREE.MathUtils.randFloat(-85,-48));}
const starGeo=new THREE.BufferGeometry();starGeo.setAttribute('position',new THREE.Float32BufferAttribute(starPositions,3));
const stars=new THREE.Points(starGeo,new THREE.PointsMaterial({color:0xd9d9d0,size:.16,transparent:true,opacity:.62}));root.add(stars);
// A warm daytime sun disc, distant soft cloud clusters and a lightweight rain particle field.
const sunDisc=new THREE.Mesh(new THREE.SphereGeometry(2.8,24,16),new THREE.MeshBasicMaterial({color:0xffe5ae}));
sunDisc.position.set(-35,34,-61);root.add(sunDisc);
const cloudGroup=new THREE.Group();root.add(cloudGroup);
// Flat disc clouds removed; only the softer layered cloud-volume meshes remain.
// Layered procedural cloud volumes: soft density noise gives a volumetric impression without external assets.
const cloudVolumes=[];
const cloudVolumeMaterial=new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,uniforms:{uTime:{value:0},uOpacity:{value:.27},uTint:{value:new THREE.Color(0xc3d0d8)}},vertexShader:`varying vec3 vPos; varying vec2 vUv; void main(){vPos=position;vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}`,fragmentShader:`
precision highp float; varying vec3 vPos; varying vec2 vUv; uniform float uTime; uniform float uOpacity; uniform vec3 uTint;
float hash(vec3 p){p=fract(p*.3183099+vec3(.1,.2,.3));p*=17.0;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float noise3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.0-2.0*f);return mix(mix(mix(hash(i),hash(i+vec3(1,0,0)),f.x),mix(hash(i+vec3(0,1,0)),hash(i+vec3(1,1,0)),f.x),f.y),mix(mix(hash(i+vec3(0,0,1)),hash(i+vec3(1,0,1)),f.x),mix(hash(i+vec3(0,1,1)),hash(i+vec3(1,1,1)),f.x),f.y),f.z);}
void main(){float edge=1.0-smoothstep(.55,1.0,length(vPos.xz)*.64+abs(vPos.y)*.18);vec3 p=vPos*3.6+vec3(uTime*.035,0.0,uTime*.018);float n=noise3(p)*.55+noise3(p*2.1)*.28+noise3(p*4.0)*.17;float d=smoothstep(.34,.72,n)*edge;float a=d*uOpacity*(.48+.52*smoothstep(-.2,.7,vPos.y));if(a<.015)discard;gl_FragColor=vec4(uTint,a);}`});
for(let i=0;i<6;i++){const cloud=new THREE.Mesh(new THREE.SphereGeometry(1,32,20),cloudVolumeMaterial.clone());cloud.scale.set(12+((i*7)%5),3.2+(i%2)*.8,6.5+(i%3));cloud.position.set(-52+i*20,30+(i%3)*2,-62-(i%2)*5);cloud.renderOrder=2;cloudGroup.add(cloud);cloudVolumes.push(cloud);}
const rainCount=420;const rainPositions=new Float32Array(rainCount*2*3);const rainSpeeds=new Float32Array(rainCount);
for(let i=0;i<rainCount;i++){
 const x=THREE.MathUtils.randFloat(-55,55),y=THREE.MathUtils.randFloat(2,42),z=THREE.MathUtils.randFloat(-58,32);
 rainPositions.set([x,y,z,x-.12,y-.85,z],i*6);rainSpeeds[i]=THREE.MathUtils.randFloat(13,22);
}
const rainGeometry=new THREE.BufferGeometry();rainGeometry.setAttribute('position',new THREE.BufferAttribute(rainPositions,3));
const rainMaterial=new THREE.LineBasicMaterial({color:0xb9d5e4,transparent:true,opacity:.55});
const rainField=new THREE.LineSegments(rainGeometry,rainMaterial);rainField.visible=false;root.add(rainField);
const wetRoad=new THREE.Mesh(new THREE.PlaneGeometry(100,12),new THREE.MeshPhysicalMaterial({color:0x40535b,roughness:.16,metalness:.35,transparent:true,opacity:.32}));
wetRoad.rotation.x=-Math.PI/2;wetRoad.position.set(0,.207,17);wetRoad.visible=false;root.add(wetRoad);

// Promenade benches and low planting beds.
for(let x=-36;x<=36;x+=18){
  box(root,3.1,.18,.72,wood,x,.62,-11.8,false,true);
  for(const dx of [-1.25,1.25])box(root,.12,.58,.12,bronze,x+dx,.32,-11.8,false,false);
  box(root,4.4,.42,1.15,mat(0x35443d),x,.32,-9.5,false,true);
  for(let k=0;k<4;k++){const shrub=new THREE.Mesh(new THREE.IcosahedronGeometry(.42,1),green);shrub.position.set(x-1.45+k*.95,.72,-9.5);root.add(shrub);}
}

// River ripples
for(let i=0;i<52;i++){const line=new THREE.Mesh(new THREE.BoxGeometry(THREE.MathUtils.randFloat(1.5,5),.012,.035),new THREE.MeshBasicMaterial({color:0x9dd4dc,transparent:true,opacity:.34}));line.position.set(THREE.MathUtils.randFloat(-45,45),.292,THREE.MathUtils.randFloat(-47,-20));root.add(line);}

// Vehicles: four distinct procedural low-poly but proportioned cars, moving in lanes.
const carPaint=[0x697b82,0x9b8065,0x303c49,0xb4b6b1];
function makeCar(index){const g=new THREE.Group();const bodyMat=mat(carPaint[index],.28,.55),windowMat=new THREE.MeshPhysicalMaterial({color:0x17262e,metalness:.55,roughness:.12,transparent:true,opacity:.85});const suv=index===1||index===3;box(g,suv?3.35:3.2,suv?.78:.62,suv?1.55:1.45,bodyMat,0,suv?.72:.62,0);box(g,suv?2.05:1.75,suv?.82:.68,suv?1.35:1.25,bodyMat,-.15,suv?1.42:1.12,0);box(g,suv?1.88:1.58,suv?.58:.5,suv?1.28:1.18,windowMat,-.15,suv?1.45:1.17,0,false,false);for(const x of [-1.05,1.05])for(const z of [-.72,.72]){const w=cylinder(g,.34,.34,.16,mat(0x16191c,.8),x,.4,z,16);w.rotation.x=Math.PI/2;}for(const x of [-1.57,1.57]){const l=box(g,.08,.16,.24,mat(x<0?0xffe4b1:0xb63830,.3),x,.68,x<0?.52:-.52,false,false);}const lane=index%2?19.4:14.6;const dir=index%2?-1:1;const startX=[-44,44,-13,13][index];g.position.set(startX,.2,lane);g.userData={speed:4.2+index*.35,dir,baseZ:lane};if(dir<0)g.rotation.y=Math.PI;root.add(g);carObjects.push(g);}
for(let i=0;i<4;i++)makeCar(i);

// The airport has its own reserved precinct on the far bank; no generic city blocks are placed against its terminal.
// A more complete neighbourhood: amenity landmarks, city blocks, active public realm.
const cityMaterials=[mat(0x81949a,.82),mat(0xada392,.88),mat(0x637d85,.72),mat(0xb6a28b,.86)];
function makeSign(text,x,y,z,color=0xe7d3ad){const c=document.createElement('canvas');c.width=512;c.height=128;const ctx=c.getContext('2d');ctx.fillStyle='#101a20';ctx.fillRect(0,0,512,128);ctx.strokeStyle='#b99b70';ctx.lineWidth=5;ctx.strokeRect(5,5,502,118);ctx.fillStyle='#'+color.toString(16).padStart(6,'0');ctx.font='600 42px Arial';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(text.toUpperCase(),256,64);const tex=new THREE.CanvasTexture(c);const m=new THREE.Mesh(new THREE.PlaneGeometry(8,2),new THREE.MeshBasicMaterial({map:tex,transparent:true,side:THREE.DoubleSide}));m.position.set(x,y,z);root.add(m);return m;}
function makeAmenity(name,x,z,w,d,h,kind){
 const g=new THREE.Group();g.position.set(x,0,z);root.add(g);addWorldCollider(x,z,w,d,1.0);const base=kind==='school'?0xb8aa91:kind==='mall'?0x9aaeb1:0x8a969a;
 box(g,w+6,.16,d+7,mat(0x8c9188,.92),0,.08,0,false,true);
 box(g,w*.42,.12,5,mat(0xb6ad9a,.88),0,.12,d/2+5,false,true);
 box(g,w,h,d,mat(base,.72,.12),0,h/2,0,false,true);
 if(kind==='mall'){
   box(g,w*.92,h*.48,.16,new THREE.MeshPhysicalMaterial({color:0x8eb3bd,metalness:.35,roughness:.16,transparent:true,opacity:.62}),0,h*.57,d/2+.09,false,false);
   box(g,w*1.05,.38,d*1.05,bronze,0,h+.2,0,false,false);
   for(let xx=-w*.38;xx<=w*.4;xx+=w*.19)box(g,.12,h*.72,.2,mat(0x35464b,.3,.5),xx,h*.47,d/2+.2,false,false);
   const mallWindow=new THREE.MeshStandardMaterial({color:0x9eaa9f,emissive:0xffbf73,emissiveIntensity:1.05,roughness:.22});
   for(let xx=-w*.32;xx<=w*.32;xx+=w*.21)for(let yy=h*.24;yy<h*.78;yy+=h*.27)box(g,w*.14,h*.16,.06,mallWindow,xx,yy,d/2+.25,false,false);
   makeSign('TQS Mall',x,h+1,z+d/2+.3,0xf1d8ad);
 } else if(kind==='school'){
   for(let xx=-w*.38;xx<=w*.4;xx+=w*.19){for(let yy=2;yy<h-1;yy+=2.3)box(g,1.15,1.05,.08,new THREE.MeshStandardMaterial({color:0x789ba3,emissive:0xf4bf79,emissiveIntensity:.72,roughness:.25}),xx,yy,d/2+.09,false,false);}
   box(g,w*.38,.16,d*.55,green,0,.18,-d*.72,false,true);
   makeSign('TQS School',x,h+1,z+d/2+.3,0xf1d8ad);
 } else {
   // TQS Airport terminal: glazed departures hall, deep entrance canopy, roof band and gate wings.
   const terminalGlass=new THREE.MeshPhysicalMaterial({color:0x8fb6c4,metalness:.28,roughness:.16,transparent:true,opacity:.76,emissive:0x20343c,emissiveIntensity:.22});
   box(g,w*.88,h*.56,.16,terminalGlass,0,h*.48,d/2+.11,false,false);
   box(g,w*.98,.52,d*.92,mat(0x69777a,.48,.35),0,h+.24,0,false,true);
   box(g,w*.94,.34,5.4,mat(0x394a50,.34,.5),0,h*.72,d/2+2.35,false,false);
   box(g,w*.72,.18,3.8,bronze,0,h*.72,d/2+2.6,false,false);
   for(let xx=-w*.43;xx<=w*.44;xx+=w*.14){
    // Keep the centre of the main entrance visually clear; no post through the doorway.
    if(Math.abs(xx)<1.5)continue;
    box(g,.18,h*.62,.24,bronze,xx,h*.48,d/2+.18,false,false);
    box(g,.075,h*.36,.035,new THREE.MeshStandardMaterial({color:0xd8e7e8,emissive:0xffd59a,emissiveIntensity:1.05}),xx,h*.43,d/2+.24,false,false);
   }
   // Clear main entrance doors and terminal forecourt.
   box(g,w*.18,h*.42,.08,new THREE.MeshPhysicalMaterial({color:0x162c35,roughness:.12,metalness:.25,transparent:true,opacity:.7}),0,h*.25,d/2+.29,false,false);
   box(g,w*.42,.18,4.2,mat(0xb8b2a5,.78),0,.16,d/2+5.1,false,true);
   for(let xx of [-w*.38,w*.38])cylinder(g,.13,.13,4.4,bronze,xx,2.2,d/2+5.1,12);
   // Two passenger-gate piers with illuminated gate numbers.
   for(const gx of [-w*.34,w*.34]){
    box(g,5.8,3.4,7.5,mat(0x89979a,.62,.18),gx,1.7,-d*.12,false,true);
    box(g,5.2,.16,7.0,bronze,gx,3.45,-d*.12,false,false);
    for(let wx=-1.8;wx<=1.9;wx+=1.8)box(g,1.05,1.45,.06,terminalGlass,gx+wx,2.0,-d*.12+3.78,false,false);
   }
   makeSign('TQS Airport',x,h+1.45,z+d/2+.34,0xf1d8ad);
   // Airport control tower, visually separate from the terminal.
   const tower=new THREE.Group();tower.position.set(w*.63,0,-d*.2);g.add(tower);
   box(tower,4.2,15,4.2,mat(0x829094,.65,.18),0,7.5,0,false,true);
   box(tower,5.4,2.2,5.4,mat(0x394c54,.35,.5),0,16.1,0,false,false);
   box(tower,5.0,2.0,5.0,terminalGlass,0,16.2,0,false,false);
   box(tower,5.7,.28,5.7,bronze,0,17.35,0,false,false);
   for(let yy=3;yy<14;yy+=2.5)box(tower,4.28,.10,4.28,mat(0xd4b47e,.6),0,yy,0,false,false);
   addWorldCollider(x+w*.63,z-d*.2,4.2,4.2,0.8);
 }
 // Roof equipment and a few planted edges make the silhouettes less box-like.
 for(let i=0;i<3;i++)box(g,1.4,.55,1.1,darkConcrete,-w*.3+i*w*.3,h+.42,-d*.18,false,false);
 const displayName=name==='mall'?'TQS Mall':name==='school'?'TQS School':'TQS Airport';
 const facadeGlow=new THREE.PointLight(0xffc783,kind==='school'?24:32,26);facadeGlow.position.set(0,Math.max(2,h*.58),d*.58);g.add(facadeGlow);streetPracticalLights.push(facadeGlow);
 const entranceGlow=new THREE.PointLight(0xffdfaa,22,15);entranceGlow.position.set(0,2,d*.5+1.2);g.add(entranceGlow);streetPracticalLights.push(entranceGlow);
 for(const side of [-1,1]){const bollard=cylinder(g,.08,.1,1.1,bronze,side*(w*.42+1),.55,d*.5+3.4,10);const lamp=new THREE.PointLight(0xffd49d,7,6);lamp.position.set(side*(w*.42+1),1.4,d*.5+3.4);g.add(lamp);streetPracticalLights.push(lamp);}
 g.traverse(o=>{if(o.isMesh)o.userData.amenityName=displayName;});
 amenityObjects.push({key:name,name:displayName,group:g,center:new THREE.Vector3(x,h*.48,z),camera:new THREE.Vector3(x,h*.62+3.2,z+d*.5+10)});
 return g;
}
makeAmenity('mall',31,1,19,13,10,'mall');
makeAmenity('school',-33,-3,15,12,7,'school');
makeAmenity('airport',42,-69,34,18,10,'airport');
// Airport access road removed: airport remains reachable through the existing site layout without a dedicated connecting road.
// Airport apron, runway, markings and a separate service/hangar zone behind the terminal.
box(root,42,.18,12,mat(0x626b6b,.9),42,.02,-84,false,true);
box(root,74,.18,14,mat(0x343e43,.92),42,.01,-99,false,true);
for(let x=8;x<=76;x+=8)box(root,3.2,.035,.22,mat(0xf4f0df),x,.12,-99,false,false);
box(root,.25,.035,10,mat(0xf4f0df),42,.13,-99,false,false);
const runwaySign = makeSign('TQS Runway & Apron',42,3.1,-89,0xf1d8ad);
runwaySign.rotation.y = Math.PI;
for(const side of [-1,1])for(let z=-92;z>=-105;z-=4){
 const edgeLamp=new THREE.PointLight(0x9ccce0,3.5,7);edgeLamp.position.set(42+side*36,.45,z);root.add(edgeLamp);streetPracticalLights.push(edgeLamp);
}

// The former parking plot is now a separated low-rise neighbourhood cluster.
function addNeighbourhoodBlock(x,z,w,d,h,index=0){
 const body=box(root,w,h,d,cityMaterials[index%cityMaterials.length],x,h/2,z,false,true);
 addWorldCollider(x,z,w,d,.7);
 box(root,w+.22,.22,d+.22,bronze,x,h+.12,z,false,false);
 const windowMat=new THREE.MeshStandardMaterial({color:0x9fb6b9,emissive:0xe8a65e,emissiveIntensity:.72,roughness:.35});
 for(let yy=2.2;yy<h-1;yy+=2.5){
  for(let xx=-w*.32;xx<=w*.32;xx+=w*.32){
   box(root,.82,1.05,.045,windowMat,x+xx,yy,z+d/2+.04,false,false);
  }
 }
}
addNeighbourhoodBlock(-66,-66,10,12,17,0);
addNeighbourhoodBlock(-48,-69,12,13,21,1);
addNeighbourhoodBlock(-66,-90,13,12,24,2);
addNeighbourhoodBlock(-46,-92,10,11,18,3);
// Small communications mast, set back on its own compact service pad.
box(root,5,.12,4,mat(0x777f7c,.9),-56,.08,-80,false,true);
const telecomMast=new THREE.Group();telecomMast.position.set(-56,0,-80);root.add(telecomMast);addWorldCollider(-56,-80,1.2,1.2,.6);
cylinder(telecomMast,.11,.08,15,bronze,0,7.5,0,8);
for(let y of [5,9,13]){
 for(let a=0;a<3;a++){
  const ang=a*Math.PI*2/3;
  const bar=box(telecomMast,.07,.07,2.6,bronze,Math.cos(ang)*1.1,y,Math.sin(ang)*1.1,false,false);
  bar.rotation.y=ang;
 }
 const dish=new THREE.Mesh(new THREE.SphereGeometry(.85,14,10,0,Math.PI*2,0,Math.PI*.5),mat(0xb8c0bf,.5,.55));
 dish.position.set(0,y,-.3);dish.rotation.x=Math.PI;telecomMast.add(dish);
}
// Airport terminal and support structures are collision-solid; boulevard/bridge remain walkable.
addWorldCollider(42,-69,34,18,1.0);



// Airport security officer beside the terminal entrance; intentionally no banner or amenity listing.
function addAirportGuard(x,z){
 const guard=new THREE.Group();guard.position.set(x,.18,z);root.add(guard);
 const uniform=mat(0x172a3a,.72,.18),trousers=mat(0x202a32,.88),skin=mat(0xb9815f,.9),cap=mat(0x111c27,.65);
 const torso=new THREE.Mesh(new THREE.CapsuleGeometry(.24,.68,4,8),uniform);torso.position.y=1.18;guard.add(torso);
 const head=new THREE.Mesh(new THREE.SphereGeometry(.19,12,10),skin);head.position.y=1.78;guard.add(head);
 const hat=new THREE.Mesh(new THREE.CylinderGeometry(.2,.22,.12,12),cap);hat.position.y=1.97;guard.add(hat);
 box(guard,.44,.06,.28,cap,0,2.04,0,false,false);
 for(const side of [-1,1]){
  const leg=new THREE.Mesh(new THREE.CylinderGeometry(.085,.09,.72,8),trousers);leg.position.set(side*.12,.47,0);guard.add(leg);
  const arm=new THREE.Mesh(new THREE.CylinderGeometry(.065,.075,.62,8),uniform);arm.position.set(side*.29,1.2,0);arm.rotation.z=side*.18;guard.add(arm);
 }
 return guard;
}
addAirportGuard(42,-58.2);

// TQS Grocery and TQS Fruit Market removed from this layout as requested.

const tqsGarden=new THREE.Group();tqsGarden.position.set(20,0,-12);root.add(tqsGarden);
const gardenGrass=new THREE.MeshStandardMaterial({color:0x63845a,roughness:.98,metalness:0,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});
const gardenPath=mat(0xb5ad98,.9),gardenStone=mat(0x747b78,.85);
// Raised, non-coplanar layers avoid z-fighting against the neighbourhood ground plane.
box(tqsGarden,18,.22,12.5,gardenGrass,0,.205,0,false,true);
box(tqsGarden,2.0,.12,10.5,gardenPath,0,.39,0,false,true);
box(tqsGarden,13,.12,2.0,gardenPath,0,.39,0,false,true);
for(let x=-6;x<=6;x+=4){

 box(tqsGarden,2.8,.18,2.4,gardenStone,x,.53,-4.2,false,true);
 for(let k=0;k<4;k++){const shrub=new THREE.Mesh(new THREE.IcosahedronGeometry(.48,1),green);shrub.position.set(x-1.0+k*.66,1.03,-4.2);tqsGarden.add(shrub);}
 const trunk=cylinder(tqsGarden,.18,.24,2.4,wood,x,1.35,4.2,10);
 const crown=new THREE.Mesh(new THREE.IcosahedronGeometry(1.5,2),mat(0x3d654b,.95));crown.position.set(x,3.1,4.2);crown.castShadow=true;tqsGarden.add(crown);
}
for(const x of [-6,6]){
 box(tqsGarden,3.2,.22,.75,wood,x,.95,0,false,true);
 for(const dx of [-1.25,1.25])box(tqsGarden,.13,.65,.13,bronze,x+dx,.36,0,false,false);
}
const pergola=new THREE.Group();tqsGarden.add(pergola);
for(const x of [-5.8,5.8])for(const z of [-4.5,4.5])box(pergola,.22,3.4,.22,bronze,x,1.7,z,false,false);
for(let x=-6;x<=6;x+=2)box(pergola,.16,.18,9,wood,x,3.35,0,false,false);
for(let i=0;i<4;i++){const glow=new THREE.PointLight(0xffd39b,14,8);glow.position.set(-4+i*2.7,2.8,0);tqsGarden.add(glow);streetPracticalLights.push(glow);}
makeSign('TQS Garden',20,5.3,-12,0xf1d8ad);
// Mixed-use city blocks, stepped towers and a connected street grid in the distance.
const cityParcels=[[-8,-72],[1.5,-72],[-8,-87],[1.5,-87],[-54,52],[-41,52],[54,52],[41,52]];
for(let i=0;i<cityParcels.length;i++){
 const [x,z]=cityParcels[i],w=7.2,d=8.2,h=THREE.MathUtils.randFloat(10,22);
 const b=box(root,w,h,d,cityMaterials[i%cityMaterials.length],x,h/2,z,false,true);addWorldCollider(x,z,w,d,0.8);
 box(root,w+.2,.22,d+.2,bronze,x,h+.12,z,false,false);
 const windowMat=new THREE.MeshStandardMaterial({color:0x9fb6b9,emissive:0xe8a65e,emissiveIntensity:.95,roughness:.35});
 for(let yy=2.2;yy<h-1;yy+=2.5)for(let xx=-w*.32;xx<=w*.32;xx+=w*.32)box(root,.72,1.05,.045,windowMat,x+xx,yy,z+d/2+.04,false,false);
}

// =====================================================
// TQS NEIGHBOURHOOD EXPANSION
// Retail + Bank + Residential Buildings
// All entrances face TQS Residences (-Z)
// =====================================================

const neighbourhoodPodium = mat(0x8c9188, .88);
const neighbourhoodEntrance = mat(0xb6ad9a, .85);


// =====================================================
// RETAIL BUILDING CREATOR
// =====================================================

function addTQSRetailShop(name, x, z, width, depth, height, theme) {

  const shop = new THREE.Group();
  shop.position.set(x, 0, z);
  shop.rotation.y = Math.PI;
  root.add(shop);

  addWorldCollider(x, z, width, depth, 1.0);

  const wallMat = mat(theme.wall, .78);

  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0x9bbbc0,
    metalness: .25,
    roughness: .16,
    transparent: true,
    opacity: .72
  });

  // Individual raised podium
  box(shop, width + 2.4, .3, depth + 2.4,
      neighbourhoodPodium, 0, .15, 0);

  // Entrance approach
  box(shop, width * .58, .12, 2.2,
      neighbourhoodEntrance,
      0, .36, depth / 2 + 1.6,
      false, true);

  // Main building
  box(shop, width, height, depth,
      wallMat, 0, height / 2 + .3, 0);

  // Bronze rooftop
  box(shop, width + .4, .3, depth + .4,
      bronze, 0, height + .45, 0);

  // Glass storefront
  box(shop, width * .76, height * .48, .12,
      glassMat, 0, height * .43, depth / 2 + .07,
      false, false);

  // Main entrance door
  box(shop, width * .17, height * .42, .14,
      mat(0x263b40, .3, .25),
      0, height * .27, depth / 2 + .16,
      false, false);

  // Entrance canopy
  box(shop, width * .5, .18, 2,
      bronze, 0, height * .72, depth / 2 + 1,
      false, false);

  // Canopy support columns
  for (const sx of [-width * .24, width * .24]) {
    cylinder(shop, .07, .07, height * .3,
      bronze, sx, height * .57, depth / 2 + 1, 10);
  }

  // Front-facing shop sign
  const shopSign = makeSign(
    name,
    x,
    height + 2,
    z - depth / 2 - .35,
    0xf1d8ad
  );

  shopSign.rotation.y = Math.PI;

  // Warm entrance lighting
  const light = new THREE.PointLight(0xffc783, 22, 20);
  light.position.set(x, height * .65, z - depth / 2 - 2);
  root.add(light);
  streetPracticalLights.push(light);

  return shop;
}


// =====================================================
// COMMERCIAL ROW
// TQS GROCERIES + FRUIT SHOP + BANK
// =====================================================

// TQS GROCERIES
addTQSRetailShop(
  'TQS Groceries',
  -24, 40,
  11, 9, 6.5,
  { wall: 0xc0b49e }
);

// TQS FRUIT SHOP
addTQSRetailShop(
  'TQS Fruit Shop',
  24, 40,
  11, 9, 6.5,
  { wall: 0xb5a58d }
);

// TQS BANK
addTQSRetailShop(
  'TQS Bank',
  40, 40,
  11, 9, 7.5,
  { wall: 0x9ba8ad }
);


// =====================================================
// ADDITIONAL NEIGHBOURHOOD BUILDINGS
// =====================================================

function addTQSNeighbourhoodBuilding(
  x, z, width, depth, height, index
) {

  const buildingGroup = new THREE.Group();

  buildingGroup.position.set(x, 0, z);
  buildingGroup.rotation.y = Math.PI;
  root.add(buildingGroup);

  addWorldCollider(x, z, width, depth, 1.0);

  const buildingMat = cityMaterials[index % cityMaterials.length];

  // Individual raised podium
  box(
    buildingGroup,
    width + 2.4, .3, depth + 2.4,
    neighbourhoodPodium,
    0, .15, 0
  );

  // Separate entrance approach
  box(
    buildingGroup,
    width * .55, .12, 2.2,
    neighbourhoodEntrance,
    0, .36, depth / 2 + 1.6,
    false, true
  );

  // Main building structure
  box(
    buildingGroup,
    width, height, depth,
    buildingMat,
    0, height / 2 + .3, 0
  );

  // Bronze rooftop
  box(
    buildingGroup,
    width + .35, .25, depth + .35,
    bronze,
    0, height + .42, 0
  );

  // Front-facing windows

  const windowMat = new THREE.MeshStandardMaterial({
    color: 0xa7b8b8,
    emissive: 0xffc17b,
    emissiveIntensity: .65,
    roughness: .3
  });

  for (let y = 2.2; y < height - 1; y += 2.5) {

    for (
      let wx = -width * .3;
      wx <= width * .3;
      wx += width * .3
    ) {

      box(
        buildingGroup,
        1.1, 1.25, .06,
        windowMat,
        wx, y, depth / 2 + .04,
        false, false
      );
    }
  }

  // Main entrance door
  box(
    buildingGroup,
    1.6, 2.5, .12,
    mat(0x263b40, .3, .25),
    0, 1.55, depth / 2 + .09,
    false, false
  );

  return buildingGroup;
}


// =====================================================
// BUILDING PLACEMENT
// =====================================================

// FRONT ROW
addTQSNeighbourhoodBuilding(-8, 40, 9, 9, 12, 0);
addTQSNeighbourhoodBuilding(8, 40, 9, 9, 15, 1);

// REAR ROW
addTQSNeighbourhoodBuilding(-25, 57, 9, 9, 14, 2);
addTQSNeighbourhoodBuilding(-8, 57, 9, 9, 18, 3);
addTQSNeighbourhoodBuilding(8, 57, 9, 9, 11, 0);
addTQSNeighbourhoodBuilding(25, 57, 9, 9, 16, 1);

// More legible road network and pedestrian crossings.
for(let i=0;i<8;i++)box(root,.65,.025,4.2,mat(0xe6dfcf),-4.2+i*1.2,.145,10.6,false,false);
// Aircraft: simple detailed passenger jet with engines, tail and animated flight path.
function makeAirplane(){const g=new THREE.Group();const fuselage=new THREE.Mesh(new THREE.CylinderGeometry(.42,.52,9,16),mat(0xe7e5dc,.38,.25));fuselage.rotation.z=Math.PI/2;g.add(fuselage);const wing=box(g,2.1,.12,12,mat(0xd6d8d5,.42,.35),0,0,0,false,false);wing.rotation.y=.08;box(g,1.3,.1,3.1,mat(0xd6d8d5,.42,.3),-3.8,.18,0,false,false);box(g,.65,1.8,.16,mat(0x9b4440,.45,.15),-4.2,.85,0,false,false);for(const z of [-2.7,2.7]){const e=new THREE.Mesh(new THREE.CylinderGeometry(.42,.42,1.35,12),mat(0x4a5358,.45,.5));e.rotation.x=Math.PI/2;e.position.set(.3,-.38,z);g.add(e);}for(let i=-3;i<=3;i++)box(g,.035,.035,.22,mat(0x34434b),i*.85,.3,.42,false,false);g.position.set(-55,34,-44);g.rotation.y=-.22;root.add(g);return g;}
airplane=makeAirplane();
const parkedAircraft=makeAirplane();
parkedAircraft.position.set(42,2.2,-84);
parkedAircraft.rotation.y=Math.PI/2;
parkedAircraft.scale.setScalar(.82);

// Low-poly pedestrians with animated legs/arms on the landscaped garden promenade.
function makePerson(x,z,index){const g=new THREE.Group();const shirt=[0x8eaa9d,0xb58e70,0x596d88,0xc0b18f,0x8d777c][index%5];const torso=new THREE.Mesh(new THREE.CapsuleGeometry(.22,.62,4,8),mat(shirt,.82));torso.position.y=1.15;g.add(torso);const head=new THREE.Mesh(new THREE.SphereGeometry(.19,12,10),mat(0xc89570,.9));head.position.y=1.72;g.add(head);const limbs=[];for(const side of [-1,1]){const leg=new THREE.Mesh(new THREE.CylinderGeometry(.075,.09,.62,8),mat(0x343b40));leg.position.set(side*.12,.48,0);g.add(leg);limbs.push(leg);const arm=new THREE.Mesh(new THREE.CylinderGeometry(.06,.07,.56,8),mat(shirt));arm.position.set(side*.29,1.2,0);arm.rotation.z=side*.18;g.add(arm);limbs.push(arm);}g.position.set(x,.18,z);g.userData={phase:index*.8,speed:.55+(index%3)*.12,limbs,originX:x,originZ:z,route:index%2};root.add(g);pedestrianObjects.push(g);}
for(let i=0;i<13;i++)makePerson(-34+i*5.6,-14.2+(i%3)*.35,i);
// Cats and dogs: small stylised companions moving around the garden paths.
function makePet(type,x,z,index){const g=new THREE.Group(),fur=mat(type==='dog'?0xb18b64:(index%2?0x8c8c86:0xdaa96f),.92);const body=new THREE.Mesh(new THREE.SphereGeometry(type==='dog'?.34:.27,12,10),fur);body.scale.set(1,.72,1.35);body.position.y=.36;g.add(body);const head=new THREE.Mesh(new THREE.SphereGeometry(type==='dog'?.23:.2,12,10),fur);head.position.set(0,.48,.34);g.add(head);for(const side of [-1,1]){const ear=new THREE.Mesh(new THREE.ConeGeometry(.09,.24,8),fur);ear.position.set(side*.13,.69,.3);ear.rotation.z=side*.25;g.add(ear);for(const zz of [-.15,.28]){const leg=new THREE.Mesh(new THREE.CylinderGeometry(.045,.055,.28,7),fur);leg.position.set(side*.16,.16,zz);g.add(leg);}}const tail=new THREE.Mesh(new THREE.CylinderGeometry(.035,.055,.42,7),fur);tail.position.set(0,.52,-.36);tail.rotation.x=-.9;g.add(tail);g.position.set(x,.12,z);g.userData={phase:index*1.7,speed:.3+(index%2)*.12,tail};root.add(g);petObjects.push(g);}
makePet('dog',-22,-14.2,0);makePet('dog',17,-14.2,1);makePet('cat',-8,-14.6,2);makePet('cat',28,-14.6,3);makePet('cat',5,-14.0,4);
// Night-time garden lanterns at human scale, plus illuminated amenity entrances.
for(const x of [-31,-24,-17,-10,-3,4,11,18,25,32]){const pole=cylinder(root,.055,.075,3.3,bronze,x,1.65,-12.5,10);const lamp=new THREE.PointLight(0xffd5a0,0,8);lamp.position.set(x,3.2,-12.5);root.add(lamp);streetPracticalLights.push(lamp);}
for(const [x,z] of [[31,8],[-33,4],[39,-47]]){const l=new THREE.PointLight(0xffd19a,0,24);l.position.set(x,5,z);root.add(l);streetPracticalLights.push(l);}

// Environment presets: day/night lighting and local weather are independent controls.
function applyEnvironment(){
 const daylight=THREE.MathUtils.clamp((Math.sin((timeOfDay-6)/12*Math.PI)+.12)/1.12,0,1);
 const dusk=1-Math.abs(daylight*2-1);const isDay=daylight>.48;lightingMode=isDay?'day':'night';
 const sunStrength=daylight*(weatherMode==='clear'?2.6:weatherMode==='cloudy'?1.55:.82);
 scene.background.set(daylight>.35?new THREE.Color(0xa8c4d1).lerp(new THREE.Color(0xe7a77c),dusk*.35):new THREE.Color(0x101b2b).lerp(new THREE.Color(0x53616b),daylight));
 hemi.color.set(daylight>.35?0xe1efff:0x9eb5cf);hemi.groundColor.set(daylight>.35?0x59645b:0x1b2732);hemi.intensity=1.25+daylight*2.15;
 moon.color.set(0xffd7ae);moon.intensity=(1-daylight)*(weatherMode==='clear'?5.2:3.6);daySun.color.set(0xffe0bc);daySun.intensity=sunStrength;daySun.position.set(-32,10+daylight*38,20); 
 warm.intensity=.35+Math.pow(1-daylight,1.6)*165;cool.intensity=.3+Math.pow(1-daylight,1.4)*100;
 stars.visible=daylight<.12;moonDisc.visible=daylight<.2;moonHalo.visible=daylight<.2;moonGlow.intensity=(1-daylight)*85;sunDisc.visible=daylight>.15;sunDisc.position.set(-35,10+daylight*38,-61);
 apartmentPracticalLights.forEach(l=>l.intensity=.25+Math.pow(1-daylight,1.5)*4.2);
 streetPracticalLights.forEach(l=>l.intensity=.15+Math.pow(1-daylight,1.7)*7.2);
 const fogColor=daylight>.35?0xa8c4d1:0x263746;
 if(weatherMode==='fog'){scene.fog.color.set(isDay?0xc4d0d1:0x7f8b91);scene.fog.density=isDay?.026:.031;}
 else if(weatherMode==='rain'){scene.fog.color.set(isDay?0x8c9ca3:0x66757d);scene.fog.density=isDay?.013:.018;}
 else if(weatherMode==='cloudy'){scene.fog.color.set(isDay?0x9aaeb7:0x78878e);scene.fog.density=isDay?.006:.008;}
 else {scene.fog.color.set(fogColor);scene.fog.density=isDay?.0018:.0028;}
 cloudGroup.visible=true;cloudVolumes.forEach(m=>{m.material.uniforms.uOpacity.value=weatherMode==='clear'?.16:weatherMode==='cloudy'?.48:weatherMode==='fog'?.38:.34;m.material.uniforms.uTint.value.set(daylight>.35?0xd4dfe0:0x536575);});rainField.visible=weatherMode==='rain';wetRoad.visible=weatherMode==='rain';
 asphalt.roughness=weatherMode==='rain'?.28:.95;asphalt.metalness=weatherMode==='rain'?.24:0;waterMat.roughness=weatherMode==='rain'?.12:(isDay?.28:.22);
 $('#mode-toggle').textContent=isDay?'☾ SET NIGHT':'☀ SET DAY';$('#mode-toggle').setAttribute('aria-pressed',String(isDay));
 $('#time-of-day').value=String(timeOfDay);$('#time-label').textContent=`${String(Math.floor(timeOfDay)).padStart(2,'0')}:${String(Math.round((timeOfDay%1)*60)).padStart(2,'0')} · ${daylight>.48?'DAY':daylight>.12?'DUSK':'NIGHT'}`;
 $('#weather-select').value=weatherMode;$('#environment-label').textContent=`${$('#time-label').textContent} · ${weatherMode.toUpperCase()}`;
}
function setTime(hour){timeOfDay=THREE.MathUtils.clamp(Number(hour),0,24);applyEnvironment();}

function setLightingMode(mode){setTime(mode==='day'?12:20);toast(`${mode.toUpperCase()} LIGHTING`);}
function setWeather(mode){weatherMode=mode;applyEnvironment();toast(`WEATHER: ${mode.toUpperCase()}`);}
function animateRain(dt){
 if(!rainField.visible)return;
 const attr=rainGeometry.attributes.position;const arr=attr.array;
 for(let i=0;i<rainCount;i++){
  const k=i*6;arr[k+1]-=rainSpeeds[i]*dt;arr[k+4]-=rainSpeeds[i]*dt;
  if(arr[k+1]<.3){const x=THREE.MathUtils.randFloat(-55,55),y=THREE.MathUtils.randFloat(27,43),z=THREE.MathUtils.randFloat(-58,32);arr[k]=x;arr[k+1]=y;arr[k+2]=z;arr[k+3]=x-.12;arr[k+4]=y-.85;arr[k+5]=z;}
 }
 attr.needsUpdate=true;
}
applyEnvironment();

// Interaction camera system
const raycaster=new THREE.Raycaster();const pointer=new THREE.Vector2();let pointerDown=null,dragging=false,selectedFloor=null,selectedHome=null,interiorHome=null,activeView='exterior';
let orbitTarget=new THREE.Vector3(0,10,0),desiredPos=camera.position.clone(),desiredTarget=orbitTarget.clone();let topViewMode=false,topYaw=0,topTarget=new THREE.Vector3(0,0,-8),topHeight=235;let orbitYaw=Math.atan2(camera.position.x,camera.position.z),orbitPitch=.39,orbitRadius=53;let isTransitioning=false;let lookSensitivity=.004;let walkSpeed=2.4;
const pinsLayer=document.createElement('div');pinsLayer.style.cssText='position:absolute;inset:0;z-index:4;pointer-events:none;';sceneRoot.appendChild(pinsLayer);
for(const h of homes){const el=document.createElement('button');el.className='home-pin';el.textContent=String(h.unit).padStart(2,'0');el.title=`${h.name} · ${h.id}`;el.style.cssText='position:absolute;pointer-events:auto;transform:translate(-50%,-50%);width:27px;height:27px;border-radius:50%;border:1px solid #e3c69a;background:#111a20e8;color:#e8d2b0;font:9px DM Mono,monospace;display:none;cursor:pointer;box-shadow:0 0 0 5px #d7b88820,0 4px 14px #0008;';el.addEventListener('mouseenter',()=>showPopover(h,el));el.addEventListener('mouseleave',()=>hidePopover());el.addEventListener('click',()=>openHome(h));pinsLayer.appendChild(el);h.pin=el;}
// Always-visible clickable floor markers make the building itself selectable.
let cameraTransitionId=0;
function setCamera(pos,target,duration=1.25){
 const token=++cameraTransitionId;
 desiredPos.copy(pos);desiredTarget.copy(target);isTransitioning=true;
 const startP=camera.position.clone(),startT=orbitTarget.clone(),start=performance.now();
 const tick=()=>{
  if(token!==cameraTransitionId)return;
  const t=Math.min(1,(performance.now()-start)/(duration*1000));
  const e=t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;
  camera.position.lerpVectors(startP,desiredPos,e);
  orbitTarget.lerpVectors(startT,desiredTarget,e);
  camera.lookAt(orbitTarget);
  if(t<1)requestAnimationFrame(tick);
  else{isTransitioning=false;const offset=camera.position.clone().sub(orbitTarget);orbitRadius=offset.length();orbitYaw=Math.atan2(offset.x,offset.z);orbitPitch=Math.asin(THREE.MathUtils.clamp(offset.y/orbitRadius,-1,1));}
 };
 requestAnimationFrame(tick);
}
function openFloorDirectory(){topViewMode=false;activeDestination='residences';walkMode=false;interiorHome=null;selectedHome=null;camera.rotation.order='XYZ';setInteriorLens(false);homes.forEach(h=>h.group.visible=true);floorGroups.forEach(g=>g.visible=true);floorFronts.forEach(g=>g.visible=true);$('#room-tour-bar').classList.remove('show');$('#walk-mode').classList.remove('active');$('#floor-panel').classList.add('open');$('#home-panel').classList.remove('open');$('#hero-copy').classList.add('hidden');
 setCamera(new THREE.Vector3(27,19,34),new THREE.Vector3(0,13,-.5),1.05);
 toast('CHOOSE A FLOOR · THEN CHOOSE ONE OF FOUR TQS RESIDENCES');}
function restoreHomeVisibility(){homes.forEach(h=>h.group.visible=true);floorFronts.forEach(g=>g.visible=true);}
function frameBuilding(){topViewMode=false;activeDestination='residences';camera.up.set(0,1,0);camera.rotation.order='XYZ';activeView='exterior';document.querySelectorAll('.nav-pill[data-view]').forEach(b=>b.classList.toggle('active',b.dataset.view==='exterior'));setInteriorLens(false);$('#room-tour-bar').classList.remove('show');selectedFloor=null;selectedHome=null;interiorHome=null;restoreHomeVisibility();floorGroups.forEach(g=>g.visible=true);$('#floor-chip').classList.remove('show');$('#floor-panel').classList.remove('open');$('#home-panel').classList.remove('open');$('#room-tour-bar').classList.remove('show');$('#floor-apartment-list').innerHTML='<div class="floor-apartment-heading">SELECT A FLOOR TO SEE ITS APARTMENTS</div>';$('#hero-copy').classList.remove('hidden');hidePopover();setCamera(new THREE.Vector3(31,22,39),new THREE.Vector3(0,11,0),1.2);setPinsVisible(false);}
function selectFloor(f){
 topViewMode=false;activeDestination='residences';selectedFloor=f;selectedHome=null;interiorHome=null;walkMode=false;camera.rotation.order='XYZ';setInteriorLens(false);$('#room-tour-bar').classList.remove('show');$('#walk-mode').classList.remove('active');
 restoreHomeVisibility();floorGroups.forEach(g=>g.visible=g.userData.floor===f);
 $('#home-panel').classList.remove('open');$('#hero-copy').classList.add('hidden');$('#floor-chip').classList.add('show');
 $('#floor-chip-text').textContent=`LEVEL ${String(f).padStart(2,'0')} SELECTED`;
 $('#scene-label-text').textContent=`LEVEL ${String(f).padStart(2,'0')} · SELECT AN APARTMENT`;
 $('#floor-list').querySelectorAll('.floor-row').forEach(b=>b.classList.toggle('selected',Number(b.dataset.floor)===f));
 $('#floor-apartment-list').innerHTML=`<div class="floor-apartment-heading">LEVEL ${String(f).padStart(2,'0')} · CHOOSE YOUR RESIDENCE</div>`;
 homes.filter(h=>h.floor===f).forEach(h=>{const b=document.createElement('button');b.className='floor-apartment-card';b.innerHTML=`<span class="unit-number">${String(h.unit).padStart(2,'0')}</span><span class="unit-copy"><b>${h.name}</b><small>${h.beds} BED · ${h.baths} BATH · ${h.area.toLocaleString()} SQ.FT.</small></span><i>↗</i>`;b.addEventListener('click',()=>openHome(h));$('#floor-apartment-list').appendChild(b);});
 $('#floor-panel').classList.add('open');
 
 const y=BASE_Y+FLOOR_START_OFFSET+(f-.5)*FLOOR_H;floorFronts.forEach((g,i)=>g.visible=i!==f-1);
 setCamera(new THREE.Vector3(27,y+4,31),new THREE.Vector3(0,y,0),1.15);setPinsVisible(true);
 toast(`LEVEL ${String(f).padStart(2,'0')} · SELECT ONE OF FOUR APARTMENTS`);
}
function setPinsVisible(v){homes.forEach(h=>h.pin.style.display=v&&h.floor===selectedFloor?'grid':'none');}
function showPopover(h,el){if(selectedHome)return;const p=$('#home-popover');$('#popover-kicker').textContent=`RESIDENCE ${String(h.unit).padStart(2,'0')} · LEVEL ${String(h.floor).padStart(2,'0')}`;$('#popover-name').textContent=h.name;$('#popover-meta').textContent=`${h.beds} BED · ${h.area.toLocaleString()} SQ.FT.`;$('#popover-image').style.backgroundImage=`url('${h.photos[0]}')`;const r=el.getBoundingClientRect();p.style.left=Math.min(innerWidth-250,Math.max(10,r.left+25))+'px';p.style.top=Math.max(90,r.top-35)+'px';p.classList.add('show');}
function hidePopover(){$('#home-popover').classList.remove('show');}
function openHome(h){setInteriorLens(false);$('#room-tour-bar').classList.remove('show');selectedHome=h;interiorHome=null;homes.forEach(x=>x.group.visible=true);floorFronts.forEach((g,i)=>g.visible=i!==h.floor-1);hidePopover();$('#floor-panel').classList.remove('open');$('#home-panel').classList.add('open');$('#detail-kicker').textContent=`LEVEL ${String(h.floor).padStart(2,'0')} · RESIDENCE ${String(h.unit).padStart(2,'0')}`;$('#detail-title').innerHTML=`${h.name.split(' ').slice(0,-1).join(' ')}<br/><em>${h.name.split(' ').slice(-1)[0]}.</em>`;$('#detail-subtitle').textContent='A considered space, framed by the water.';$('#detail-beds').textContent=String(h.beds).padStart(2,'0');$('#detail-area').textContent=h.area.toLocaleString();$('#detail-baths').textContent=String(h.baths).padStart(2,'0');$('#gallery-grid').innerHTML='';['LIVING / DINING','PRIMARY SUITE','MATERIAL PALETTE'].forEach((label,i)=>{const d=document.createElement('div');d.className='gallery-image';d.style.backgroundImage=`linear-gradient(0deg,#0009,transparent 45%),url('${h.photos[i]}')`;d.innerHTML=`<span>${label}</span>`;$('#gallery-grid').appendChild(d);});$('#enter-interior').textContent='EXPLORE 3D INTERIOR ↗';$('#room-jumps').classList.remove('visible');document.querySelectorAll('[data-room]').forEach(b=>b.classList.remove('active'));const y=BASE_Y+FLOOR_START_OFFSET+(h.floor-.5)*FLOOR_H;setCamera(new THREE.Vector3(h.anchor.x+12,y+3,22),new THREE.Vector3(h.anchor.x,y,0),.8);}
function setInteriorLens(enabled){camera.fov=enabled?66:36;camera.updateProjectionMatrix();}
function enterInterior(){if(!selectedHome)return;const h=selectedHome;interiorHome=h;homes.forEach(x=>x.group.visible=x.id===h.id);floorFronts.forEach((g,i)=>g.visible=i!==h.floor-1);$('#enter-interior').textContent='RETURN TO FLOOR VIEW ↗';$('#room-jumps').classList.add('visible');$('#room-tour-bar').classList.add('show');setInteriorLens(true);jumpToRoom('living');toast('APARTMENT TOUR · SELECT A ROOM TO EXPLORE');}
function toggleInterior(){if(interiorHome){const h=interiorHome;interiorHome=null;homes.forEach(x=>x.group.visible=true);setInteriorLens(false);$('#room-tour-bar').classList.remove('show');const y=BASE_Y+FLOOR_START_OFFSET+(h.floor-.5)*FLOOR_H;setCamera(new THREE.Vector3(h.anchor.x+12,y+3,22),new THREE.Vector3(h.anchor.x,y,0),.9);$('#enter-interior').textContent='EXPLORE 3D INTERIOR ↗';$('#room-jumps').classList.remove('visible');}else enterInterior();}
const roomTargets={living:{p:[-1.25,1.62,1.18],t:[-.35,1.35,2.25]},kitchen:{p:[-.15,1.62,-.55],t:[-.15,1.35,-2.0]},bedroom:{p:[3.05,1.62,.05],t:[2.25,1.35,-1.15]},bathroom:{p:[-2.72,1.62,-.82],t:[-3.28,1.28,-1.72]},balcony:{p:[0,1.62,2.75],t:[0,1.48,5.25]}};
const roomDisplayNames={living:'LIVING ROOM',kitchen:'KITCHEN',bedroom:'BEDROOM',bathroom:'BATHROOM',balcony:'BALCONY'};
function jumpToRoom(room){if(!selectedHome)return;const h=selectedHome;if(!roomTargets[room])return;if(!interiorHome){interiorHome=h;homes.forEach(x=>x.group.visible=x.id===h.id);floorFronts.forEach((g,i)=>g.visible=i!==h.floor-1);$('#enter-interior').textContent='RETURN TO FLOOR VIEW ↗';$('#room-jumps').classList.add('visible');$('#room-tour-bar').classList.add('show');}setInteriorLens(true);const base=BASE_Y+FLOOR_START_OFFSET+(h.floor-1)*FLOOR_H+.2,cx=h.group.position.x,cz=h.group.position.z;const r=roomTargets[room];setCamera(new THREE.Vector3(cx+r.p[0],base+r.p[1],cz+r.p[2]),new THREE.Vector3(cx+r.t[0],base+r.t[1],cz+r.t[2]),1.05);document.querySelectorAll('[data-room]').forEach(b=>b.classList.toggle('active',b.dataset.room===room));$('#room-tour-current').textContent=roomDisplayNames[room];toast(`ROOM TOUR · ${roomDisplayNames[room]}`);}
function exitRoomTour(){if(interiorHome)toggleInterior();}
$('#room-tour-exit').addEventListener('click',exitRoomTour);

// Neighbourhood destination search, clickable map pins, world labels and voice navigation.
const destinationTargets={
 mall:()=>{const a=amenityObjects.find(x=>x.key==='mall');return a?{p:a.camera,t:a.center}:null;},
 school:()=>{const a=amenityObjects.find(x=>x.key==='school');return a?{p:a.camera,t:a.center}:null;},
 airport:()=>({p:new THREE.Vector3(42,15,-50),t:new THREE.Vector3(42,5,-68)}),
 garden:()=>({p:new THREE.Vector3(32,9,-5),t:new THREE.Vector3(20,2,-12)}),
 river:()=>({p:new THREE.Vector3(0,9,-9),t:new THREE.Vector3(0,1,-34)}),
 residences:()=>({p:new THREE.Vector3(31,22,39),t:new THREE.Vector3(0,11,0)}),
 top:()=>({p:new THREE.Vector3(0,235,-8),t:new THREE.Vector3(0,0,-8)})
};
function teleportDestination(key){topViewMode=false;walkMode=false;$('#walk-mode').classList.remove('active');cameraTransitionId++;isTransitioning=false;activeDestination=key;camera.rotation.order='XYZ';const getter=destinationTargets[key];if(!getter){toast('Destination not found');return;}const dest=getter();if(!dest)return;walkMode=false;$('#walk-mode').classList.remove('active');$('#hero-copy').classList.add('hidden');selectedFloor=null;selectedHome=null;interiorHome=null;restoreHomeVisibility();floorGroups.forEach(g=>g.visible=true);$('#home-panel').classList.remove('open');$('#floor-panel').classList.remove('open');$('#floor-chip').classList.remove('show');setCamera(dest.p,dest.t,1.8);$('#scene-label-text').textContent=key==='residences'?'TQS RESIDENCES · MASTER COLLECTION':key==='river'?'TQS RIVERFRONT · PROMENADE':key==='garden'?'TQS GARDEN · LANDSCAPED RETREAT':`TQS ${key.toUpperCase()} · AMENITY EXPERIENCE`;toast(`FLYING TO ${key.toUpperCase()}`);}
const destinationAliases={
 mall:['mall','shopping','shopping mall','tqs mall','tqs shopping'],
 school:['school','education','community school','tqs school'],
 airport:['airport','terminal','flight','airport terminal','tqs airport'],
 garden:['garden','park','playground','promenade','tqs garden'],
 river:['river','riverfront','waterfront','walkway','tqs riverfront'],
 residences:['home','building','apartment','residence','residences','lofts','main entrance','tqs residences']
};
function resolveDestination(query){
 const q=query.toLowerCase().trim();
 for(const [key,aliases] of Object.entries(destinationAliases))if(aliases.some(a=>q.includes(a)))return key;
 for(const [key,aliases] of Object.entries(destinationAliases))if(aliases.some(a=>a.includes(q)&&q.length>2))return key;
 const room=Object.keys(roomTargets).find(k=>q.includes(k));
 if(room&&selectedHome){jumpToRoom(room);return 'room';}
 return null;
}
function searchDestination(query){
 const key=resolveDestination(query);
 if(key){if(key==='residences')openFloorDirectory();else teleportDestination(key);$('#voice-status').textContent=`Destination: ${key}`;return;}
 toast(`No match for “${query}”`);$('#voice-status').textContent='Try TQS Mall, TQS School, TQS Airport, Garden or River';
}
$('#destination-search').addEventListener('keydown',e=>{if(e.key==='Enter')searchDestination(e.target.value);});
$('#destination-search').addEventListener('input',e=>{const q=e.target.value.toLowerCase();document.querySelectorAll('#destination-list [data-destination]').forEach(b=>b.style.display=b.textContent.toLowerCase().includes(q)?'grid':'none');});

document.querySelectorAll('[data-destination]').forEach(b=>b.addEventListener('click',()=>b.dataset.destination==='residences'?openFloorDirectory():teleportDestination(b.dataset.destination)));
document.querySelectorAll('[data-room]').forEach(b=>b.addEventListener('click',()=>jumpToRoom(b.dataset.room)));
$('#dock-collapse').addEventListener('click',()=>{const dock=$('#destination-dock');dock.classList.toggle('collapsed');$('#dock-collapse').textContent=dock.classList.contains('collapsed')?'+':'−';});

// Voice concierge: one user activation starts a continuous session; it stays on until the user says "stop listening" or toggles the mic off.
let voiceRecognition=null,voiceActive=false,voiceRestartTimer=null;
function setVoiceStatus(message){$('#voice-status').textContent=message;}
function stopVoice(reason='Voice concierge stopped.'){
 voiceActive=false;clearTimeout(voiceRestartTimer);
 if(voiceRecognition){try{voiceRecognition.onend=null;voiceRecognition.stop();}catch(e){}voiceRecognition=null;}
 $('#destination-mic').classList.remove('listening');$('#destination-mic').setAttribute('aria-pressed','false');
 setVoiceStatus(reason);toast('VOICE CONCIERGE OFF');
}
function startVoice(){
 const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
 if(!SR){setVoiceStatus('Voice control is unavailable in this browser. Try Chrome or Edge and allow microphone access.');toast('VOICE CONTROL NOT SUPPORTED');return;}
 if(voiceActive){stopVoice('Voice concierge paused. Select the microphone to resume.');return;}
 voiceActive=true;$('#destination-mic').classList.add('listening');$('#destination-mic').setAttribute('aria-pressed','true');
 setVoiceStatus('VOICE CONCIERGE ACTIVE · English destination navigation. Say “Take me to TQS School”, “Open TQS Mall”, “Show the airport”, “Go to the garden” or “Visit the riverfront”.');
 toast('VOICE CONCIERGE ACTIVE · SPEAK ANY COMMAND');
 const listen=()=>{
  if(!voiceActive)return;
  const rec=new SR();voiceRecognition=rec;rec.lang='en-IN';rec.continuous=true;rec.interimResults=true;rec.maxAlternatives=1;
  rec.onresult=e=>{
   for(let i=e.resultIndex;i<e.results.length;i++){
    if(!e.results[i].isFinal)continue;
    const phrase=e.results[i][0].transcript.trim();if(!phrase)continue;
    $('#destination-search').value=phrase;setVoiceStatus(`HEARD: “${phrase}” · Voice concierge remains active`);
    handleVoiceCommand(phrase);
   }
  };
  rec.onerror=e=>{
   if(e.error==='not-allowed'||e.error==='service-not-allowed'){stopVoice('Microphone permission denied. Allow microphone access in browser settings, then select the mic again.');return;}
   if(e.error!=='no-speech'&&e.error!=='aborted')setVoiceStatus(`Voice recognition issue: ${e.error}. Retrying while the concierge is active…`);
  };
  rec.onend=()=>{if(voiceActive){voiceRestartTimer=setTimeout(()=>{try{listen();}catch(e){setVoiceStatus('Voice session paused. Select the mic to restart.');}},450);}};
  try{rec.start();}catch(e){voiceRestartTimer=setTimeout(()=>{if(voiceActive)listen();},800);}
 };
 listen();
}
let lastClosedSection='destination';
function normalizeVoice(raw){
 return raw.toLowerCase().normalize('NFKD').replace(/[.,!?;:]/g,' ').replace(/\s+/g,' ').trim();
}
function handleVoiceCommand(raw){
 const q=normalizeVoice(raw);
 if(/\b(stop listening|stop voice|turn off microphone|disable voice)\b/.test(q)){stopVoice('Voice concierge stopped.');return;}
 const intents=[
  ['school',['school','tqs school','education centre','education center']],
  ['mall',['mall','tqs mall','shopping mall','shopping centre','shopping center']],
  ['airport',['airport','tqs airport','terminal']],
  ['garden',['garden','tqs garden','park','playground']],
  ['river',['river','riverfront','tqs riverfront','waterfront','promenade']],
  ['residences',['residences','residence building','main building','apartment building','main entrance','home']]
 ];
 for(const [key,aliases] of intents){
  if(aliases.some(alias=>q.includes(alias))){
   if(key==='residences'){activeDestination='residences';frameBuilding();}
   else teleportDestination(key);
   return;
  }
 }
 setVoiceStatus(`Heard “${raw}”. Try “Take me to TQS School”, “Show the garden”, “Open TQS Mall”, “Visit the airport” or “Show the riverfront”. No unrelated action was triggered.`);
}
$('#destination-mic').addEventListener('click',startVoice);


const amenityLabels=[];for(const a of amenityObjects){const label=document.createElement('button');label.className='world-label';label.textContent=a.name;label.title=`Teleport to ${a.name}`;label.addEventListener('click',()=>teleportDestination(a.key));pinsLayer.appendChild(label);amenityLabels.push({element:label,anchor:a.center.clone().add(new THREE.Vector3(0,7,0))});}
const extraLabels=[{name:'TQS GARDEN & PROMENADE',key:'garden',pos:new THREE.Vector3(20,5.4,-12)},{name:'TQS RIVERFRONT WALK',key:'river',pos:new THREE.Vector3(2,3,-27)},{name:'TQS RESIDENCES',key:'residences',pos:new THREE.Vector3(0,18,6)},{name:'MAIN ENTRANCE',key:'residences',pos:new THREE.Vector3(0,3,8)}];for(const item of extraLabels){const label=document.createElement('button');label.className='world-label';label.textContent=item.name;label.addEventListener('click',()=>item.key==='residences'?openFloorDirectory():teleportDestination(item.key));pinsLayer.appendChild(label);amenityLabels.push({element:label,anchor:item.pos});}
function updateAmenityLabels(){for(const item of amenityLabels){projected.copy(item.anchor).project(camera);const visible=projected.z<1&&projected.z>-1&&projected.x>-1.1&&projected.x<1.1&&projected.y>-.95&&projected.y<1.05;item.element.style.display=visible?'block':'none';item.element.style.left=`${(projected.x*.5+.5)*innerWidth}px`;item.element.style.top=`${(-projected.y*.5+.5)*innerHeight}px`;}}

// Populate floor directory.
for(let f=FLOORS;f>=1;f--){const b=document.createElement('button');b.className='floor-row';b.dataset.floor=f;b.innerHTML=`<span class="floor-number">${String(f).padStart(2,'0')}</span><span class="floor-name">${f===8?'Penthouse level':f===1?'Garden level':'Residential level'}</span><small>04 HOMES</small><span class="floor-arrow">↗</span>`;b.addEventListener('click',()=>selectFloor(f));$('#floor-list').appendChild(b);}
$('#explore-button').addEventListener('click',()=>{document.body.classList.add('experience-started');if(interiorHome){homes.forEach(h=>h.group.visible=true);interiorHome=null;}openFloorDirectory();});
$('#open-floor-directory').addEventListener('click',()=>{document.body.classList.add('experience-started');openFloorDirectory();});
$('#close-floor').addEventListener('click',()=>frameBuilding());
$('#close-home').addEventListener('click',()=>{$('#home-panel').classList.remove('open');selectedHome=null;interiorHome=null;homes.forEach(x=>x.group.visible=true);const f=selectedFloor||1;const y=BASE_Y+FLOOR_START_OFFSET+(f-.5)*FLOOR_H;setCamera(new THREE.Vector3(27,y+4,31),new THREE.Vector3(0,y,0),.8);if(selectedFloor)$('#floor-panel').classList.add('open');});
$('#back-to-floors').addEventListener('click',()=>{$('#home-panel').classList.remove('open');selectedHome=null;interiorHome=null;restoreHomeVisibility();floorFronts.forEach((g,i)=>g.visible=i!==selectedFloor-1);$('#floor-panel').classList.add('open');});
$('#enter-interior').addEventListener('click',toggleInterior);
$('#show-all-floors').addEventListener('click',frameBuilding);

// View presets
const views={exterior:[new THREE.Vector3(31,22,39),new THREE.Vector3(0,11,0)],river:[new THREE.Vector3(3,13,-35),new THREE.Vector3(0,10,-1)],street:[new THREE.Vector3(2,5,29),new THREE.Vector3(0,9,-1)],top:[new THREE.Vector3(0,235,-8),new THREE.Vector3(0,0,-8)]};
document.querySelectorAll('.nav-pill[data-view]').forEach(b=>{b.addEventListener('click',()=>{
 document.querySelectorAll('.nav-pill[data-view]').forEach(x=>x.classList.remove('active'));b.classList.add('active');activeView=b.dataset.view;
 if(activeView==='top'){enterLockedTopView();$('#scene-label-text').textContent='TQS MASTERPLAN · LOCKED TOP VIEW';return;}
 topViewMode=false;camera.rotation.order='XYZ';camera.up.set(0,1,0);walkMode=false;activeDestination=activeView==='river'?'river':'residences';$('#walk-mode').classList.remove('active');
 $('#scene-label-text').textContent=activeView==='exterior'?'TQS RESIDENCES · EXTERIOR VIEW':activeView==='river'?'TQS RIVERFRONT · RIVER VIEW':'TQS ARRIVAL · STREET LEVEL';
 if(selectedFloor)frameBuilding();setCamera(...views[activeView],1.8);
 });});

// Orbit / zoom controls (native pointer interaction; no dependency on OrbitControls).
renderer.domElement.addEventListener('pointerdown',e=>{pointerDown={x:e.clientX,y:e.clientY};dragging=false;});
renderer.domElement.addEventListener('pointermove',e=>{if(pointerDown&&e.buttons===1){const dx=e.clientX-pointerDown.x,dy=e.clientY-pointerDown.y;if(Math.abs(dx)+Math.abs(dy)>3)dragging=true;if(!isTransitioning){if(topViewMode){topYaw-=dx*lookSensitivity*1.8;updateLockedTopView();}else if(walkMode){camera.rotation.order='YXZ';camera.rotation.y-=dx*lookSensitivity*1.6;camera.rotation.x=THREE.MathUtils.clamp(camera.rotation.x-dy*lookSensitivity*1.2,-1.15,1.15);}else{orbitYaw-=dx*lookSensitivity;orbitPitch=THREE.MathUtils.clamp(orbitPitch+dy*lookSensitivity*.75,-.05,1.25);updateOrbit();}}pointerDown={x:e.clientX,y:e.clientY};}});
renderer.domElement.addEventListener('pointerup',e=>{if(!dragging&&!walkMode&&!walkthrough&&!topViewMode){pointer.x=(e.clientX/innerWidth)*2-1;pointer.y=-(e.clientY/innerHeight)*2+1;raycaster.setFromCamera(pointer,camera);const hits=raycaster.intersectObjects(apartmentMeshes,true);const amenityHits=raycaster.intersectObjects(amenityObjects.map(a=>a.group),true);if(amenityHits.length&&(!hits.length||amenityHits[0].distance<hits[0].distance)){const name=amenityHits[0].object.userData.amenityName;const key=amenityObjects.find(a=>a.name===name)?.key;if(key)teleportDestination(key);}else if(hits.length&&activeDestination==='residences'){const id=hits[0].object.userData.homeId;const h=homes.find(x=>x.id===id);if(h&&selectedFloor===h.floor)openHome(h);}}pointerDown=null;});
renderer.domElement.addEventListener('wheel',e=>{
 if(topViewMode){
  e.preventDefault();topHeight=THREE.MathUtils.clamp(topHeight+e.deltaY*.12,90,310);updateLockedTopView();
 }else if(walkMode){
  e.preventDefault();
  const dir=new THREE.Vector3();camera.getWorldDirection(dir);
  const oldPosition=camera.position.clone();camera.position.addScaledVector(dir,e.deltaY*.012);
  const b=destinationWalkBounds[activeDestination]||destinationWalkBounds.residences;
  camera.position.x=THREE.MathUtils.clamp(camera.position.x,b.minX,b.maxX);
  camera.position.z=THREE.MathUtils.clamp(camera.position.z,b.minZ,b.maxZ);
  if(isWalkPositionBlocked(camera.position.x,camera.position.z))camera.position.copy(oldPosition);
  orbitTarget.copy(camera.position).add(dir.multiplyScalar(8));
 }else{
  orbitRadius=THREE.MathUtils.clamp(orbitRadius+e.deltaY*.012,interiorHome?2.2:16,interiorHome?4.8:85);updateOrbit();
 }
},{passive:false});
function updateOrbit(){
 if(isTransitioning||topViewMode)return;
 // Keep the live orbit pivot. A destination is only the initial camera position;
 // after teleporting, mouse orbit must follow the user's current pivot instead.
 let target;
 if(selectedFloor)target=new THREE.Vector3(0,BASE_Y+FLOOR_START_OFFSET+(selectedFloor-.5)*FLOOR_H,0);
 else target=orbitTarget.clone();
 const pos=new THREE.Vector3(target.x+Math.sin(orbitYaw)*orbitRadius*Math.cos(orbitPitch),target.y+Math.sin(orbitPitch)*orbitRadius,target.z+Math.cos(orbitYaw)*orbitRadius*Math.cos(orbitPitch));
 camera.position.copy(pos);camera.up.set(0,1,0);camera.lookAt(target);orbitTarget.copy(target);
}


function updateLockedTopView(){
 if(!topViewMode)return;
 camera.position.set(topTarget.x,topHeight,topTarget.z);
 camera.up.set(Math.sin(topYaw),0,Math.cos(topYaw));
 camera.lookAt(topTarget.x,0,topTarget.z);
}
function enterLockedTopView(){
 topViewMode=true;walkMode=false;interiorHome=null;selectedFloor=null;selectedHome=null;
 activeDestination='residences';cameraTransitionId++;isTransitioning=false;
 restoreHomeVisibility();floorGroups.forEach(g=>g.visible=true);
 $('#walk-mode').classList.remove('active');$('#floor-panel').classList.remove('open');$('#home-panel').classList.remove('open');
 $('#hero-copy').classList.add('hidden');$('#floor-chip').classList.remove('show');
 topTarget.set(0,0,-8);topHeight=235;topYaw=0;updateLockedTopView();
}

// Lightweight first-person movement while an apartment is isolated.
const movementKeys={};
const destinationWalkBounds={
 mall:{minX:-85,maxX:85,minZ:-110,maxZ:80},
 school:{minX:-85,maxX:85,minZ:-110,maxZ:80},
 airport:{minX:-85,maxX:85,minZ:-110,maxZ:80},
 garden:{minX:-85,maxX:85,minZ:-110,maxZ:80},
 river:{minX:-85,maxX:85,minZ:-110,maxZ:80},
 security:{minX:-85,maxX:85,minZ:-110,maxZ:80},
 atm:{minX:-85,maxX:85,minZ:-110,maxZ:80},
 bridge:{minX:-85,maxX:85,minZ:-110,maxZ:80},
 residences:{minX:-85,maxX:85,minZ:-110,maxZ:80}
};
addEventListener('keydown',e=>{
 const key=e.key.toLowerCase();
 const moveKeys=['w','a','s','d','arrowup','arrowdown','arrowleft','arrowright','q','e'];
 const typing=e.target instanceof HTMLElement && (e.target.isContentEditable||['INPUT','TEXTAREA','SELECT'].includes(e.target.tagName));
 if(typing)return;
 if(moveKeys.includes(key)){
  movementKeys[key]=true;
  if(interiorHome||walkMode||topViewMode||(!interiorHome&&!walkMode&&!topViewMode))e.preventDefault();
 }else if(key==='shift')movementKeys.shift=true;
});
addEventListener('keyup',e=>{movementKeys[e.key.toLowerCase()]=false;});
function moveInsideHome(dt){
 if(isTransitioning)return;
 const forward=(movementKeys.w||movementKeys.arrowup?1:0)-(movementKeys.s||movementKeys.arrowdown?1:0);
 const side=(movementKeys.d||movementKeys.arrowright?1:0)-(movementKeys.a||movementKeys.arrowleft?1:0);
 const verticalInput=(movementKeys.e?1:0)-(movementKeys.q?1:0);
 if(!forward&&!side&&!verticalInput)return;
 if(topViewMode){
  const pan=walkSpeed*dt*2.2;
  topTarget.x+=side*pan;topTarget.z-=forward*pan;
  topTarget.x=THREE.MathUtils.clamp(topTarget.x,-58,58);topTarget.z=THREE.MathUtils.clamp(topTarget.z,-76,66);
  updateLockedTopView();return;
 }
 // Exterior free-flight: translate the orbit camera and its target together, keeping the camera airborne.
 if(!walkMode&&!interiorHome&&!topViewMode){
  const view=new THREE.Vector3();camera.getWorldDirection(view).normalize();
  const right=new THREE.Vector3().crossVectors(view,camera.up).normalize();
  const vertical=(movementKeys.e?1:0)-(movementKeys.q?1:0);
  const sprint=movementKeys.shift?2.25:1;
  const speed=Math.max(5.5,walkSpeed*3.2)*sprint;
  const delta=view.multiplyScalar(forward*dt*speed)
   .add(right.multiplyScalar(side*dt*speed))
   .add(new THREE.Vector3(0,vertical*dt*speed,0));
  // Apply the movement, then keep the camera inside the TQS world perimeter.
  const previousPosition=camera.position.clone();
  camera.position.add(delta);
  camera.position.x=THREE.MathUtils.clamp(camera.position.x,TQS_WORLD_LIMITS.minX,TQS_WORLD_LIMITS.maxX);
  camera.position.z=THREE.MathUtils.clamp(camera.position.z,TQS_WORLD_LIMITS.minZ,TQS_WORLD_LIMITS.maxZ);
  camera.position.y=THREE.MathUtils.clamp(camera.position.y,1.5,95);

  // Move the orbit pivot only by the distance the camera was actually allowed to travel.
  const actualMovement=camera.position.clone().sub(previousPosition);
  orbitTarget.add(actualMovement);
  orbitTarget.y=THREE.MathUtils.clamp(orbitTarget.y,0,95);
  return;
 }
 const view=new THREE.Vector3();camera.getWorldDirection(view);view.y=0;view.normalize();
 const right=new THREE.Vector3().crossVectors(view,new THREE.Vector3(0,1,0)).normalize();
 const sprint=movementKeys.shift?1.75:1;const stride=walkSpeed*sprint;const delta=view.multiplyScalar(forward*dt*stride).add(right.multiplyScalar(side*dt*stride));
 const h=interiorHome,cx=h?h.group.position.x:0,cz=h?h.group.position.z:0;
 const oldX=camera.position.x,oldZ=camera.position.z;
 if(walkMode){
  const b=destinationWalkBounds[activeDestination]||destinationWalkBounds.residences;
  let nextX=THREE.MathUtils.clamp(oldX+delta.x,b.minX,b.maxX);
  let nextZ=THREE.MathUtils.clamp(oldZ+delta.z,b.minZ,b.maxZ);
  if(isWalkPositionBlocked(nextX,nextZ)){
   const canX=!isWalkPositionBlocked(nextX,oldZ);

   const canZ=!isWalkPositionBlocked(oldX,nextZ);
   if(canX)nextZ=oldZ;
   else if(canZ)nextX=oldX;
   else{nextX=oldX;nextZ=oldZ;}
  }
  camera.position.x=nextX;camera.position.z=nextZ;
 }else{
  camera.position.x=THREE.MathUtils.clamp(oldX+delta.x,cx-3.82,cx+3.82);
  camera.position.z=THREE.MathUtils.clamp(oldZ+delta.z,cz-2.02,cz+2.02);
 }
 camera.position.y=walkMode?1.72:camera.position.y;
 orbitTarget.x+=camera.position.x-oldX;orbitTarget.z+=camera.position.z-oldZ;
 if(!walkMode)camera.lookAt(orbitTarget);
}
function enterWalkMode(){topViewMode=false;cameraTransitionId++;isTransitioning=false;walkMode=!walkMode;interiorHome=null;selectedFloor=null;selectedHome=null;restoreHomeVisibility();floorGroups.forEach(g=>g.visible=true);$('#home-panel').classList.remove('open');$('#floor-panel').classList.remove('open');$('#floor-chip').classList.remove('show');$('#hero-copy').classList.toggle('hidden',walkMode);$('#walk-mode').classList.toggle('active',walkMode);if(walkMode){
  if(activeDestination==='airport')camera.position.set(42,1.72,-56);
  else if(activeDestination==='school')camera.position.set(-33,1.72,25);
  else if(activeDestination==='mall')camera.position.set(31,1.72,29);
  else if(activeDestination==='garden')camera.position.set(20,1.72,-3);
  else if(activeDestination==='river')camera.position.set(0,1.72,-8);
  else camera.position.set(0,1.72,24);
  const destination=destinationTargets[activeDestination]?.();
  const aim=destination?.t||new THREE.Vector3(0,1.72,0);
  camera.up.set(0,1,0);camera.rotation.order='YXZ';camera.rotation.set(0,0,0);camera.lookAt(new THREE.Vector3(aim.x,1.72,aim.z));
  const dir=new THREE.Vector3();camera.getWorldDirection(dir);dir.y=0;dir.normalize();orbitTarget.copy(camera.position).add(dir.multiplyScalar(8));
  toast(`WALK MODE · EXPLORING TQS ${activeDestination.toUpperCase()}`);
 }else{
  camera.rotation.order='XYZ';camera.up.set(0,1,0);
  const getter=destinationTargets[activeDestination];const dest=getter&&getter();
  if(dest)setCamera(dest.p,dest.t,1.2);else frameBuilding();
 }}

// Guided 360° TQS experience — curated views only, no fake cursor or irrelevant UI actions.
let walkthrough=false,walkStart=0,tourDuration=42;
const tourStops=[
 {p:new THREE.Vector3(29,17,35),t:new THREE.Vector3(0,11,0),label:'TQS RESIDENCES · HERO EXTERIOR'},
 {p:new THREE.Vector3(17,12,24),t:new THREE.Vector3(0,12,0),label:'RESIDENCES · FACADE & BALCONIES'},
 {p:new THREE.Vector3(31,8,34),t:new THREE.Vector3(31,4,19),label:'TQS MALL · MAIN ENTRANCE'},
 {p:new THREE.Vector3(-33,8,29),t:new THREE.Vector3(-33,4,15),label:'TQS SCHOOL · FRONT APPROACH'},
 {p:new THREE.Vector3(32,9,-3),t:new THREE.Vector3(20,2,-12),label:'TQS GARDEN · LANDSCAPED RETREAT'},
 {p:new THREE.Vector3(0,10,-8),t:new THREE.Vector3(0,1,-34),label:'TQS RIVERFRONT · WATERFRONT'},
 {p:new THREE.Vector3(42,15,-50),t:new THREE.Vector3(42,5,-68),label:'TQS AIRPORT · TERMINAL FRONT'}
];
function startWalkthrough(){
 if(walkthrough)return;
 cameraTransitionId++;isTransitioning=false;
 walkMode=false;interiorHome=null;selectedHome=null;selectedFloor=null;restoreHomeVisibility();floorGroups.forEach(g=>g.visible=true);
 $('#floor-panel').classList.remove('open');$('#home-panel').classList.remove('open');$('#room-tour-bar').classList.remove('show');$('#movement-settings').classList.remove('open');
 $('#hero-copy').classList.add('hidden');$('#destination-dock').classList.add('collapsed');$('#dock-collapse').textContent='+';$('#tour-button').classList.add('active');
 document.body.classList.add('tour-mode');
 walkthrough=true;walkStart=performance.now();$('#walkthrough-indicator').classList.add('show');
 toast('TQS 360° EXPERIENCE · PRESS ESC OR EXIT TO CLOSE');
}
function stopWalkthrough(){
 if(!walkthrough)return;
 walkthrough=false;document.body.classList.remove('tour-mode');
 $('#tour-button').classList.remove('active');$('#walkthrough-indicator').classList.remove('show');$('#fake-cursor').classList.remove('show');
 $('#destination-dock').classList.remove('collapsed');$('#dock-collapse').textContent='−';
 walkMode=false;$('#walk-mode').classList.remove('active');
 frameBuilding();
}
$('#tour-button').addEventListener('click',()=>walkthrough?stopWalkthrough():startWalkthrough());
$('#tour-exit-button').addEventListener('click',stopWalkthrough);
function updateWalkthrough(now){
 if(!walkthrough)return;
 const elapsed=(now-walkStart)/1000;
 if(elapsed>=tourDuration){stopWalkthrough();return;}
 const segmentDuration=tourDuration/tourStops.length;
 const index=Math.min(tourStops.length-1,Math.floor(elapsed/segmentDuration));
 const local=(elapsed-index*segmentDuration)/segmentDuration;
 const current=tourStops[index],previous=index?tourStops[index-1]:current;
 const transition=Math.min(1,local/.28),ease=transition*transition*(3-2*transition);
 const target=previous.t.clone().lerp(current.t,ease);
 const incoming=previous.p.clone().lerp(current.p,ease);
 const offset=incoming.clone().sub(target);
 const orbit=(Math.max(0,local-.28)/.72)*.34;
 const c=Math.cos(orbit),s=Math.sin(orbit);
 camera.position.set(target.x+offset.x*c-offset.z*s,incoming.y,target.z+offset.x*s+offset.z*c);
 camera.up.set(0,1,0);camera.lookAt(target);
 $('#scene-label-text').textContent=current.label;
}
// Pins track their 3D anchors and are only shown in the selected floor view.
const projected=new THREE.Vector3();function updatePins(){if(!selectedFloor||selectedHome)return;for(const h of homes){if(h.floor!==selectedFloor)continue;projected.copy(h.anchor).project(camera);const x=(projected.x*.5+.5)*innerWidth,y=(-projected.y*.5+.5)*innerHeight;h.pin.style.left=`${x}px`;h.pin.style.top=`${y}px`;h.pin.style.visibility=projected.z<1?'visible':'hidden';}}

// Low-amplitude water displacement: no road-like grid or terrain showing through.
function animateRiver(now){
 const pos=river.geometry.attributes.position;
 for(let i=0;i<pos.count;i++){
  const x=pos.getX(i),z=pos.getY(i);
  pos.setZ(i,Math.sin(x*.12+now*.00055)*.035+Math.sin(z*.42-now*.00034)*.018);
 }
 pos.needsUpdate=true;
 if(Math.floor(now/80)!==Math.floor((now-16)/80))river.geometry.computeVertexNormals();
}
// Small flock of birds flying naturally above the river and airport approach.
const birdFlock=[];
const birdMaterial=mat(0x202a2d,.9,.02);
for(let i=0;i<8;i++){
 const bird=new THREE.Group();
 const body=new THREE.Mesh(new THREE.SphereGeometry(.15,10,8),birdMaterial);
 body.scale.set(1.3,.45,.62);bird.add(body);
 const leftWing=new THREE.Group(),rightWing=new THREE.Group();
 leftWing.position.set(-.12,.025,0);rightWing.position.set(.12,.025,0);
 const leftMesh=new THREE.Mesh(new THREE.SphereGeometry(.23,8,6),birdMaterial);
 leftMesh.scale.set(1,.12,.42);leftMesh.position.x=-.18;
 const rightMesh=new THREE.Mesh(new THREE.SphereGeometry(.23,8,6),birdMaterial);
 rightMesh.scale.set(1,.12,.42);rightMesh.position.x=.18;
 leftWing.add(leftMesh);rightWing.add(rightMesh);bird.add(leftWing,rightWing);
 bird.position.set(-34+(i%4)*9,23+Math.floor(i/4)*2.2,-30+(i%3)*4);
 bird.userData={originX:bird.position.x,originY:bird.position.y,originZ:bird.position.z,phase:i*.85,speed:.7+i*.045,leftWing,rightWing};
 root.add(bird);birdFlock.push(bird);
}

// =====================================================
// THAT QUIET STUDIO - PREMIUM DOUBLE SIDED BILLBOARD
// Front: Black & Gold TQS Noir
// Back: White TQS Logo
// =====================================================

function createTQSBillboard() {

  // Updated position and orientation
  const BILLBOARD_X = -50;
  const BILLBOARD_Z = 17;

  const billboard = new THREE.Group();
  billboard.position.set(BILLBOARD_X, 0, BILLBOARD_Z);
  billboard.rotation.y = -Math.PI / 2;
  root.add(billboard);

  // Dimensions
  const boardWidth = 18;
  const boardHeight = 6;
  const boardY = 10;

  // Materials
  const goldFrame = mat(0xc49b60, .3, .8);
  const darkFrame = mat(0x11191d, .32, .65);
  const baseMaterial = mat(0x777c76, .85);

  // Raised foundation
  box(
    billboard,
    20, .45, 3,
    baseMaterial,
    0, .225, 0
  );

  // Premium metallic base trim
  box(
    billboard,
    20.2, .12, 3.1,
    goldFrame,
    0, .48, 0
  );

  // Two supporting pillars
  for (const x of [-7.3, 7.3]) {

    // Main support
    cylinder(
      billboard,
      .22, .28, 9.5,
      darkFrame,
      x, 5.35, 0,
      16
    );

    // Gold detailing
    cylinder(
      billboard,
      .27, .27, .16,
      goldFrame,
      x, 9.8, 0,
      16
    );

    // Pillar foundation
    box(
      billboard,
      .85, .65, .85,
      darkFrame,
      x, .82, 0
    );
  }

  // Main billboard frame
  box(
    billboard,
    boardWidth + .55,
    boardHeight + .55,
    .42,
    darkFrame,
    0, boardY, 0
  );

  // Metallic outer border
  box(
    billboard,
    boardWidth + .7,
    .12,
    .48,
    goldFrame,
    0, boardY + boardHeight / 2 + .29, 0
  );

  box(
    billboard,
    boardWidth + .7,
    .12,
    .48,
    goldFrame,
    0, boardY - boardHeight / 2 - .29, 0
  );

  // Load original TQS banner artwork
  const noirTexture = textureLoader.load(
  '/assets/polyhaven/tqs-banners/tqs white.png'
);

const whiteTexture = textureLoader.load(
  '/assets/polyhaven/tqs-banners/tqs.png'
);

  noirTexture.colorSpace = THREE.SRGBColorSpace;
  whiteTexture.colorSpace = THREE.SRGBColorSpace;

  noirTexture.anisotropy = renderer.capabilities.getMaxAnisotropy();
  whiteTexture.anisotropy = renderer.capabilities.getMaxAnisotropy();

  // Front artwork
  const noirFace = new THREE.Mesh(
    new THREE.PlaneGeometry(boardWidth, boardHeight),
    new THREE.MeshBasicMaterial({
      map: noirTexture,
      side: THREE.DoubleSide,
      toneMapped: false
    })
  );

  noirFace.position.set(0, boardY, -.235);
  noirFace.rotation.y = Math.PI;
  billboard.add(noirFace);

  // Back artwork - white TQS logo
  const whiteFace = new THREE.Mesh(
    new THREE.PlaneGeometry(boardWidth, boardHeight),
    new THREE.MeshBasicMaterial({
      map: whiteTexture,
      side: THREE.DoubleSide,
      toneMapped: false
    })
  );

  whiteFace.position.set(0, boardY, .235);
  billboard.add(whiteFace);

  // Premium top lighting
  for (const x of [-6, 0, 6]) {

    const spotlight = new THREE.SpotLight(
      0xffd49a,
      35,
      15,
      Math.PI / 4,
      .6,
      1
    );

    spotlight.position.set(
      x,
      boardY + boardHeight / 2 + .8,
      -1
    );

    spotlight.target.position.set(
      x,
      boardY,
      -1
    );

    billboard.add(spotlight);
    billboard.add(spotlight.target);
  }

  // Keep billboard out of walking paths
  addWorldCollider(
    BILLBOARD_X,
    BILLBOARD_Z,
    3,
    20,
    .4
  );

  return billboard;
}

// Create TQS billboard
createTQSBillboard();

// =====================================================
// TQS WORLD MOVEMENT BOUNDARIES
// Invisible limits for player and camera movement
// =====================================================

const TQS_WORLD_LIMITS = {
  minX: -88,
  maxX: 88,
  minZ: -116,
  maxZ: 100
};

function clampTQSCameraPosition() {

  camera.position.x = THREE.MathUtils.clamp(
    camera.position.x,
    TQS_WORLD_LIMITS.minX,
    TQS_WORLD_LIMITS.maxX
  );

  camera.position.z = THREE.MathUtils.clamp(
    camera.position.z,
    TQS_WORLD_LIMITS.minZ,
    TQS_WORLD_LIMITS.maxZ
  );
}
clampTQSCameraPosition();

renderer.render(scene, camera);

// Animation loop
const clock=new THREE.Clock();function updateCars(dt){
 const roadLength=98,halfRoad=49,minGap=6.4;
 for(const car of carObjects){
  const u=car.userData,dir=u.dir;
  let next=car.position.x+dir*u.speed*dt;
  if(next>halfRoad)next=-halfRoad+(next-halfRoad);
  if(next<-halfRoad)next=halfRoad-( -halfRoad-next);
  let blocked=false;
  for(const other of carObjects){
   if(other===car||Math.abs(other.userData.baseZ-u.baseZ)>.15)continue;
   const gap=dir>0
    ?((other.position.x-next+roadLength)%roadLength)
    :((next-other.position.x+roadLength)%roadLength);
   if(gap>0.15&&gap<minGap){blocked=true;break;}
  }
  if(!blocked)car.position.x=next;
 }
}
function animate(now){requestAnimationFrame(animate);const dt=Math.min(clock.getDelta(),.04);moveInsideHome(dt);animateRain(dt);animateRiver(now);cloudGroup.position.x=Math.sin(now*.000025)*7;cloudVolumes.forEach(m=>m.material.uniforms.uTime.value=now*.001);updateCars(dt);for(const person of pedestrianObjects){const u=person.userData;u.phase+=dt*u.speed*5;person.position.x=u.originX+Math.sin(u.phase*.22)*2.8;person.position.z=u.originZ+Math.sin(u.phase*.12)*.65;u.limbs.forEach((limb,i)=>{limb.rotation.x=Math.sin(u.phase+(i%2)*Math.PI)*.38;});}for(const pet of petObjects){const u=pet.userData;u.phase+=dt*u.speed;pet.position.x+=Math.sin(u.phase)*dt*.45;pet.position.z+=Math.cos(u.phase*.7)*dt*.32;u.tail.rotation.z=Math.sin(u.phase*2)*.32;}if(airplane){airplane.position.x+=dt*9;if(airplane.position.x>65)airplane.position.x=-65;airplane.position.y=34+Math.sin(now*.0005)*1.4;}
 for(const bird of birdFlock){const u=bird.userData;const t=now*.00024*u.speed+u.phase;bird.position.x=u.originX+Math.sin(t)*8;bird.position.y=u.originY+Math.sin(t*2.0)*1.0;bird.position.z=u.originZ+Math.cos(t*.8)*4;bird.rotation.y=Math.sin(t)*.2;const flap=Math.sin(now*.008+u.phase)*.5;u.leftWing.rotation.z=flap;u.rightWing.rotation.z=-flap;}
 river.material.roughness=.18+Math.sin(now*.0004)*.035;updateWalkthrough(now);updatePins();updateAmenityLabels();renderer.render(scene,camera);}requestAnimationFrame(animate);

// Responsive resize
addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);renderer.setPixelRatio(Math.min(devicePixelRatio,1.8));});
$('#sound-toggle').addEventListener('click',()=>toast('Ambient sound is not enabled in this free prototype.'));
// Full-screen presentation mode hides all interface chrome; Escape exits cleanly.
const fullScreenButton=$('#fullscreen-toggle');
async function enterFocusMode(){
 try{
  if(!document.fullscreenElement)await document.documentElement.requestFullscreen();
  else await document.exitFullscreen();
 }catch(err){toast('Full screen is unavailable in this browser.');}
}
fullScreenButton.addEventListener('click',enterFocusMode);
document.addEventListener('fullscreenchange',()=>{
 const active=!!document.fullscreenElement;
 document.body.classList.toggle('focus-mode',active);
 fullScreenButton.textContent=active?'⤢':'⛶';
 fullScreenButton.title=active?'Exit full screen':'Enter full screen';
});
addEventListener('keydown',e=>{
 if(e.key==='Escape'&&walkthrough){stopWalkthrough();return;}
 if(e.key==='Escape'&&document.fullscreenElement){document.exitFullscreen?.();}
});

$('#mode-toggle').addEventListener('click',()=>setLightingMode(lightingMode==='day'?'night':'day'));
$('#time-of-day').addEventListener('input',e=>setTime(e.target.value));
$('#walk-mode').addEventListener('click',enterWalkMode);
$('#weather-select').addEventListener('change',e=>setWeather(e.target.value));
$('#settings-button').addEventListener('click',()=>$('#movement-settings').classList.toggle('open'));
$('#settings-close').addEventListener('click',()=>$('#movement-settings').classList.remove('open'));
$('#look-sensitivity').addEventListener('input',e=>{lookSensitivity=Number(e.target.value);$('#sensitivity-value').textContent=lookSensitivity.toFixed(3);});
$('#walk-speed').addEventListener('input',e=>{walkSpeed=Number(e.target.value);$('#speed-value').textContent=walkSpeed.toFixed(1);});

function toast(message){$('#toast').textContent=message;$('#toast').classList.add('show');setTimeout(()=>$('#toast').classList.remove('show'),2200);}

// Initial camera and loader
camera.lookAt(orbitTarget);applyEnvironment();setTimeout(()=>$('#loading-screen').classList.add('done'),8000);
