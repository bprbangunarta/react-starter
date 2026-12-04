/**
 * Reference code for an error a visitor can read out to support: ERR-YYYYMMDD-HHMMSS-XXXX. The time is enough to find the event
 * in the logs, the last four characters tell two errors in the same second apart. It is not a secret and not unique forever.
 */
export function createReference(now: Date = new Date()): string {
    const pad = (value: number) => String(value).padStart(2, '0');
    const date = `${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(now.getDate())}`;
    const time = `${pad(now.getHours())}${pad(now.getMinutes())}${pad(now.getSeconds())}`;
    const random = Math.random().toString(36).slice(2, 6).toUpperCase().padEnd(4, '0');

    return `ERR-${date}-${time}-${random}`;
}
