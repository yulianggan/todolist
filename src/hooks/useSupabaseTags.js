import { useState, useEffect, useCallback, useRef } from "react";
import { supabase, isSupabaseConfigured } from "../lib/supabase";
import { DEFAULT_TAGS } from "../components/TaskInput";

export function useSupabaseTags() {
  const [tags, setTags] = useState(DEFAULT_TAGS);
  const [loading, setLoading] = useState(true);
  const hasFetched = useRef(false);

  const fetchTags = useCallback(async () => {
    if (!isSupabaseConfigured()) {
      const stored = localStorage.getItem("todolist-tags");
      setTags(stored ? JSON.parse(stored) : DEFAULT_TAGS);
      setLoading(false);
      return;
    }

    try {
      const { data, error: fetchError } = await supabase
        .from("tags")
        .select("*")
        .order("created_at", { ascending: true });

      if (fetchError) throw fetchError;

      if (data.length === 0) {
        const { data: insertedTags, error: insertError } = await supabase
          .from("tags")
          .insert(
            DEFAULT_TAGS.map((tag) => ({
              id: tag.id,
              name: tag.name,
              color: tag.color,
            })),
          )
          .select();

        if (insertError) throw insertError;
        setTags(insertedTags || DEFAULT_TAGS);
        localStorage.setItem(
          "todolist-tags",
          JSON.stringify(insertedTags || DEFAULT_TAGS),
        );
      } else {
        setTags(data);
        localStorage.setItem("todolist-tags", JSON.stringify(data));
      }
    } catch (err) {
      console.error("Error fetching tags:", err);
      const stored = localStorage.getItem("todolist-tags");
      setTags(stored ? JSON.parse(stored) : DEFAULT_TAGS);
    } finally {
      setLoading(false);
    }
  }, []);

  const updateTags = useCallback(async (newTags) => {
    setTags(newTags);
    localStorage.setItem("todolist-tags", JSON.stringify(newTags));

    if (!isSupabaseConfigured()) return;

    try {
      await supabase.from("tags").delete().neq("id", "");

      const { error: insertError } = await supabase.from("tags").insert(
        newTags.map((tag) => ({
          id: tag.id,
          name: tag.name,
          color: tag.color,
        })),
      );

      if (insertError) throw insertError;
    } catch (err) {
      console.error("Error updating tags:", err);
    }
  }, []);

  useEffect(() => {
    if (!hasFetched.current) {
      hasFetched.current = true;
      fetchTags();
    }
  }, [fetchTags]);

  useEffect(() => {
    if (!isSupabaseConfigured()) return;

    const channel = supabase
      .channel("tags-changes")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "tags" },
        () => {
          fetchTags();
        },
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [fetchTags]);

  return {
    tags,
    loading,
    updateTags,
    refetch: fetchTags,
  };
}
