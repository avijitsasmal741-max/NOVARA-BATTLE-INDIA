import { useEffect, useRef, useState, type PointerEvent } from 'react';
import * as THREE from 'three';
import { Play, Users, ShoppingBag, Trophy, Settings, User, Map as MapIcon, ChevronLeft, RotateCw, Crosshair, Shield, Zap, Package } from 'lucide-react';

type GameProps = { onExit: () => void; mode: string; team: string };
function Scene({ onExit, mode, team }: GameProps) {
  const host = useRef<HTMLDivElement>(null);
  const input = useRef({ x: 0, y: 0, yaw: 0, jump: false, crouch: false, aim: false, fire: false, reload: false });
  const [score, setScore] = useState(0);
  const [stamina, setStamina] = useState(100);
  const [hitFlash, setHitFlash] = useState(false);
  const [jumping, setJumping] = useState(false);
  const [crouching, setCrouching] = useState(false);
  const [aiming, setAiming] = useState(false);
  const [ammo, setAmmo] = useState(12);
  const [reloading, setReloading] = useState(false);
  const [landscapeTip, setLandscapeTip] = useState(false);
  const [fullscreen, setFullscreen] = useState(false);
  const [heading, setHeading] = useState('N');
  const [stickOffset, setStickOffset] = useState({x:0,y:0});
  const joyOrigin = useRef<{x:number;y:number}|null>(null);
  const lookOrigin = useRef<{x:number;y:number}|null>(null);

  useEffect(() => {
    if (!host.current) return;
    const el = host.current;
    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#9ab9c7');
    scene.fog = new THREE.Fog('#9ab9c7', 55, 190);
    const camera = new THREE.PerspectiveCamera(65, el.clientWidth / el.clientHeight, .1, 450);
    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, window.innerWidth < 800 ? 1.2 : 1.5));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.setSize(el.clientWidth, el.clientHeight);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    el.appendChild(renderer.domElement);
    scene.add(new THREE.HemisphereLight(0xdceeff, 0x43543a, 2.1));
    const sun = new THREE.DirectionalLight(0xfff0d6, 2.4); sun.position.set(30, 55, 20); sun.castShadow = true; scene.add(sun);
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(260,260), new THREE.MeshStandardMaterial({color:0x567b4c,roughness:1}));
    ground.rotation.x=-Math.PI/2; ground.receiveShadow=true; scene.add(ground);
    // Dirt paths and arena landmarks
    const path = new THREE.Mesh(new THREE.PlaneGeometry(13,150), new THREE.MeshStandardMaterial({color:0x9c8968,roughness:1})); path.rotation.x=-Math.PI/2; path.position.set(0,.025,-12); scene.add(path);
    const safeRing = new THREE.Mesh(new THREE.TorusGeometry(37,.22,8,120), new THREE.MeshBasicMaterial({color:0x4be8ff,transparent:true,opacity:.8})); safeRing.rotation.x=Math.PI/2; safeRing.position.y=.16; scene.add(safeRing);
    const colliders: Array<{x:number;z:number;radius:number}> = [];
    // Meshes used to keep the follow camera from clipping through scenery.
    const cameraBlockers: THREE.Object3D[] = [];
    const matTree = new THREE.MeshStandardMaterial({color:0x326a3c,roughness:1});
    const trunkMat = new THREE.MeshStandardMaterial({color:0x62452e});
    for(let i=0;i<52;i++){
      const x=(Math.random()-.5)*180,z=(Math.random()-.5)*180;
      if(Math.abs(x)<10 && Math.abs(z)<25) continue;
      const trunk=new THREE.Mesh(new THREE.CylinderGeometry(.22,.38,3.4,7),trunkMat); trunk.position.set(x,1.7,z); trunk.castShadow=true; scene.add(trunk); cameraBlockers.push(trunk); colliders.push({x,z,radius:1.05});
      const crown=new THREE.Mesh(new THREE.ConeGeometry(2.4,5.5,7),matTree); crown.position.set(x,5.6,z); crown.castShadow=true; scene.add(crown);
    }
    const buildingMat=new THREE.MeshStandardMaterial({color:0x9c9788,roughness:.9});
    for(let i=0;i<18;i++){
      const w=4+Math.random()*5,d=4+Math.random()*5,h=2.5+Math.random()*4;
      const bx=(Math.random()-.5)*110,bz=(Math.random()-.5)*110;
      const b=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),buildingMat); b.position.set(bx,h/2,bz); b.castShadow=true;b.receiveShadow=true;scene.add(b); cameraBlockers.push(b); colliders.push({x:bx,z:bz,radius:Math.max(w,d)*.62+0.8});
    }
    // Indian-inspired village edge: small plaster homes, shaded verandas and a raised water tank.
    // These are original environment props, not real-world tactical landmarks.
    const homeWall=new THREE.MeshStandardMaterial({color:0xc9ad83,roughness:.95});
    const homeTrim=new THREE.MeshStandardMaterial({color:0x76543a,roughness:.9});
    const roofMat=new THREE.MeshStandardMaterial({color:0x8c4936,roughness:1});
    const verandaMat=new THREE.MeshStandardMaterial({color:0x9b805e,roughness:1});
    const villageHomes=[[-23,-31],[-31,-48],[24,-42],[34,-23],[-35,18],[29,31]];
    villageHomes.forEach(([hx,hz],index)=>{
      const width=index%2?6.2:7.2, depth=index%2?5.4:6.1, height=2.8;
      const home=new THREE.Group();
      const walls=new THREE.Mesh(new THREE.BoxGeometry(width,height,depth),homeWall); walls.position.y=height/2; walls.castShadow=true; walls.receiveShadow=true; home.add(walls);
      const roof=new THREE.Mesh(new THREE.ConeGeometry(width*.78,1.65,4),roofMat); roof.rotation.y=Math.PI/4; roof.position.y=height+.72; roof.castShadow=true; home.add(roof);
      const door=new THREE.Mesh(new THREE.BoxGeometry(.95,1.85,.12),homeTrim); door.position.set(0,.93,-depth/2-.07); home.add(door);
      const shade=new THREE.Mesh(new THREE.BoxGeometry(width+.8,.16,1.35),verandaMat); shade.position.set(0,2.25,-depth/2-.58); shade.castShadow=true; home.add(shade);
      for(const postX of [-width*.38,width*.38]){const post=new THREE.Mesh(new THREE.CylinderGeometry(.075,.09,2.2,6),homeTrim);post.position.set(postX,1.1,-depth/2-.95);home.add(post)}
      home.position.set(hx,0,hz); scene.add(home); cameraBlockers.push(walls); cameraBlockers.push(roof); colliders.push({x:hx,z:hz,radius:Math.max(width,depth)*.7});
    });
    const tankGroup=new THREE.Group();
    const tankLegMat=new THREE.MeshStandardMaterial({color:0x596b70,metalness:.35,roughness:.65});
    for(const tx of [-1.5,1.5]) for(const tz of [-1.5,1.5]){const leg=new THREE.Mesh(new THREE.CylinderGeometry(.12,.16,5.2,8),tankLegMat);leg.position.set(tx,2.6,tz);leg.castShadow=true;tankGroup.add(leg)}
    const tank=new THREE.Mesh(new THREE.CylinderGeometry(2.15,2.15,2.1,16),new THREE.MeshStandardMaterial({color:0x4e8b9a,metalness:.25,roughness:.45}));tank.position.y=5.4;tank.castShadow=true;tankGroup.add(tank);
    const tankTop=new THREE.Mesh(new THREE.ConeGeometry(2.2,.7,16),new THREE.MeshStandardMaterial({color:0x647f83,metalness:.25,roughness:.5}));tankTop.position.y=6.8;tankGroup.add(tankTop);
    tankGroup.position.set(43,0,-55);scene.add(tankGroup);cameraBlockers.push(tank);colliders.push({x:43,z:-55,radius:3.1});
    // Player model with torso, head, arms and legs
    const avatar=new THREE.Group();
    const suit=new THREE.MeshStandardMaterial({color:0x172d45,roughness:.65});
    const armor=new THREE.MeshStandardMaterial({color:0x263f59,metalness:.35,roughness:.48});
    const accent=new THREE.MeshStandardMaterial({color:0x22bfff,metalness:.45,roughness:.35,emissive:0x06334a});
    const dark=new THREE.MeshStandardMaterial({color:0x0b1723,roughness:.8});
    const skin=new THREE.MeshStandardMaterial({color:0xc68e68,roughness:.8});
    const torso=new THREE.Mesh(new THREE.CapsuleGeometry(.48,.8,5,10),suit); torso.position.y=1.45; torso.castShadow=true; avatar.add(torso);
    const head=new THREE.Mesh(new THREE.SphereGeometry(.32,18,14),skin); head.position.y=2.35; head.castShadow=true; avatar.add(head);
    const helmet=new THREE.Mesh(new THREE.SphereGeometry(.355,18,12,0,Math.PI*2,0,Math.PI*.58),armor); helmet.position.y=2.43; helmet.castShadow=true; avatar.add(helmet);
    const visor=new THREE.Mesh(new THREE.BoxGeometry(.43,.105,.09),accent); visor.position.set(0,2.39,-.285); avatar.add(visor);
    const neck=new THREE.Mesh(new THREE.CylinderGeometry(.14,.16,.2,12),skin); neck.position.y=2.12; avatar.add(neck);
    const vest=new THREE.Mesh(new THREE.BoxGeometry(.83,.66,.53),armor); vest.position.set(0,1.55,-.015); vest.castShadow=true; avatar.add(vest);
    const chestMark=new THREE.Mesh(new THREE.BoxGeometry(.24,.12,.035),accent); chestMark.position.set(0,1.72,-.292); avatar.add(chestMark);
    const chestStrapMat=new THREE.MeshStandardMaterial({color:0x111f2b,roughness:.9});
    for(const side of [-1,1]){const strap=new THREE.Mesh(new THREE.BoxGeometry(.105,.62,.035),chestStrapMat);strap.position.set(side*.27,1.57,-.294);strap.rotation.z=side*-.23;avatar.add(strap)}
    const belt=new THREE.Mesh(new THREE.BoxGeometry(.9,.13,.56),dark); belt.position.y=1.14; avatar.add(belt);
    const buckle=new THREE.Mesh(new THREE.BoxGeometry(.18,.14,.045),accent);buckle.position.set(0,1.14,-.305);avatar.add(buckle);
    for(const side of [-1,1]){const pouch=new THREE.Mesh(new THREE.BoxGeometry(.2,.22,.18),armor);pouch.position.set(side*.36,1.13,-.22);avatar.add(pouch)}
    const armGeo=new THREE.CapsuleGeometry(.14,.62,4,8);
    const arms: THREE.Mesh[]=[]; const legs: THREE.Mesh[]=[]; const boots: THREE.Mesh[]=[]; const shoulders: THREE.Mesh[]=[];
    for(const side of [-1,1]){const arm=new THREE.Mesh(armGeo,suit);arm.position.set(side*.58,1.55,-.02);arm.rotation.z=side*-.15;avatar.add(arm);arms.push(arm);const forearm=new THREE.Mesh(new THREE.BoxGeometry(.27,.28,.31),armor);forearm.position.set(0,-.25,-.015);arm.add(forearm);const glove=new THREE.Mesh(new THREE.SphereGeometry(.145,10,8),dark);glove.position.set(0,-.47,-.015);arm.add(glove);const pad=new THREE.Mesh(new THREE.SphereGeometry(.23,12,10),armor);pad.position.set(side*.57,1.86,0);avatar.add(pad);shoulders.push(pad);const leg=new THREE.Mesh(new THREE.CapsuleGeometry(.18,.65,4,8),suit);leg.position.set(side*.22,.48,0);avatar.add(leg);legs.push(leg);const knee=new THREE.Mesh(new THREE.BoxGeometry(.31,.24,.12),armor);knee.position.set(0,-.12,-.16);leg.add(knee);const kneeMark=new THREE.Mesh(new THREE.BoxGeometry(.13,.045,.025),accent);kneeMark.position.set(0,-.12,-.23);leg.add(kneeMark);const boot=new THREE.Mesh(new THREE.BoxGeometry(.34,.2,.48),dark);boot.position.set(side*.22,.12,-.08);avatar.add(boot);boots.push(boot)}
    const pack=new THREE.Mesh(new THREE.BoxGeometry(.65,.75,.25),new THREE.MeshStandardMaterial({color:0x31516a}));pack.position.set(0,1.45,.48);avatar.add(pack);
    const packStripe=new THREE.Mesh(new THREE.BoxGeometry(.42,.09,.03),accent);packStripe.position.set(0,1.55,.615);avatar.add(packStripe);
    // Original fictional NOVARA Pulse training prop (visual-only game asset).
    const pulseTool=new THREE.Group();
    const pulseBody=new THREE.Mesh(new THREE.BoxGeometry(.19,.2,.62),new THREE.MeshStandardMaterial({color:0x26394b,metalness:.55,roughness:.38})); pulseBody.position.set(.43,1.43,-.43); pulseTool.add(pulseBody);
    const pulseTop=new THREE.Mesh(new THREE.BoxGeometry(.12,.07,.34),accent); pulseTop.position.set(.43,1.56,-.48); pulseTool.add(pulseTop);
    const pulseBarrel=new THREE.Mesh(new THREE.CylinderGeometry(.055,.07,.28,10),dark); pulseBarrel.rotation.x=Math.PI/2; pulseBarrel.position.set(.43,1.43,-.86); pulseTool.add(pulseBarrel);
    const pulseGrip=new THREE.Mesh(new THREE.BoxGeometry(.13,.25,.15),dark); pulseGrip.position.set(.43,1.25,-.27); pulseTool.add(pulseGrip);
    const pulseGlow=new THREE.Mesh(new THREE.SphereGeometry(.095,10,8),new THREE.MeshBasicMaterial({color:0x49d8ff,transparent:true,opacity:0})); pulseGlow.position.set(.43,1.43,-1.02); pulseTool.add(pulseGlow);
    avatar.add(pulseTool);
    scene.add(avatar);
    // Training range: clearly marked, non-player practice targets.
    const targets: THREE.Group[]=[]; const targetPlates: THREE.Mesh[]=[]; const targetBaseX:number[]=[];
    // Original floating drone dummies for safe target-practice rounds.
    const practiceDrones: THREE.Mesh[]=[];
    // Friendly holographic bot dummies: moving practice targets, not network players.
    const trainingBots: THREE.Group[]=[]; const botHitParts: THREE.Mesh[]=[];
    for(let i=0;i<3;i++){
      const bot=new THREE.Group();
      const botMat=new THREE.MeshStandardMaterial({color:0x244b68,metalness:.35,roughness:.45,emissive:0x06334b});
      const glowMat=new THREE.MeshStandardMaterial({color:0x52dfff,emissive:0x159bc4,emissiveIntensity:.8,metalness:.25});
      const body=new THREE.Mesh(new THREE.CapsuleGeometry(.42,.72,4,8),botMat); body.position.y=1.12; body.castShadow=true; bot.add(body); botHitParts.push(body);
      const headBot=new THREE.Mesh(new THREE.SphereGeometry(.27,14,12),glowMat); headBot.position.y=1.88; headBot.castShadow=true; bot.add(headBot); botHitParts.push(headBot);
      const chest=new THREE.Mesh(new THREE.BoxGeometry(.56,.18,.08),glowMat); chest.position.set(0,1.3,-.37); bot.add(chest);
      const ring=new THREE.Mesh(new THREE.TorusGeometry(.62,.045,6,24),new THREE.MeshBasicMaterial({color:0x49dfff,transparent:true,opacity:.8})); ring.rotation.x=Math.PI/2; ring.position.y=.08; bot.add(ring);
      bot.position.set((i-1)*9,0,-39-i*3); scene.add(bot); trainingBots.push(bot);
    }
    for(let i=0;i<2;i++){
      const drone=new THREE.Mesh(new THREE.IcosahedronGeometry(.72,1),new THREE.MeshStandardMaterial({color:0x263e55,metalness:.65,roughness:.3,emissive:0x062b45}));
      drone.position.set(i===0?-7:7,3.1,-30); drone.castShadow=true; scene.add(drone);
      const core=new THREE.Mesh(new THREE.SphereGeometry(.22,12,10),new THREE.MeshBasicMaterial({color:0x42d9ff})); core.position.set(0,0,-.62); drone.add(core);
      practiceDrones.push(drone);
    }
    for(let i=0;i<3;i++){
      const target=new THREE.Group(); const x=(i-1)*8;
      const post=new THREE.Mesh(new THREE.CylinderGeometry(.12,.16,2.2,8),new THREE.MeshStandardMaterial({color:0x59432d}));post.position.y=1.1;target.add(post);
      const plate=new THREE.Mesh(new THREE.CylinderGeometry(.72,.72,.16,16),new THREE.MeshStandardMaterial({color:0xd7e1e8,metalness:.25,roughness:.55}));plate.rotation.x=Math.PI/2;plate.position.set(0,2.1,0);target.add(plate);
      const center=new THREE.Mesh(new THREE.CircleGeometry(.25,16),new THREE.MeshBasicMaterial({color:0x36c9ff}));center.position.set(0,2.1,.09);target.add(center);
      const base=new THREE.Mesh(new THREE.TorusGeometry(1.05,.06,6,32),new THREE.MeshBasicMaterial({color:0x35c9ff,transparent:true,opacity:.75}));base.rotation.x=Math.PI/2;base.position.y=.08;target.add(base);
      target.position.set(x,0,-19);scene.add(target);targets.push(target);targetPlates.push(plate);targetBaseX.push(x);
    }
    camera.position.set(0,5,10);
    const keys=new Set<string>();
    const keyDown=(e:KeyboardEvent)=>{keys.add(e.key.toLowerCase()); if([' ','arrowup','arrowdown','arrowleft','arrowright'].includes(e.key.toLowerCase()))e.preventDefault()};
    const keyUp=(e:KeyboardEvent)=>keys.delete(e.key.toLowerCase());
    window.addEventListener('keydown',keyDown);window.addEventListener('keyup',keyUp);
    const clearInputs=()=>{keys.clear();input.current.x=0;input.current.y=0;input.current.jump=false;input.current.crouch=false;input.current.fire=false;input.current.aim=false;input.current.reload=false;input.current.yaw=0;joyOrigin.current=null;lookOrigin.current=null;reloadTimer=0;wasReloadPressed=false;setStickOffset({x:0,y:0});setJumping(false);setCrouching(false);setAiming(false);setReloading(false)};
    window.addEventListener('blur',clearInputs);
    let raf=0, loopRunning=true, disposed=false, vertical=0, verticalVelocity=0, yaw=0, fireCooldown=0, wasJumpPressed=false, landingPulse=0, staminaValue=100, staminaUiTimer=0, headingUiTimer=0, ammoValue=12, reloadTimer=0, wasReloadPressed=false;
    const transientTimers=new Set<number>();
    const scheduleTransient=(callback:()=>void,delay:number)=>{const timer=window.setTimeout(()=>{transientTimers.delete(timer);if(!disposed)callback()},delay);transientTimers.add(timer)};
    const clock=new THREE.Clock();
    const tick=()=>{
      if(!loopRunning||disposed||document.hidden)return;
      raf=requestAnimationFrame(tick); const dt=Math.min(clock.getDelta(),.04); const v=input.current;
      const forward=(keys.has('w')||keys.has('arrowup')?-1:0)+(keys.has('s')||keys.has('arrowdown')?1:0)+v.y;
      const strafe=(keys.has('d')||keys.has('arrowright')?1:0)-(keys.has('a')||keys.has('arrowleft')?1:0)+v.x;
      yaw += v.yaw; v.yaw=0;
      headingUiTimer+=dt; if(headingUiTimer>=.2){headingUiTimer=0;const degrees=(((-yaw*180/Math.PI)%360)+360)%360;setHeading(['N','NE','E','SE','S','SW','W','NW'][Math.round(degrees/45)%8]);}
      if(keys.has('a')&&!keys.has('w')&&!keys.has('s')) yaw += 0;
      const moving=Math.abs(forward)+Math.abs(strafe)>0.03;
      const low=keys.has('c')||v.crouch;
      const sprinting=keys.has('shift')&&!low&&moving&&staminaValue>1;
      if(sprinting) staminaValue=Math.max(0,staminaValue-dt*23); else staminaValue=Math.min(100,staminaValue+dt*14);
      staminaUiTimer+=dt; if(staminaUiTimer>.12){staminaUiTimer=0;setStamina(Math.round(staminaValue))}
      const speed=(sprinting?10:low?3.1:6.2)*dt;
      const direction=new THREE.Vector3(strafe,0,forward).normalize().applyAxisAngle(new THREE.Vector3(0,1,0),yaw);
      if(moving){
        const nextX=THREE.MathUtils.clamp(avatar.position.x+direction.x*speed,-105,105);
        const nextZ=THREE.MathUtils.clamp(avatar.position.z+direction.z*speed,-105,105);
        const playerRadius=0.72;
        const isBlocked=(x:number,z:number)=>colliders.some(c=>Math.hypot(x-c.x,z-c.z)<c.radius+playerRadius);
        // Resolve X and Z separately so the operator can slide along walls.
        if(!isBlocked(nextX,avatar.position.z)) avatar.position.x=nextX;
        if(!isBlocked(avatar.position.x,nextZ)) avatar.position.z=nextZ;
      }
      avatar.rotation.y=yaw;
      avatar.position.x=THREE.MathUtils.clamp(avatar.position.x,-105,105);avatar.position.z=THREE.MathUtils.clamp(avatar.position.z,-105,105);
      const wantsJump=keys.has(' ')||v.jump;
      const wantsReload=keys.has('r')||v.reload;
      if(wantsReload&&!wasReloadPressed&&ammoValue<12&&reloadTimer<=0){reloadTimer=1.15;setReloading(true)}
      wasReloadPressed=wantsReload;
      if(reloadTimer>0){reloadTimer=Math.max(0,reloadTimer-dt);if(reloadTimer===0){ammoValue=12;setAmmo(12);setReloading(false)}}
      if(wantsJump && !wasJumpPressed && vertical<=0.001) verticalVelocity=7.5;
      wasJumpPressed=wantsJump;
      const previousVertical=vertical;
      verticalVelocity-=19*dt; vertical=Math.max(0,vertical+verticalVelocity*dt);
      if(previousVertical>0 && vertical===0){landingPulse=1;setJumping(false)}
      verticalVelocity=vertical===0?0:verticalVelocity;
      landingPulse=Math.max(0,landingPulse-dt*3.5);
      avatar.position.y=vertical;
      torso.scale.y=low ? 0.68 : 1; head.position.y=low?1.98:2.35;
      const airborne=vertical>0.06;
      const stride=moving?Math.sin(clock.elapsedTime*(keys.has('shift')?13:8))*.48:0;
      const jumpPose=airborne?Math.min(vertical/1.1,1):0;
      legs[0].rotation.x=THREE.MathUtils.damp(legs[0].rotation.x,airborne?-.72+jumpPose*.08:stride,12,dt);
      legs[1].rotation.x=THREE.MathUtils.damp(legs[1].rotation.x,airborne?-.72+jumpPose*.08:-stride,12,dt);
      // Coordinated upper-body motion keeps the operator animation readable on mobile.
      const armSwing=sprinting?stride*.82:stride*.62;
      arms[0].rotation.x=THREE.MathUtils.damp(arms[0].rotation.x,airborne?-.9:(reloadTimer>0?-.25:(v.aim?-.78:-armSwing)),12,dt);
      arms[1].rotation.x=THREE.MathUtils.damp(arms[1].rotation.x,airborne?-.9:(reloadTimer>0?-.95:(v.aim?-.55:armSwing)),12,dt);
      shoulders[0].rotation.x=THREE.MathUtils.damp(shoulders[0].rotation.x,airborne?-.18:(v.aim?-.2:-armSwing*.22),10,dt);
      shoulders[1].rotation.x=THREE.MathUtils.damp(shoulders[1].rotation.x,airborne?-.18:(v.aim?-.2:armSwing*.22),10,dt);
      pulseTool.visible=!low; pulseTool.rotation.x=THREE.MathUtils.damp(pulseTool.rotation.x,v.aim?-.035:0,10,dt);
      pulseGlow.material.opacity=(v.fire||keys.has('f'))?.85:0; pulseGlow.scale.setScalar(v.fire||keys.has('f')?1.25:1);
      const bodyBob=moving?Math.abs(Math.sin(clock.elapsedTime*(keys.has('shift')?13:8)))*.055:Math.sin(clock.elapsedTime*2)*.012;
      torso.position.y=1.45+bodyBob+landingPulse*.09; torso.rotation.x=THREE.MathUtils.damp(torso.rotation.x,sprinting?.12:(low?.08:0),8,dt); torso.scale.y=(low?.68:1)*(1-landingPulse*.08); vest.position.y=1.55+bodyBob+landingPulse*.09; helmet.position.y=2.43+bodyBob; head.position.y=(low?1.98:2.35)+bodyBob+landingPulse*.06; shoulders.forEach((pad,index)=>{pad.position.y=1.86+bodyBob;pad.rotation.z=(index===0?1:-1)*stride*.12});
      boots.forEach((boot,index)=>{boot.rotation.x=legs[index].rotation.x*.55;});
      arms.forEach((arm,index)=>{arm.position.y=low?1.22:1.55;arm.rotation.z=(index===0?-.15:.15)+(low?(index===0?-.3:.3):0)});
      targets.forEach((target,index)=>{target.rotation.y=Math.sin(clock.elapsedTime*.45+index)*.06;target.position.x=targetBaseX[index]+Math.sin(clock.elapsedTime*.75+index*1.7)*1.6});
      practiceDrones.forEach((drone,index)=>{drone.position.x=(index===0?-7:7)+Math.sin(clock.elapsedTime*(.7+index*.18)+index)*4.2;drone.position.y=3.1+Math.sin(clock.elapsedTime*1.4+index)*.65;drone.rotation.y+=dt*1.2;drone.rotation.z=Math.sin(clock.elapsedTime+index)*.18});
      trainingBots.forEach((bot,index)=>{const phase=clock.elapsedTime*.48+index*2.1;bot.position.x=(index-1)*9+Math.sin(phase)*3.4;bot.position.z=-39-index*3+Math.cos(phase*.7)*1.8;bot.rotation.y=Math.sin(phase+Math.PI/2)*.45;});
      fireCooldown=Math.max(0,fireCooldown-dt);
      if((v.fire||keys.has('f'))&&fireCooldown===0&&ammoValue>0&&reloadTimer<=0){fireCooldown=.22;ammoValue=Math.max(0,ammoValue-1);setAmmo(ammoValue);const ray=new THREE.Raycaster();ray.setFromCamera(new THREE.Vector2(0,0),camera);const hits=ray.intersectObjects([...targetPlates,...practiceDrones,...botHitParts],false);if(hits.length&&hits[0].distance<58){const hitObject=hits[0].object as THREE.Mesh;setScore(n=>n+(practiceDrones.includes(hitObject)?20:botHitParts.includes(hitObject)?30:10));setHitFlash(true);scheduleTransient(()=>setHitFlash(false),140);const plate=hits[0].object as THREE.Mesh;const old=plate.material as THREE.MeshStandardMaterial;old.emissive.setHex(0x22ccff);old.emissiveIntensity=1.8;scheduleTransient(()=>{old.emissive.setHex(0x000000);old.emissiveIntensity=0},180)}}
      const focus=new THREE.Vector3(avatar.position.x,1.45+vertical,avatar.position.z);
      const cameraHeight=low?2.55:3.5;
      const desired=new THREE.Vector3(avatar.position.x+Math.sin(yaw)*7,cameraHeight+vertical,avatar.position.z+Math.cos(yaw)*7);
      // Pull the camera forward when scenery blocks the normal follow position.
      const cameraRay=new THREE.Raycaster(focus,desired.clone().sub(focus).normalize(),0.25,desired.distanceTo(focus));
      const cameraHits=cameraRay.intersectObjects(cameraBlockers,false);
      if(cameraHits.length) desired.copy(cameraRay.ray.at(Math.max(1.8,cameraHits[0].distance-0.55),new THREE.Vector3()));
      const targetFov=v.aim?48:(sprinting?72:65);
      camera.fov=THREE.MathUtils.damp(camera.fov,targetFov,8,dt);camera.updateProjectionMatrix();
      camera.position.lerp(desired,1-Math.exp(-8*dt));
      const lookDistance=v.aim?22:10;
      camera.lookAt(avatar.position.x-Math.sin(yaw)*lookDistance,(low?1.12:1.45)+vertical,avatar.position.z-Math.cos(yaw)*lookDistance);
      renderer.render(scene,camera);
    };
    const handleVisibility=()=>{
      clearInputs();
      if(document.hidden){loopRunning=false;cancelAnimationFrame(raf);raf=0;}
      else if(!disposed&&!loopRunning){clock.getDelta();loopRunning=true;raf=requestAnimationFrame(tick);}
    };
    document.addEventListener('visibilitychange',handleVisibility);
    tick();
    const resize=()=>{if(!host.current)return;camera.aspect=el.clientWidth/Math.max(1,el.clientHeight);camera.updateProjectionMatrix();renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,window.innerWidth<800?1.2:1.5));renderer.setSize(el.clientWidth,el.clientHeight)};
    const resizeObserver=typeof ResizeObserver!=='undefined'?new ResizeObserver(resize):null;
    resizeObserver?.observe(el);
    window.addEventListener('resize',resize);
    const syncFullscreen=()=>setFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange',syncFullscreen);
    const orient=()=>setLandscapeTip(window.innerWidth<window.innerHeight);
    orient();window.addEventListener('resize',orient);
    return()=>{disposed=true;loopRunning=false;cancelAnimationFrame(raf);raf=0;transientTimers.forEach(timer=>window.clearTimeout(timer));transientTimers.clear();window.removeEventListener('keydown',keyDown);window.removeEventListener('keyup',keyUp);window.removeEventListener('blur',clearInputs);document.removeEventListener('visibilitychange',handleVisibility);document.removeEventListener('fullscreenchange',syncFullscreen);window.removeEventListener('resize',resize);window.removeEventListener('resize',orient);resizeObserver?.disconnect();renderer.dispose();el.replaceChildren();scene.traverse(o=>{if(o instanceof THREE.Mesh){o.geometry.dispose();const m=o.material;if(Array.isArray(m))m.forEach(x=>x.dispose());else m.dispose()}})};
  },[]);

  const updateStick=(e:PointerEvent<HTMLButtonElement>)=>{if(!joyOrigin.current)return;const dx=e.clientX-joyOrigin.current.x,dy=e.clientY-joyOrigin.current.y;input.current.x=THREE.MathUtils.clamp(dx/48,-1,1);input.current.y=THREE.MathUtils.clamp(dy/48,-1,1);setStickOffset({x:THREE.MathUtils.clamp(dx,-30,30),y:THREE.MathUtils.clamp(dy,-30,30)})};
  const setAim=(value:boolean)=>{input.current.aim=value;setAiming(value)};
  return <div className="game" onContextMenu={e=>e.preventDefault()}>
    <div ref={host} className="scene" onPointerDown={e=>{if(e.pointerType==='mouse'||e.clientX>window.innerWidth*.45){e.currentTarget.setPointerCapture(e.pointerId);lookOrigin.current={x:e.clientX,y:e.clientY}}}} onPointerMove={e=>{if(lookOrigin.current){input.current.yaw+=(e.clientX-lookOrigin.current.x)*.004;lookOrigin.current={x:e.clientX,y:e.clientY}}}} onPointerUp={()=>{lookOrigin.current=null}} onPointerCancel={()=>{lookOrigin.current=null}} />
    <div className="matchTop"><span>● SAFE ZONE</span><span>{mode} · {team}</span><span>HEADING&nbsp; {heading}</span><span>TRAINING SESSION</span><span>SCORE&nbsp; {score}</span><span>TARGETS&nbsp; 8</span><span>BOTS&nbsp; 3</span><span>DRONES&nbsp; 2</span><button onClick={()=>{const root=document.querySelector('.game');if(!document.fullscreenElement&&root instanceof HTMLElement){root.requestFullscreen?.().then(()=>setFullscreen(true)).catch(()=>setLandscapeTip(true));}else{document.exitFullscreen?.().then(()=>setFullscreen(false)).catch(()=>setFullscreen(false));}}}>{fullscreen?'WINDOWED':'FULLSCREEN'}</button><button onClick={onExit}>EXIT</button></div>
    <div className={hitFlash?'crosshair hit':'crosshair'}>＋</div><div className="ammoPanel">PULSE CHARGE <b>{ammo}/12</b>{reloading&&<small> · RECHARGING</small>}</div><div className="trainingScore">TRAINING SCORE <b>{score}</b><small> · PLATE +10 / DRONE +20 / BOT +30</small><div className="staminaTrack"><span style={{width:`${stamina}%`}}/></div><small>STAMINA {stamina}%</small></div><div className="matchRight"><span><Shield size={16}/> ARMOR 100</span><span><Zap size={16}/> HP 200</span></div>
    {landscapeTip&&<div className="rotateTip"><RotateCw size={18}/> Better experience in landscape mode</div>}
    <div className="mobileControls">
      <div className="joystickArea"><button className="joystick" onPointerDown={e=>{e.currentTarget.setPointerCapture(e.pointerId);joyOrigin.current={x:e.clientX,y:e.clientY};}} onPointerMove={updateStick} onPointerUp={()=>{joyOrigin.current=null;input.current.x=0;input.current.y=0;setStickOffset({x:0,y:0})}} onPointerCancel={()=>{joyOrigin.current=null;input.current.x=0;input.current.y=0;setStickOffset({x:0,y:0})}}><span style={{transform:`translate(${stickOffset.x}px,${stickOffset.y}px)`}}/></button><small>MOVE</small></div>
      <div className="actionButtons"><button onPointerDown={e=>{e.currentTarget.setPointerCapture(e.pointerId);input.current.jump=true;setJumping(true)}} onPointerUp={()=>{input.current.jump=false;setJumping(false)}} onPointerCancel={()=>{input.current.jump=false;setJumping(false)}} className={jumping?'pressed':''}>JUMP</button><button onPointerDown={e=>{e.currentTarget.setPointerCapture(e.pointerId);input.current.crouch=true;setCrouching(true)}} onPointerUp={()=>{input.current.crouch=false;setCrouching(false)}} onPointerCancel={()=>{input.current.crouch=false;setCrouching(false)}} className={crouching?'pressed':''}>CROUCH</button><button onPointerDown={e=>{e.currentTarget.setPointerCapture(e.pointerId);input.current.fire=true}} onPointerUp={()=>{input.current.fire=false}} onPointerCancel={()=>{input.current.fire=false}} className="fire">PULSE</button><button onClick={()=>{input.current.reload=true;window.setTimeout(()=>{input.current.reload=false},80)}} className={reloading?'pressed':''}>RELOAD</button><button className={aiming?'pressed':'aim'} onPointerDown={e=>{e.currentTarget.setPointerCapture(e.pointerId);setAim(true)}} onPointerUp={()=>setAim(false)} onPointerCancel={()=>setAim(false)}><Crosshair size={18}/> AIM</button></div>
    </div>
    <div className="desktopHint">WASD / ARROWS · MOVE &nbsp; SHIFT · SPRINT &nbsp; SPACE · JUMP &nbsp; C · CROUCH &nbsp; RIGHT SIDE DRAG · CAMERA &nbsp; HOLD AIM · ZOOM &nbsp; F / HOLD PULSE · R RELOAD · PRACTICE TARGETS</div>
  </div>;
}

