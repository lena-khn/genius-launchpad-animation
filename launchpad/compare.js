const fs=require('fs'); const {character}=require('./rig');
const orig=fs.readFileSync('../src-kit/Astronaut-Apple.svg','utf8').replace(/^<svg[^>]*>/,'').replace(/<\/svg>\s*$/,'');
const svg=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1270 900" width="1270" height="900"><rect width="1270" height="900" fill="#fff"/>
<g transform="translate(-555 0)">${orig}</g>
<g transform="translate(80 0)">${character()}</g>
<g transform="translate(-555 0)" opacity="0.5">${orig}</g></svg>`;
fs.writeFileSync('compare.svg',svg);
