const fs=require('fs');const {character,POSES}=require('./rig');
const ks=['startled','crouch','lookUp','cheer'];
let s=`<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="520" viewBox="0 0 1600 520"><rect width="1600" height="520" fill="#fff"/>`;
ks.forEach((k,i)=>{s+=`<svg x="${i*400}" y="0" width="400" height="520" viewBox="620 380 480 620">${character(POSES[k])}</svg>`});
fs.writeFileSync('zoom.svg',s+'</svg>');
