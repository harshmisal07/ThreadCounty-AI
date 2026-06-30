import { supabase } from "./supabase";

export const reportApi = {
  async getAll(userId) {
    if (!userId) throw new Error("User ID is required");
    const { data, error } = await supabase
      .from("upload_history")
      .select("*")
      .eq("user_id", userId)
      .order("created_at", { ascending: false });
    if (error) throw error;
    return data;
  },

  async getById(id) {
    if (!id) throw new Error("Report ID is required");
    const { data, error } = await supabase
      .from("upload_history")
      .select("*")
      .eq("id", id)
      .single();
    if (error) throw error;
    return data;
  },

  async create(payload) {
    const { user_id, file_name, image_url, fabric_type, density, pattern, score, status } = payload;
    if (!user_id || !file_name || !image_url) throw new Error("Missing required fields");
    const { data, error } = await supabase
      .from("upload_history")
      .insert([{ user_id, file_name, image_url, fabric_type, density, pattern, score, status }])
      .select();
    if (error) throw error;
    return data[0];
  },

  async delete(id, userId) {
    if (!id || !userId) throw new Error("ID and User ID are required");
    const { error } = await supabase
      .from("upload_history")
      .delete()
      .eq("id", id)
      .eq("user_id", userId);
    if (error) throw error;
    return true;
  },
};

export const dashboardApi = {
  async getStats(userId) {
    if (!userId) throw new Error("User ID is required");
    const { data, error } = await supabase
      .from("upload_history")
      .select("*")
      .eq("user_id", userId);
    if (error) throw error;
    const uploads = data || [];
    const scores = uploads.filter((u) => u.score).map((u) => parseInt(u.score) || 0);
    const avgScore = scores.length
      ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length)
      : 0;
    return {
      totalUploads: uploads.length,
      recentUploads: uploads.slice(0, 5),
      avgScore,
      lastUpload: uploads[0]?.created_at || null,
    };
  },

  async getActivityTimeline(userId) {
    if (!userId) throw new Error("User ID is required");
    const { data, error } = await supabase
      .from("upload_history")
      .select("id, file_name, fabric_type, created_at, score")
      .eq("user_id", userId)
      .order("created_at", { ascending: false })
      .limit(10);
    if (error) throw error;
    return data || [];
  },
};

export const adminApi = {
  async getAllUploads() {
    const { data, error } = await supabase
      .from("upload_history")
      .select("*")
      .order("created_at", { ascending: false });
    if (error) throw error;
    return data || [];
  },

  async getPlatformStats() {
    const { data, error } = await supabase
      .from("upload_history")
      .select("user_id, score, created_at");
    if (error) throw error;
    const uploads = data || [];
    const uniqueUsers = new Set(uploads.map((u) => u.user_id)).size;
    const scores = uploads.filter((u) => u.score).map((u) => parseInt(u.score) || 0);
    const avgScore = scores.length
      ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length)
      : 0;
    return { totalUploads: uploads.length, uniqueUsers, avgScore };
  },

  async deleteUpload(id) {
    if (!id) throw new Error("ID is required");
    const { error } = await supabase.from("upload_history").delete().eq("id", id);
    if (error) throw error;
    return true;
  },
};

export const contactApi = {
  async submit({ name, email, subject, message }) {
    if (!name || !email || !message) throw new Error("Name, email, and message are required.");
    if (!email.includes("@")) throw new Error("Invalid email address.");
    console.log("[ContactAPI] New message from:", email, "Subject:", subject || "(none)");
    return { success: true, message: "Your message has been received." };
  },
};
