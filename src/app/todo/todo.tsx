import { useCallback, useEffect, useState } from "react";
import { FlatList, Pressable, Text, TextInput, View } from "react-native";
import type { Todo } from "@/db/schema";
import { api } from "@/lib/api";

export default function Home() {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [title, setTitle] = useState("");

  const load = useCallback(async () => setTodos(await api.list()), []);
  useEffect(() => {
    load();
  }, [load]);

  const add = async () => {
    if (!title.trim()) return;
    const created = await api.create(title);
    setTodos((t) => [created, ...t]);
    setTitle("");
  };

  const toggle = async (todo: Todo) => {
    const updated = await api.toggle(todo.id, !todo.done);
    setTodos((t) => t.map((x) => (x.id === updated.id ? updated : x)));
  };

  const remove = async (id: number) => {
    await api.remove(id);
    setTodos((t) => t.filter((x) => x.id !== id));
  };

  return (
    <View style={{ flex: 1, padding: 16, paddingTop: 64 }}>
      <TextInput
        value={title}
        onChangeText={setTitle}
        onSubmitEditing={add}
        placeholder="New todo"
        style={{
          borderWidth: 1,
          borderRadius: 8,
          padding: 12,
          marginBottom: 12,
        }}
      />
      <FlatList
        data={todos}
        keyExtractor={(t) => String(t.id)}
        renderItem={({ item }) => (
          <View
            style={{
              flexDirection: "row",
              justifyContent: "space-between",
              paddingVertical: 8,
            }}
          >
            <Pressable onPress={() => toggle(item)}>
              <Text
                style={{
                  textDecorationLine: item.done ? "line-through" : "none",
                }}
              >
                {item.title}
              </Text>
            </Pressable>
            <Pressable onPress={() => remove(item.id)}>
              <Text>🗑</Text>
            </Pressable>
          </View>
        )}
      />
    </View>
  );
}
