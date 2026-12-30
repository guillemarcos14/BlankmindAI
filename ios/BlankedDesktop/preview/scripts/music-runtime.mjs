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
export const musicSlugs = tracks.map(([slug]) => slug);

function replaceOnce(source, old, updated) {
  const index = source.indexOf(old);
  if (index < 0 || source.indexOf(old, index + old.length) >= 0) {
    throw new Error('The original Music component has changed.');
  }
  return source.slice(0, index) + updated + source.slice(index + old.length);
}

export function updateMusicRuntime(source, availableSlugs) {
  const reactModule = source.match(/from"(\.\/react\.[\w-]+\.mjs)"/)?.[1];
  if (!reactModule) throw new Error('The original Music React module was not found.');
  const setup = `
    const [blankedTrack, setBlankedTrack] = useBlankedMusicState(0);
    const [slug, title, artist] = blankedMusicTracks[blankedTrack] ?? ["", "Music", ""];
    l = title;
    u = artist;
    ee = { src: slug ? "/personal/blanked-music-" + slug + ".jpg" : "/personal/blanked-app-icon.png" };
    m = slug ? "/music/early-2000s/" + slug + ".mp3" : undefined;
    const stepBlankedTrack = direction => {
      const count = blankedMusicTracks.length;
      if (count > 1) setBlankedTrack(index => (index + direction + count) % count);
    };
    let {baseVariant:`;

  source = replaceOnce(source, '...le}=qt(e),{baseVariant:', '...le}=qt(e);' + setup);
  source = replaceOnce(source, 'L=P(async(...e)=>{O(`stZUDqCHY`)}),fe=P(async(...e)=>{O(`XWmR0Qy5R`)}),V=P(async(...e)=>{O(`eywMuLeks`)})',
    'L=P(async()=>stepBlankedTrack(-1)),fe=P(async()=>stepBlankedTrack(1)),V=P(async()=>stepBlankedTrack(1))');
  source = replaceOnce(source, 'loop:!1,onPlayGlobalPauseOption:', 'loop:blankedMusicTracks.length===1,onPlayGlobalPauseOption:');
  source = replaceOnce(source, 'pauseOnExit:!1,playing:!0', 'pauseOnExit:!0,playing:!0');
  source = replaceOnce(source, 'srcFile:m,srcType:`Upload`,srcUrl:`https://assets.mixkit.co/music/preview/mixkit-tech-house-vibes-130.mp3`',
    'srcFile:m,srcType:`Upload`,onEnd:()=>stepBlankedTrack(1)');
  source = replaceOnce(source, 'volume:p,width:`100%`,...Z({eywMuLeks:{srcFile:ae,volume:ie},stZUDqCHY:{srcFile:b,volume:se}},x,T)})',
    'volume:p,width:`100%`},slug)');
  source = replaceOnce(source, 'layoutId:`a_ozlN6NR-container`,children:f(pe,',
    'layoutId:`a_ozlN6NR-container`,children:!m?f("p",{className:"blanked-music-status",role:"status",children:"No local tracks available."}):f(pe,');
  source = replaceOnce(source, 'overflow:!1},gap:100,height:', 'overflow:!1},gap:16,height:');
  const playlist = tracks.filter(([slug]) => availableSlugs.includes(slug));
  return `import{v as useBlankedMusicState}from"${reactModule}";\nconst blankedMusicTracks=${JSON.stringify(playlist)};\n${source}`;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  process.stdout.write(updateMusicRuntime(readFileSync(0, 'utf8'), process.argv.slice(2)));
}
