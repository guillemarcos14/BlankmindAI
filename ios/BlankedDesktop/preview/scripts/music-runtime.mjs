import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

const tracks = [
  ['beautiful-girls', 'Beautiful Girls (Summer Hit)', 'Sean Kingston'],
  ['in-da-club', 'In Da Club (Club Anthem)', '50 Cent'],
  ['numb', 'Numb (MTV Era)', 'Linkin Park'],
  ['without-me', 'Without Me (Rap Classic)', 'Eminem'],
  ['in-the-end', 'In the End (Hybrid Theory)', 'Linkin Park'],
  ['bad-romance', 'Bad Romance (The Fame Monster)', 'Lady Gaga'],
  ['dilemma', 'Dilemma (R&B Duet)', 'Nelly feat. Kelly Rowland'],
  ['poker-face', 'Poker Face (Dancefloor Hit)', 'Lady Gaga'],
  ['bring-me-to-life', 'Bring Me to Life (Goth Rock)', 'Evanescence feat. Paul McCoy'],
  ['californication', 'Californication (California Rock)', 'Red Hot Chili Peppers'],
];

export const musicModuleName = /^QAtval53VqC-rwWGpjB6AMbM4_LAckGW-QEWgOK_i5Y\.[\w-]+\.mjs$/;

function replaceOnce(source, old, updated) {
  const index = source.indexOf(old);
  if (index < 0 || source.indexOf(old, index + old.length) >= 0) {
    throw new Error('The original Music component has changed.');
  }
  return source.slice(0, index) + updated + source.slice(index + old.length);
}

export function updateMusicRuntime(source) {
  const reactModule = source.match(/from"(\.\/react\.[\w-]+\.mjs)"/)?.[1];
  if (!reactModule) throw new Error('The original Music React module was not found.');
  const setup = `
    const [blankedTrack, setBlankedTrack] = useBlankedMusicState(0);
    const [slug, title, artist] = blankedMusicTracks[blankedTrack];
    l = title;
    u = artist;
    ee = { src: "/personal/blanked-music-" + slug + ".jpg" };
    m = "/music/early-2000s/" + slug + ".mp3";
    const stepBlankedTrack = direction => setBlankedTrack(
      index => (index + direction + blankedMusicTracks.length) % blankedMusicTracks.length
    );
    let {baseVariant:`;

  source = replaceOnce(source, '...le}=qt(e),{baseVariant:', '...le}=qt(e);' + setup);
  source = replaceOnce(source, 'L=P(async(...e)=>{O(`stZUDqCHY`)}),fe=P(async(...e)=>{O(`XWmR0Qy5R`)}),V=P(async(...e)=>{O(`eywMuLeks`)})',
    'L=P(async()=>stepBlankedTrack(-1)),fe=P(async()=>stepBlankedTrack(1)),V=P(async()=>stepBlankedTrack(1))');
  source = replaceOnce(source, 'srcFile:m,srcType:`Upload`', 'srcFile:m,srcType:`Upload`,onEnd:()=>stepBlankedTrack(1)');
  source = replaceOnce(source, 'overflow:!1},gap:100,height:', 'overflow:!1},gap:16,height:');
  return `import{v as useBlankedMusicState}from"${reactModule}";\nconst blankedMusicTracks=${JSON.stringify(tracks)};\n${source}`;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  process.stdout.write(updateMusicRuntime(readFileSync(0, 'utf8')));
}
