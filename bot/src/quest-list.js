// The game's quests as the wiki lists them (https://dragonwilds.runescape.wiki/w/List_of_quests,
// by the wiki's editors, CC BY-NC-SA 3.0 - this list is under that licence, not MIT):
// primary and secondary, by region, with where each one starts. Refreshed daily
// from the wiki by loadQuestList(); the copy below is used until then, or if
// the wiki can't be reached. The wiki's list doesn't say where a quest starts
// or which secondary quests are tutorials: that comes from the copy below.

import { logger } from './log.js';

const log = logger('quest-list');
const PAGE = 'https://dragonwilds.runescape.wiki/api.php?action=parse&page=List_of_quests&prop=wikitext&format=json&formatversion=2';

// [title, primary?, tutorial?, region, where to start] - the wiki's list on 2026-12-09 (game 1.1),
// with where each quest starts from its article.
const BUILT_IN = [
    ['First Steps', true, true, 'Temple Woods', 'Automatically started with new character.'],
    ['Getting Started', true, true, 'Temple Woods', 'Speak to Doric just outside of the temple.'],
    ['Ratcatcher', true, true, 'Temple Woods', 'Speak to Vannaka near the old windmill.'],
    ['Rune Mysteries', true, true, 'Temple Woods', 'Speak to Zanik on the path leading to Bramblemead Valley.'],
    ['Dragon Slayer', true, false, 'Brynmoor/Ghornfell', 'Speak to the Wise Old Man in Bramblemead Village.'],
    ['Withering Heights', true, false, 'Fellhollow', "Speak to the Wise Old Man near Ashien's Watch."],
    ['Black Knight Fortress', true, false, 'Dowdun Reach', 'Speak to Death in the Forgotten Temple.'],
    ["Icthlarin's Little Helper", true, false, 'Umbral Sands', 'Interact with the door to the Umbral Sands.'],
    ['Regicide', true, false, 'Scorned Wilderness', "Interact with the Dragon Gate north-west of Velgar's Rise."],
    ['Growing Pains', false, true, 'Brynmoor', 'Speak to the Wise Old Man in Bramblemead Village.'],
    ['Shrimp Catcher', false, true, 'Brynmoor', 'Speak to the Wise Old Man in Bramblemead Village.'],
    ['Know It In Your Bones', false, true, 'Brynmoor', 'Speak to the Wise Old Man in Bramblemead Village.'], // 1.1
    ["Saradomin's Grace", false, false, 'Brynmoor', 'Interact with the Saradomin statue in Brynmoor.'], // 1.1
    ['Restless Ghosts', false, false, 'Brynmoor', 'Interact with the crumbling well in Bramblemead Village.'],
    ['Goblin Diplomacy', false, false, 'Brynmoor', 'Speak to Zanik in Bramblemead Valley.'],
    ['Highlighting the Problem', false, false, 'Brynmoor', 'Interact with the statue of a wizard in the Runecrafting Guild in Bramblemead Valley.'],
    ['Granite Mauled', false, false, 'Ghornfell', 'Speak to Doric in the Fractured Plains.'],
    ['Heartstrings', false, false, 'Ghornfell', 'Interact with the memorial on top of the hill in the Fractured Plains.'],
    ['Dog Days', false, false, 'Ghornfell', 'Speak to Vannaka at the centre of the Stormtouched Highlands.'],
    ["Cook's Assistant", false, false, 'Ghornfell', 'Speak with Slopfinger at the southern border between Stormtouched Highlands and Fractured Plains.'],
    ['Animal Magnetism', false, false, 'Ghornfell', 'Speak to Manktongue at the southern border between Stormtouched Highlands and Fractured Plains.'],
    ['A Room With A Garou', false, false, 'Ghornfell', 'Speak to Caratacus in the Fractured Plains.'],
    ['A Melody Remembered', false, false, 'Ghornfell', 'Repair a broken music box found in a desk within the Stormtouched Highlands.'],
    ['The Great Body Robbery', false, false, 'Ghornfell', 'Speak to Doctor Fenkenstrain in the Bloodblight Swamp.'],
    ['Even More Restless Ghosts', false, false, 'Fellhollow', 'Speak to Zanik in Fellhollow.'],
    ['The Wild Hunt', false, false, 'Fellhollow', 'Speak to Vannaka in Bleaksfield Valley.'],
    ['Things That Go Boom In The Night', false, false, 'Fellhollow', 'Speak to Vannaka in Bleaksfield Valley.'],
    ['Seeking Salvation', false, false, 'Fellhollow', 'Speak to Doric east of the Lake of Lost Souls, inside a cave.'],
    ["Doric's Quest", false, false, 'Fellhollow', 'Speak to Doric east of the Lake of Lost Souls, inside a cave.'],
    ['Letters for the Dead', false, false, 'Fellhollow', 'Speak to Postie Pete in the Forgotten Temple.'],
    ['What Remains is Written', false, false, 'Fellhollow', 'Speak to Abraxus The Eternal in Coalridge Pass.'],
    ['Mirror Mirror', false, false, 'Fellhollow', 'Interact with the mirror west of the Guthix shrine near Emberwood.'],
    ['Restoring Balance', false, false, 'Fellhollow', 'Interact with the Guthix statue in Fellhollow.'], // 1.1
    ['Biohazard', false, false, 'Dowdun Reach', 'Attack and pick up the lootdrop of the corrupted raven in The Courtyard.'],
    ['Wanted!', false, false, 'Dowdun Reach', 'Speak to Vannaka in The Courtyard.'],
    ["What's Theirs is Mine!", false, false, 'Dowdun Reach', 'Speak to Doric next to the Dreaming Stone in The Nexus.'],
    ['True Devotee', false, false, 'Dowdun Reach', 'Interact with the Zamorak statue, about 110 m west of the Cathedral.'], // 1.1, from the game's files
    ['Contact!', false, false, 'Umbral Sands', 'Speak to Avisk Crystal in Dunes of Uzzer.'],
    ['Brink of Extinction', false, false, 'Umbral Sands', 'Speak to Zi at The Burning Spire, south of the Sinking Pyramid.'],
    ['Mapping The Sands I', false, false, 'Umbral Sands', 'Speak to Anamcara in Alcarrid Camp.'],
    ['Mapping The Sands II', false, false, 'Umbral Sands', 'Speak to Anamcara in Alcarrid Camp.'],
    ['A Reel Downer', false, false, 'Umbral Sands', 'Located in the Manafem Camp.'], // 1.0.2
    ['Roving Elves', false, false, 'Disgleiried', 'Speak to Ceridwen in Fynedfa.'], // 1.1
].map(([title, primary, tutorial, region, start]) => ({ title, primary, tutorial, region, start }));

