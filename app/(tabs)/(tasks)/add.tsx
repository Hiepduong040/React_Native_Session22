import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
} from "react-native";
import { Picker } from "@react-native-picker/picker";
import { Task, TaskPriority } from "@/types";
import { useMutation, useQuery } from "@tanstack/react-query";
import { addTask, getAllTasks } from "@/apis/taskApi";
import { useRouter } from "expo-router";

const AddTaskScreen = () => {
  const router = useRouter();
  const [inputValue, setInputValue] = useState<Task>({
    name: "",
    priority: "" as TaskPriority,
    description: "",
  });

  const [error, setError] = useState({
    name: "",
    priority: "",
  });

  const { data: tasks } = useQuery({
    queryKey: ["tasks"],
    queryFn: async () => {
      const response = await getAllTasks();
      return response.data;
    },
  });

  const { mutate: addMutation } = useMutation({
    mutationFn: addTask,
    mutationKey: ["addTask"],
    onSuccess: () => {
      Alert.alert("Thành công", "Thêm công việc thành công!");
      setInputValue({
        name: "",
        description: "",
        priority: "" as TaskPriority,
      });
      if (router.canGoBack()) {
        router.back();
      }
    },
    onError: () => {
      Alert.alert("Lỗi", "Không thể thêm công việc. Vui lòng thử lại!");
    },
  });

  const handleAddTask = () => {
    let isValid = true;

    const newError = {
      name: "",
      priority: "",
    };

    const existName = tasks.find((task: Task) => task.name === inputValue.name);

    if (!inputValue.name) {
      newError.name = "Tên công việc không được để trống!";
      isValid = false;
    } else if (existName) {
      newError.name = "Tên công việc đã tồn tại!";
      isValid = false;
    }

    if (!inputValue.priority) {
      newError.priority = "Vui lòng chọn độ ưu tiên!";
      isValid = false;
    }

    setError(newError);

    if (!isValid) return;
    console.log("📦 Gửi request:", inputValue);

    addMutation(inputValue);
  };

  const handleChange = (field: string, value: any) => {
    setInputValue({
      ...inputValue,
      [field]: value,
    });
  };

  return (
    <View style={styles.container}>
      <View style={styles.form}>
        <Text style={styles.label}>Tên công việc</Text>
        <TextInput
          style={styles.input}
          placeholder="Nhập tên công việc"
          value={inputValue.name}
          onChangeText={(text) => handleChange("name", text)}
        />
        {error.name && <Text style={styles.error}>{error.name}</Text>}

        <Text style={styles.label}>Mô tả</Text>
        <TextInput
          style={[styles.input, styles.textArea]}
          placeholder="Nhập mô tả công việc"
          multiline
          numberOfLines={4}
          value={inputValue.description}
          onChangeText={(text) => handleChange("description", text)}
        />

        <Text style={styles.label}>Độ ưu tiên</Text>
        <View style={styles.pickerContainer}>
          <Picker
            selectedValue={inputValue.priority}
            onValueChange={(text) => handleChange("priority", text)}
          >
            <Picker.Item label="Chọn độ ưu tiên" value="" />
            <Picker.Item label="Thấp" value={TaskPriority.LOW} />
            <Picker.Item label="Trung bình" value={TaskPriority.MEDIUM} />
            <Picker.Item label="Cao" value={TaskPriority.HIGH} />
          </Picker>
        </View>
        {error.priority && <Text style={styles.error}>{error.priority}</Text>}

        <TouchableOpacity style={styles.button} onPress={handleAddTask}>
          <Text style={styles.buttonText}>THÊM MỚI</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
    paddingHorizontal: 16,
  },
  header: {
    alignItems: "center",
    marginVertical: 10,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: "bold",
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
  bottomNav: {
    flexDirection: "row",
    justifyContent: "space-around",
    borderTopWidth: 1,
    borderTopColor: "#eee",
    paddingVertical: 10,
  },
  navItem: {
    fontSize: 14,
  },
  active: {
    color: "#2196F3",
    fontWeight: "bold",
  },
  inactive: {
    color: "#888",
  },
  error: {
    fontSize: 14,
    color: "red",
  },
});

export default AddTaskScreen;
