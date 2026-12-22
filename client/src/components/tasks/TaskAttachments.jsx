import { useEffect, useState } from "react";
import { Paperclip, Download, Trash2 } from "lucide-react";
import toast from "react-hot-toast";
import api from "../../services/api";
import { useAuth } from "../../context/AuthContext";
export default function TaskAttachments({ taskId }) {
    const { user } = useAuth();
    const [files, setFiles] = useState([]);
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState("");
    const [version, setVersion] = useState(0);
    const path = `/tasks/${taskId}/attachments`;
    useEffect(() => {
        let live = true;
        api.get(path).then(res => { if (live) { setFiles(res.data.attachments); setError(""); } })
          .catch(() => live && setError("Unable to load attachments"));
        return () => { live = false; };
    }, [path, version]);
    async function upload(event) {
        const input = event.target;
        const file = input.files?.[0];
        if (!file) return;
        if (file.size > 5 * 1024 * 1024) { toast.error("Maximum file size is 5 MB"); input.value = ""; return; }
        setBusy(true);
        try {
            await api.post(path, file, { headers: { "Content-Type": "application/octet-stream", "X-File-Name": encodeURIComponent(file.name) } });
            toast.success("Attachment uploaded");
            setVersion(v => v + 1);
        } catch (err) { toast.error(err.response?.data?.message || "Upload failed"); }
        finally { input.value = ""; setBusy(false); }
    }
    async function download(file) {
        try {
            const res = await api.get(`${path}/${file._id}`, { responseType: "blob" });
            const url = URL.createObjectURL(res.data);
            const link = document.createElement("a");
            link.href = url; link.download = file.name; link.click();
            setTimeout(() => URL.revokeObjectURL(url), 1000);
        } catch { toast.error("Download failed"); }
    }
    async function remove(file) {
        if (!window.confirm(`Delete ${file.name}?`)) return;
        setBusy(true);
        try { await api.delete(`${path}/${file._id}`); setVersion(v => v + 1); toast.success("Attachment deleted"); }
        catch (err) { toast.error(err.response?.data?.message || "Delete failed"); }
        finally { setBusy(false); }
    }
    return <section className="border-t border-slate-200 pt-4 space-y-3">
        <h3 className="font-semibold flex items-center gap-2"><Paperclip size={18} /> Attachments ({files.length})</h3>
        <p className="text-xs text-slate-500">PDF, PNG, JPG or TXT · Maximum 5 MB each · Up to 10 files</p>
        <input type="file" accept=".pdf,.png,.jpg,.jpeg,.txt" disabled={busy || files.length >= 10} onChange={upload} aria-label="Upload task attachment" className="text-sm w-full file:mr-3 file:rounded-lg file:border-0 file:bg-indigo-100 file:px-3 file:py-2 file:text-indigo-700" />
        {error && <p className="text-red-700 text-sm">{error}</p>}
        {files.map(file => <div key={file._id} className="flex items-center gap-3 border rounded-lg p-3">
            <div className="min-w-0 flex-1"><p className="text-sm font-medium break-all">{file.name}</p><p className="text-xs text-slate-500">{Math.ceil(file.size / 1024)} KB · {file.uploadedBy?.name}</p></div>
            <button className="p-2 text-indigo-700" title="Download" aria-label={`Download ${file.name}`} onClick={() => download(file)}><Download size={18}/></button>
            {(user.role !== "developer" || String(user._id) === String(file.uploadedBy?._id)) && <button disabled={busy} className="p-2 text-red-600" title="Delete" aria-label={`Delete ${file.name}`} onClick={() => remove(file)}><Trash2 size={18}/></button>}
        </div>)}
    </section>;
}
