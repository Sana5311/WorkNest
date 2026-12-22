import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { io } from "socket.io-client";
import toast from "react-hot-toast";
import api from "../services/api";
import { useAuth } from "./AuthContext";

const NotificationContext = createContext(null);
export function NotificationProvider({ children }) {
    const { user } = useAuth();
    const [unread, setUnread] = useState(0);
    const [revision, setRevision] = useState(0);
    const refresh = useCallback(async () => {
        if (!user) return;
        try { setUnread((await api.get("/workspace/notifications")).data.unread); } catch { /* retry on reconnect */ }
    }, [user]);
    useEffect(() => {
        setUnread(0);
        if (!user) return;
        const token = localStorage.getItem("token");
        const origin = api.defaults.baseURL.replace(/\/api\/?$/, "");
        const socket = io(origin || undefined, { auth: { token } });
        const onNotification = notification => {
            setRevision(value => value + 1);
            void refresh();
            toast(notification.message, { icon: "🔔" });
        };
        socket.on("notification:new", onNotification);
        socket.on("connect", () => { void refresh(); setRevision(value => value + 1); });
        void refresh();
        const interval = setInterval(refresh, 60000);
        return () => { socket.disconnect(); clearInterval(interval); };
    }, [user, refresh]);
    return <NotificationContext.Provider value={{ unread, revision, refresh }}>{children}</NotificationContext.Provider>;
}
export const useNotifications = () => useContext(NotificationContext);
