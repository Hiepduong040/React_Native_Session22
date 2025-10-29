import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
} from "react-native";
import { Picker } from "@react-native-picker/picker";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { getTaskById, updateTask } from "@/apis/taskApi";
import { Task, TaskPriority } from "@/types";

const EditTaskScreen = () => {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const queryClient = useQueryClient();

  const [form, setForm] = useState<Task>({
    id: 0,
    name: "",
    description: "",
    priority: TaskPriority.LOW,
  });

  const { data: editingTask } = useQuery({
    queryKey: ["editingTask", id],
    queryFn: async () => {
      const res = await getTaskById(+id);
      return res.data;
    },
    enabled: !!id,
  });

  useEffect(() => {
    if (editingTask) {
      setForm(editingTask);
    }
  }, [editingTask]);

  const { mutate: updateTaskMutation, isPending } = useMutation({
    mutationFn: (data: Task) => updateTask(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["tasks"] });
      Alert.alert("Thành công", "Cập nhật công việc thành công!");
      router.back();
    },
    onError: () => {
      Alert.alert("Lỗi", "Không thể cập nhật công việc!");
    },
  });

  const handleChange = (field: keyof Task, value: any) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleUpdateTask = () => {
    updateTaskMutation(form);
  };

  return (
    <View style={styles.container}>
      <View style={styles.form}>
        <Text style={styles.label}>Tên công việc</Text>
        <TextInput
          style={styles.input}
          placeholder="Nhập tên công việc"
          value={form.name}
          onChangeText={(text) => handleChange("name", text)}
        />

        <Text style={styles.label}>Mô tả</Text>
        <TextInput
          style={[styles.input, styles.textArea]}
          placeholder="Nhập mô tả công việc"
          multiline
          value={form.description}
          numberOfLines={4}
          onChangeText={(text) => handleChange("description", text)}
        />

        <Text style={styles.label}>Độ ưu tiên</Text>
        <View style={styles.pickerContainer}>
          <Picker
            selectedValue={form.priority}
            onValueChange={(value) => handleChange("priority", value)}
          >
            <Picker.Item label="Thấp" value={TaskPriority.LOW} />
            <Picker.Item label="Trung bình" value={TaskPriority.MEDIUM} />
            <Picker.Item label="Cao" value={TaskPriority.HIGH} />
          </Picker>
        </View>

        <TouchableOpacity
          style={styles.button}
          onPress={handleUpdateTask}
          disabled={isPending}
        >
          <Text style={styles.buttonText}>
            {isPending ? "Đang cập nhật..." : "Cập nhật"}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

export default EditTaskScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
    paddingHorizontal: 16,
  },
  form: {
    flex: 1,
  },
  label: {
    fontSize: 16,
    marginTop: 12,
    marginBottom: 4,
  },
  input: {
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 6,
    padding: 10,
  },
  textArea: {
    height: 100,
    textAlignVertical: "top",
  },
  pickerContainer: {
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 6,
  },
  button: {
    backgroundColor: "#2196F3",
    paddingVertical: 14,
    borderRadius: 6,
    marginTop: 24,
    alignItems: "center",
  },
  buttonText: {
    color: "#fff",
    fontWeight: "bold",
    fontSize: 16,
  },
});
