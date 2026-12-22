const MAX_SIZE = 5 * 1024 * 1024;
export function validateAttachment(encodedName, data) {
    const bad = message => { throw Object.assign(new Error(message), { statusCode: 400 }); };
    let name;
    try { name = decodeURIComponent(encodedName || ""); } catch { bad("Invalid filename"); }
    if (!name || name.length > 120 || !/^[\p{L}\p{N} ._()-]+$/u.test(name) || name.startsWith(".")) bad("Invalid filename");
    if (!Buffer.isBuffer(data) || !data.length || data.length > MAX_SIZE) bad("File must be between 1 byte and 5 MB");
    const ext = name.split(".").pop().toLowerCase();
    const png = data.subarray(0, 8).equals(Buffer.from([137,80,78,71,13,10,26,10]));
    const jpeg = data.length > 4 && data[0] === 255 && data[1] === 216 && data[2] === 255;
    const pdf = data.subarray(0, 5).toString() === "%PDF-";
    let mime;
    if (ext === "png" && png) mime = "image/png";
    else if (["jpg", "jpeg"].includes(ext) && jpeg) mime = "image/jpeg";
    else if (ext === "pdf" && pdf) mime = "application/pdf";
    else if (ext === "txt" && !data.includes(0)) {
        try { new TextDecoder("utf-8", { fatal: true }).decode(data); mime = "text/plain"; } catch { bad("Invalid UTF-8 text file"); }
    }
    if (!mime) bad("Only valid PDF, PNG, JPG and TXT files are allowed");
    return { name, mime, size: data.length };
}