export default function App(){
  const [screen,setScreen]=useState('lobby');const [mode,setMode]=useState('SURVIVAL BATTLE');const [team,setTeam]=useState('SOLO');const [active,setActive]=useState(false);const [notice,setNotice]=useState('Welcome to NOVARA BATTLE INDIA');
  // Persist the local demo wallet and cosmetic loadout between visits on this device.
  const [gold,setGold]=useState(()=>{try{return Number(localStorage.getItem('novara-demo-gold'))||1200}catch{return 1200}});const [ruby]=useState(80);const [owned,setOwned]=useState<string[]>(()=>{try{const saved=JSON.parse(localStorage.getItem('novara-demo-owned')||'null');return Array.isArray(saved)&&saved.includes('NOVA STANDARD')?saved:['NOVA STANDARD']}catch{return ['NOVA STANDARD']}});const [equipped,setEquipped]=useState(()=>{try{return localStorage.getItem('novara-demo-equipped')||'NOVA STANDARD'}catch{return 'NOVA STANDARD'}});
  useEffect(()=>{try{localStorage.setItem('novara-demo-gold',String(gold));localStorage.setItem('novara-demo-owned',JSON.stringify(owned));localStorage.setItem('novara-demo-equipped',equipped)}catch{/* Storage may be unavailable in private browsing. */}},[gold,owned,equipped]);
  const cosmetics=[{name:'NOVA STANDARD',cost:0,detail:'Default operator outfit'},{name:'AZURE STRIKE',cost:350,detail:'Blue tactical colourway'},{name:'EMBER GUARD',cost:500,detail:'Warm red-orange colourway'}];
  const buyOrEquip=(name:string,cost:number)=>{if(owned.includes(name)){setEquipped(name);setNotice(`${name} equipped`);return;}if(gold<cost){setNotice('Not enough demo Gold');return;}setGold(v=>v-cost);setOwned(v=>[...v,name]);setEquipped(name);setNotice(`${name} unlocked and equipped · Demo only`);};
  const menu=[['OPERATORS',User],['MAP',MapIcon],['STORE',ShoppingBag],['INVENTORY',Package],['RANK',Trophy],['SOCIAL HUB',Users],['ROOM',Settings]] as const;
  const start=()=>{setActive(true);setNotice(`${mode} · Local training prototype started`)};
  return <main className="app"><header><div className="brand"><img src="/assets/novara_emblem_1797837513049.jpg"/><div><b>NOVARA <i>BATTLE INDIA</i></b><small>YOUR BATTLE. YOUR LEGACY.</small></div></div><div className="wallet"><span>🟡 {gold.toLocaleString('en-IN')}</span><span>💎 {ruby}</span></div></header>
    {active?<Scene mode={mode} team={team} onExit={()=>setActive(false)}/>:<>
      <section className="hero"><img className="backdrop" src="/assets/novara_hero_bg_1797837455437.jpg"/><div className="heroShade"/><div className="heroText"><span className="eyebrow">INDIA · BATTLE ROYALE EXPERIENCE</span><h1>ENTER THE<br/><em>BATTLEFIELD</em></h1><p>Choose a mode and practise in the NOVARA training arena.</p><button className="primary" onClick={start}><Play fill="currentColor"/> START TRAINING</button></div><div className="season">SEASON 01 <b>THE FIRST STRIKE</b></div></section>
      <section className="modeRow"><div><label>GAME MODE</label><div className="choices">{['SURVIVAL BATTLE','CLASH ARENA','DUEL ZONE','TRAINING'].map(m=><button key={m} className={mode===m?'chosen':''} onClick={()=>setMode(m)}>{m}</button>)}</div></div><div><label>TEAM</label><div className="choices">{['SOLO','DUO','SQUAD'].map(t=><button key={t} className={team===t?'chosen':''} onClick={()=>setTeam(t)}>{t}</button>)}</div></div><button className="quickStart" onClick={start}><Play size={18}/> PLAY TRAINING</button></section>
      <section className="tiles"><div className="tile mapTile" onClick={()=>setScreen('MAP')}><img src="/assets/novara_map_poster_1797837453429.jpg"/><b>BATTLE MAP</b><small>Explore the arena</small></div><div className="tile" onClick={()=>setScreen('OPERATORS')}><div className="tileIcon">◈</div><b>OPERATORS</b><small>Choose your fighter</small></div><div className="tile" onClick={()=>setScreen('STORE')}><img src="/assets/novara_store_bundle_1797837453978.jpg"/><b>SUPPLY STORE</b><small>Gear up for battle</small></div><div className="tile" onClick={()=>setScreen('SOCIAL HUB')}><div className="tileIcon">♧</div><b>SOCIAL HUB</b><small>Friends & squad</small></div></section>
      <nav>{menu.map(([name,Icon])=><button key={name} className={screen===name?'selected':''} onClick={()=>setScreen(name)}><Icon size={18}/>{name}</button>)}</nav>
      {screen!=='lobby'&&<div className="drawer"><button className="back" onClick={()=>setScreen('lobby')}><ChevronLeft/> BACK TO LOBBY</button><h2>{screen}</h2>{screen==='INVENTORY'?<><p>YOUR LOADOUT · LOCAL DEMO INVENTORY</p><div className="infoGrid">{cosmetics.filter(item=>owned.includes(item.name)).map(item=><div key={item.name}><b>{item.name}</b><small>{item.detail}</small><button className="inventoryAction" onClick={()=>{setEquipped(item.name);setNotice(`${item.name} equipped`);}}>{equipped===item.name?'EQUIPPED':'EQUIP'}</button></div>)}</div><p>Equipped: {equipped}. Inventory is saved on this device; online account sync is not connected.</p></>:screen==='MAP'?<><p>NOVARA ISLAND · BATTLE MAP</p><img className="drawerArt" src="/assets/novara_map_poster_1797837453429.jpg"/><p>Training arena is playable now. Full battle-map exploration and online matches are planned for later builds.</p></>:screen==='OPERATORS'?<><p>OPERATOR SELECTION · NOVA SCOUT</p><div className="infoGrid"><div><b>NOVA SCOUT</b><small>Balanced starter operator · Prototype</small></div><div><b>ABILITY</b><small>Operator abilities are not connected yet.</small></div></div></>:screen==='STORE'?<><img className="drawerArt" src="/assets/novara_store_bundle_1797837453978.jpg"/><p>SUPPLY STORE · GOLD {gold.toLocaleString('en-IN')} · RUBY {ruby}</p><p>Cosmetic unlocks use demo Gold only. No real-money purchases or payments are enabled.</p><div className="infoGrid">{cosmetics.map(item=><div key={item.name}><b>{item.name}</b><small>{item.detail} · {item.cost===0?'FREE':`${item.cost} GOLD`}</small><button className="inventoryAction" onClick={()=>buyOrEquip(item.name,item.cost)}>{owned.includes(item.name)?(equipped===item.name?'EQUIPPED':'EQUIP'):'UNLOCK'}</button></div>)}</div></>:screen==='SOCIAL HUB'?<><p>FRIENDS LIST · SQUAD INVITES</p><div className="infoGrid"><div><b>FRIENDS</b><small>Your friends list will appear here.</small></div><div><b>SQUAD</b><small>Invite and team services need an online backend.</small></div></div><p>Online multiplayer is not connected in this prototype.</p></>:screen==='ROOM'?<><p>ROOM · CUSTOM MATCH</p><div className="infoGrid"><div><b>CREATE ROOM</b><small>Custom room creation is planned.</small></div><div><b>JOIN ROOM</b><small>Room codes are not active yet.</small></div></div></>:screen==='RANK'?<p>RANKING · Leaderboards will be available after online player accounts and match services are added.</p>:<p>Settings are prototype-only.</p>}</div>}
    </>}
    <footer><span>{notice}</span><span>BUILD 1.5.1 · TRAINING PROTOTYPE</span></footer>
  </main>;
}