let quests = BUILT_IN;

export const questList = () => quests;

const linkLabel = text => text.replace(/\[\[([^\]|]+)\|([^\]]+)\]\]/g, '$2').replace(/\[\[([^\]]+)\]\]/g, '$1');
const plain = text => linkLabel(String(text || '')).replace(/<[^>]+>/g, '').replace(/''+/g, '').replace(/\{\{[^}]*\}\}/g, '').replace(/\s+/g, ' ').trim();
// "Black Knight's Fortress" and "Black Knight Fortress", "Cook's Assistant" and
// "Cooks Assistant" (from the game's id) are the same quest: the wiki and the game
// don't always agree on a possessive, so a word's final s doesn't count.
export const questKey = title => String(title || '').toLowerCase().replace(/['’]/g, '')
    .split(/[^a-z0-9]+/).map(w => w.replace(/s$/, '')).join('');

// The two tables of the wiki's List of quests: primary quests, then secondary
// ones. Columns are found by their headings ("Quests", "Region/area",
// "Saga/Type"); a cell spanning several rows carries down.
export function parseQuestTables(wikitext) {
    const known = new Map(BUILT_IN.map(q => [questKey(q.title), q]));
    const out = [];
    String(wikitext || '').split(/^\{\|/m).slice(1, 3).forEach((table, t) => {
        const [head, ...rows] = table.split(/^\|\}/m)[0].split(/^\|-/m);
        const headers = head.split('\n').filter(l => l.startsWith('!')).flatMap(l => l.slice(1).split('!!')).map(h => plain(h).toLowerCase());
        const column = name => headers.findIndex(h => h.startsWith(name));
        const [quest, region, type] = [column('quest'), column('region'), column('saga')];
        if (quest < 0) return;
        const spans = [];
        for (const row of rows) {
            const raw = row.split('\n').slice(1).filter(l => l.startsWith('|')).flatMap(l => l.slice(1).split('||'));
            const cells = [];
            for (let c = 0, k = 0; c < headers.length; c++) {
                if (spans[c]?.left > 0) { cells[c] = spans[c].text; spans[c].left--; continue; }
                let cell = raw[k++];
                if (cell == null) break;
                const span = cell.match(/^\s*rowspan="?(\d+)"?\s*\|/i);
                if (span) {
                    cell = cell.slice(span[0].length);
                    spans[c] = { text: cell, left: Number(span[1]) - 1 };
                }
                cells[c] = cell;
            }
            const title = plain(cells[quest]);
            if (!title) continue;
            const before = known.get(questKey(title));
            out.push({
                title,
                primary: t === 0,
                tutorial: (type >= 0 && /tutorial/i.test(cells[type] || '')) || !!before?.tutorial,
                region: region >= 0 ? plain(cells[region]) : before?.region || '',
                start: before?.start || '',
            });
        }
    });
    return out;
}

const HEADERS = { 'User-Agent': 'RSDWServerAPI-bot (Discord bot for a Dragonwilds server)' };

// The list links some quests through a redirect ("True Deveotee" for True
// Devotee): their article's title is the name the game uses.
async function articleTitles(list) {
    const titles = [...new Set(list.map(q => q.title))];
    const renamed = new Map();
    for (let i = 0; i < titles.length; i += 50) {
        const url = `https://dragonwilds.runescape.wiki/api.php?action=query&redirects=1&format=json&formatversion=2&titles=${encodeURIComponent(titles.slice(i, i + 50).join('|'))}`;
        const res = await fetch(url, { headers: HEADERS, signal: AbortSignal.timeout(10000) });
        for (const r of (await res.json()).query?.redirects || []) renamed.set(r.from, r.to);
    }
    return list.map(q => (renamed.has(q.title) ? { ...q, title: renamed.get(q.title) } : q));
}

export async function loadQuestList() {
    try {
        const res = await fetch(PAGE, { headers: HEADERS, signal: AbortSignal.timeout(10000) });
        let parsed = parseQuestTables((await res.json()).parse?.wikitext);
        // A page that parses to much less than before was probably reworked: keep what we had.
        if (parsed.length >= Math.min(20, quests.length * 0.7)) {
            parsed = await articleTitles(parsed).catch(() => parsed);
            if (parsed.length !== quests.length) log.info(`quest list from the wiki: ${parsed.length} quests`);
            quests = parsed;
        } else {
            log.warn(`the wiki's quest list parsed to ${parsed.length} quests - keeping the ${quests.length} known`);
        }
    } catch (err) {
        log.debug(`quest list unavailable: ${err.message}`);
    }
}
