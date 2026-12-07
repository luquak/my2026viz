export function getDiscordData(rows) {
    return rows.filter((row) => {
        const source = row.record?.Standard_Source ?? row.Standard_Source;
        return source === "Discord";
    });
}

export function getSteamData(rows) {
    return rows.filter((row) => {
        const source = row.record?.Standard_Source ?? row.Standard_Source;
        return source === "Steam";
    });
}

export function getMapsData(rows) {
    return rows.filter((row) => {
        const source = row.record?.Standard_Source ?? row.Standard_Source;
        return source === "Maps";
    });
}

export function getCalendarData(rows) {
    return rows.filter((row) => {
        const source = row.record?.Standard_Source ?? row.Standard_Source;
        return source === "Calendar";
    });
}