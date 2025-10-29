import { Ionicons } from "@expo/vector-icons";
import { useNavigation, useRouter } from "expo-router";
import React, { useLayoutEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Button,
  FlatList,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

import { SafeAreaView } from "react-native-safe-area-context";
import TaskListItem from "../../../components/TaskListItem";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { deleteTask, getAllTasks, updateStatus } from "@/apis/taskApi";
import { Task, TaskStatus } from "@/types";

export default function TaskListScreen() {
  const navigation = useNavigation();
  const router = useRouter();
  const queryClient = useQueryClient();
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedTaskId, setSelectedTaskId] = useState<number>(0);

  const {
    data: tasks,
    isLoading,
    isError,
  } = useQuery({
    queryKey: ["tasks"],
    queryFn: async () => {
      const response = await getAllTasks();
      return response.data;
    },
  });

  const { mutate: deleteTaskMutation } = useMutation({
    mutationFn: () => deleteTask(selectedTaskId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["tasks"] });
      Alert.alert("Thành công", "Xóa công việc thành công!");
    },
    onError: () => {
      Alert.alert("Lỗi", "Không thể xóa công việc!");
    },
  });

  const { mutate: updateStatusMutation } = useMutation({
    mutationFn: ({ id, status }: { id: number; status: TaskStatus }) =>
      updateStatus(id, status),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["tasks"] });
      Alert.alert("Thành công", "Cập nhật trạng thái công việc thành công!");
    },
    onError: () => {
      Alert.alert("Lỗi", "Không thể cập nhật trạng thái công việc!");
    },
  });

  useLayoutEffect(() => {
    navigation.setOptions({
      headerRight: () => (
        <TouchableOpacity onPress={() => router.push("/(tabs)/(tasks)/add")}>
          <Ionicons
            name="add-circle"
            size={30}
            color="#007AFF"
            style={{ marginRight: 15 }}
          />
        </TouchableOpacity>
      ),
    });
  }, [navigation, router]);

  const handleToggleStatus = (id: number) => {
    const task = tasks?.find((task: Task) => task.id === id);
    if (!task) return;

    const newStatus =
      task.status === TaskStatus.COMPLETED
        ? TaskStatus.PENDING
        : TaskStatus.COMPLETED;

    updateStatusMutation({ id, status: newStatus });
  };

  const openDeleteModal = (id: number) => {
    setSelectedTaskId(id);
    setModalVisible(true);
  };

  const handleDeleteTask = () => {
    deleteTaskMutation();
    setModalVisible(false);
  };

  if (isLoading) {
    return <ActivityIndicator size="large" style={{ flex: 1 }} />;
  }

  if (isError) {
    return <Text>Đã có lỗi xảy ra khi tải dữ liệu.</Text>;
  }
  return (
    <SafeAreaView style={styles.container}>
      <FlatList
        data={tasks}
        renderItem={({ item }) => (
          <TaskListItem
            task={item}
            onToggleStatus={handleToggleStatus}
            onDelete={openDeleteModal}
          />
        )}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ paddingBottom: 20 }}
        ListEmptyComponent={<Text style={styles.empty}>Danh sách trống!</Text>}
      />

      {/* Modal xác nhận xóa */}
      {modalVisible && (
        <Modal animationType="slide" transparent={true}>
          <View style={styles.modalContainer}>
            <View style={styles.modalView}>
              <Text style={styles.modalText}>
                Bạn có chắc chắn muốn xóa công việc này?
              </Text>
              <View style={styles.modalButtons}>
                <Button title="Hủy" onPress={() => setModalVisible(false)} />
                <Pressable
                  style={styles.deleteButton}
                  onPress={handleDeleteTask}
                >
                  <Text style={styles.deleteButtonText}>Xóa</Text>
                </Pressable>
              </View>
            </View>
          </View>
        </Modal>
      )}
    </SafeAreaView>
  );
}

// ... (Styles cho màn hình List và Modal)
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f4f4f8",
  },
  modalContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(0,0,0,0.5)",
  },
  modalView: {
    margin: 20,
    backgroundColor: "white",
    borderRadius: 20,
    padding: 35,
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
  },
  modalText: {
    marginBottom: 20,
    textAlign: "center",
    fontSize: 16,
  },
  modalButtons: {
    flexDirection: "row",
    justifyContent: "space-around",
    width: "100%",
  },
  deleteButton: {
    backgroundColor: "red",
    borderRadius: 5,
    paddingVertical: 10,
    paddingHorizontal: 20,
    elevation: 2,
    marginLeft: 15,
  },
  deleteButtonText: {
    color: "white",
    fontWeight: "bold",
    textAlign: "center",
  },
  empty: {
    textAlign: "center",
  },
});
