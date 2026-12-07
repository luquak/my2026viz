// Main genres, für Zuteilung zu Hauptkategorien via Farbe

const MUSIC_MAIN_GENRES = ['rock', 'alternative', 'pop', 'hip-hop', 'lo-fi', 'metal',
    'electronica', 'k-pop', 'soundtrack', 'classical'
];
const GAME_MAIN_GENRES =['singleplayer','multiplayer', "application"];

function parseGenres(row){
    // Wenn gar kein Wert da ist (z. B. bei Maps), sofort abbrechen
    const genreString = row.genres;
    if(!genreString) return null;

    // zerlegt einzelne entries und packt sie in eine Liste
    const list = genreString.toLowerCase().split(',').map((g) => g.trim()).filter(Boolean); //filter.(Boolean) löscht alle leeren Einträge (da false)
    if (list.length === 0) return null;

    const source = row.Standard_Source || '';
    if(source === 'Steam'){
        //Schauen ob ein Spiel-Haupt-Genre vorkommt
        const gameMatch = list.find((g) => GAME_MAIN_GENRES.includes(g));
        if(gameMatch){
            const sub = list.find((g) => g != gameMatch) || gameMatch;
            return {category: 'Gaming', main: gameMatch, sub};
        }
        return {category: 'Gaming', main: 'Gaming other', sub: list[0]};
    }

    if(source === 'Spotify'){
        // Schauen ob ein Musik-Haupt-Genre vorkommt
        const musicMatch = list.find((g) => MUSIC_MAIN_GENRES.includes(g));

        if(musicMatch){
            // zweites genre wird subgenre
            const sub = list.find((g) => g !== musicMatch) || musicMatch;
            return {category: 'Music', main: musicMatch, sub}; // sub ist basically sub: sub (gleicher name kürzbar)
        }

        return {category: 'Music', main: 'Music other', sub: list[0]};
    }
    
    return null;
}

function isValidRow(row){
    // Text aus csv in Nummer umwandeln
    const ms = Number(row.ms_played);

    if(isNaN(ms) || ms <= 0) return false;

    return true;
}

export function buildFrameMainGenres(rows){
    const map = new Map();

    for(const row of rows){
        if (!isValidRow(row)) continue;

        const parsed = parseGenres(row);
        if(!parsed) continue;

        const category = parsed.category;
        const main = parsed.main;
        const ms = Number(row.ms_played);

        if(!map.has(main)){
            map.set(main, {id: main,
            group: main, // wir setzen hier das main genre für farben. Hier doppelt, aber unten dann z.b. id: sub, group: main
            category: category,
            ms_played: 0
            });
        }

        map.get(main).ms_played += ms;
    }

    return Array.from(map.values()); // liste an Values in der Map in form [{ id: "rock", group: "rock", category: "music", ms_played: 540000 },...]
}

export function buildFrameSubGenres(rows){
    const map = new Map();

    for(const row of rows){
        if(!isValidRow(row)) continue;

        const parsed = parseGenres(row);
        if(!parsed) continue;

        const category = parsed.category;
        const main = parsed.main;
        const sub = parsed.sub;
        const ms = Number(row.ms_played);

        if(!map.has(sub)){
            map.set(sub, {
                id: sub,
                group: main,
                category,
                ms_played: 0
            });
        }
        map.get(sub).ms_played += ms;
    }

    return Array.from(map.values());
}

export function buildFrameArtists(rows){
    const map = new Map();

    for(const row of rows){
        if(!isValidRow(row)) continue;

        const parsed = parseGenres(row);
        if(!parsed) continue;

        const artist = row.artist_name;
        if(!artist) continue;

        const main = parsed.main;
        const category = parsed.category;
        const ms = Number(row.ms_played);

        if(!map.has(artist)){
            map.set(artist,
                {
                    id:artist,
                    group: main,
                    category: category,
                    ms_played: 0
                }
            );
        }

        map.get(artist).ms_played += ms;
    }

    return Array.from(map.values());
}

export function buildFrameTotalTime(rows){
    const map = new Map();

    for(const row of rows){
        if(!isValidRow(row)) continue;

        const parsed = parseGenres(row);
        if(!parsed) continue;

        const category = parsed.category;
        const ms = Number(row.ms_played);

        if(!map.has(category)){
            map.set(category, {
                id: category,
                category,
                ms_played: 0
            });
        }
        map.get(category).ms_played += ms;
    }
    return Array.from(map.values());
}

export function buildFrameGameTitle(rows){
    const map = new Map();

    for(const row of rows){
        if(!isValidRow(row)) continue;

        const parsed = parseGenres(row);
        if(!parsed) continue;

        if (parsed.category !== 'Gaming') continue;
        
        const category = parsed.category;
        const game = row.Standard_Details;
        const ms = Number(row.ms_played);

        if(!map.has(game)){
            map.set(game, {
                id: game,
                category,
                ms_played: 0
            });
        }
        map.get(game).ms_played += ms;
    }
    return Array.from(map.values());

}

export function buildFrameArtistsAndTitles(rows){
    const map = new Map();

    for(const row of rows){
        if(!isValidRow(row)) continue;

        const parsed = parseGenres(row);
        if(!parsed) continue;

        const category = parsed.category;
        const ms = Number(row.ms_played);

        if (category === 'Gaming'){
            const game = row.Standard_Details;
            if(!game) continue;

            const key = `game:${game}`;
            if(!map.has(key)){
                map.set(key, {
                    id: game,
                    group: parsed.main,
                    category,
                    ms_played: 0
                });
            }
            map.get(key).ms_played += ms;
        }
        if(category === 'Music'){
            const artist = row.artist_name;
            if(!artist) continue;

            const main = parsed.main;
            const key = `artist:${artist}`;

            if(!map.has(key)){
                map.set(key,
                    {
                        id:artist,
                        group: main,
                        category: category,
                        ms_played: 0
                    }
                );
            }
            map.get(key).ms_played += ms;
        }
    }

    return Array.from(map.values());
}