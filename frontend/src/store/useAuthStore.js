import { create } from "zustand";
import { axiosInstance } from "../lib/axios";
import { io } from "socket.io-client";

const BASE_URL = import.meta.env.MODE === "development" ? "http://localhost:3000" : "/";

export const useAuthStore = create((set, get) => ({
  authUser: null,
  isCheckingAuth: true,
  onlineUsers: [],
  socket: null,

  checkAuth: async () => {
    set({ isCheckingAuth: true });

    // A new user may not be in the database until the Clerk webhook runs, so retry on 404
    for (let attempt = 1; attempt <= 5; attempt++) {
      try {
        const res = await axiosInstance.get("/auth/check");
        set({ authUser: res.data });
        get().connectSocket(res.data);
        break;
      } catch (error) {
        if (error.response?.status === 404 && attempt < 5) {
          await new Promise((resolve) => setTimeout(resolve, 1000));
          continue;
        }

        console.error("Error in checkAuth:", error);
        set({ authUser: null });
        break;
      }
    }

    set({ isCheckingAuth: false });
  },

  clearAuth: () => {
    set({ authUser: null, isCheckingAuth: false, onlineUsers: [] });
    get().disconnectSocket();
  },

  connectSocket: (user) => {
    // Check for any existing socket, even one that is still connecting
    if (!user || get().socket) return;

    const socket = io(BASE_URL, { query: { userId: user._id } });

    set({ socket });

    socket.on("getOnlineUsers", (userIds) => {
      set({ onlineUsers: userIds });
    });
  },

  disconnectSocket: () => {
    get().socket?.disconnect();
    set({ socket: null });
  },
}));