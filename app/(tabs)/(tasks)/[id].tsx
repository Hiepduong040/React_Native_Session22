// app/(tabs)/(tasks)/[id].tsx
import { useLocalSearchParams } from "expo-router";
import React from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { useQuery } from "@tanstack/react-query";
import { getAllTasks, getTaskById } from "@/apis/taskApi";
import { Task, TaskStatus } from "@/types";

export default function TaskDetailScreen() {
  const { id } = useLocalSearchParams();

  const { data: taskDetail } = useQuery({
    queryFn: async () => {
      const response = await getTaskById(+id);
      return response.data;
    },
    queryKey: ["task"],
  });

  if (!taskDetail) {
    return (
      <View style={styles.container}>
        <Text style={styles.errorText}>Không tìm thấy công việc.</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.title}>{taskDetail.name}</Text>

        <View style={styles.detailItem}>
          <Text style={styles.label}>Trạng thái:</Text>
          <Text
            style={[
              styles.value,
              {
                color:
                  taskDetail.status === TaskStatus.COMPLETED
                    ? "green"
                    : "orange",
              },
            ]}
          >
            {taskDetail.status}
          </Text>
        </View>

        <View style={styles.detailItem}>
          <Text style={styles.label}>Độ ưu tiên:</Text>
          <Text style={styles.value}>{taskDetail.priority}</Text>
        </View>

        <View style={styles.descriptionContainer}>
          <Text style={styles.label}>Mô tả:</Text>
          <Text style={styles.descriptionText}>{taskDetail.description}</Text>
        </View>
      </ScrollView>
    </View>
  );
}
// ... (Styles cho màn Chi tiết)
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
  },
  content: {
    padding: 20,
  },
  title: {
    fontSize: 26,
    fontWeight: "bold",
    marginBottom: 20,
    color: "#111",
  },
  detailItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
  },
  label: {
    fontSize: 16,
    color: "#555",
    fontWeight: "500",
  },
  value: {
    fontSize: 16,
    fontWeight: "600",
  },
  descriptionContainer: {
    marginTop: 20,
  },
  descriptionText: {
    fontSize: 15,
    color: "#333",
    lineHeight: 22,
    marginTop: 8,
  },
  errorText: {
    textAlign: "center",
    marginTop: 50,
    fontSize: 18,
    color: "red",
  },
});
