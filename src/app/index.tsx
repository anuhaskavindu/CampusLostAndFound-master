import { Ionicons } from "@expo/vector-icons";
import React, { useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  addItem,
  deleteItem,
  ItemInput,
  ItemStatus,
  LostFoundItem,
  subscribeToItems,
  toggleItemStatus,
} from "../../services/itemService";

type FilterOption = "All" | ItemStatus;

export default function HomeScreen() {
  const [items, setItems] = useState<LostFoundItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterOption, setFilterOption] = useState<FilterOption>("All");
  const [title, setTitle] = useState("");
  const [location, setLocation] = useState("");
  const [contact, setContact] = useState("");
  const [status, setStatus] = useState<ItemStatus>("lost");

  useEffect(() => {
    const unsubscribe = subscribeToItems(
      (itemsList) => {
        setItems(itemsList);
        setLoading(false);
      },
      (error) => {
        console.error("Error fetching items:", error);
        Alert.alert("Error", "Failed to fetch items. Please try again later.");
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, []);

  const filteredItems = useMemo(() => {
    if (filterOption === "All") {
      return items;
    }
    return items.filter((item) => item.status === filterOption);
  }, [items, filterOption]);

  const handleAddItem = async () => {
    if (!title.trim() || !location.trim() || !contact.trim()) {
      Alert.alert("Validation Error", "Please fill in all fields.");
      return;
    }

    const newItem: ItemInput = {
      title: title.trim(),
      location: location.trim(),
      contact: contact.trim(),
      status,
    };

    try {
      await addItem(newItem);
      setTitle("");
      setLocation("");
      setContact("");
      setStatus("lost");
    } catch (error) {
      console.error("Error adding item:", error);
      Alert.alert("Error", "Failed to add item. Please try again later.");
    }
  };

  const handleToggleStatus = async (item: LostFoundItem) => {
    try {
      await toggleItemStatus(item.id, item.status);
    } catch (error) {
      console.error("Error toggling item status:", error);
      Alert.alert("Error", "Failed to update item status. Please try again later.");
    }
  };

  const handleDeleteItem = (item: LostFoundItem) => {
    Alert.alert(
      "Confirm Delete",
      `Are you sure you want to delete "${item.title}"?`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            try {
              await deleteItem(item.id);
            } catch (error) {
              console.error("Error deleting item:", error);
              Alert.alert("Error", "Failed to delete item. Please try again later.");
            }
          },
        },
      ]
    );
  };

  const renderItem = ({ item }: { item: LostFoundItem }) => (
    <View style={styles.itemCard}>
      <View style={styles.itemHeader}>
        <View style={styles.itemTitleContainer}>
          <View
            style={[
              styles.statusIndicator,
              item.status === "found" ? styles.foundIndicator : styles.lostIndicator,
            ]}
          />
          <Text style={styles.itemTitle}>{item.title}</Text>
        </View>
        <TouchableOpacity
          accessibilityLabel={`Delete ${item.title}`}
          onPress={() => handleDeleteItem(item)}
          style={styles.iconButton}
        >
          <Ionicons name="trash-outline" size={20} color="#dc2626" />
        </TouchableOpacity>
      </View>
      <View style={styles.itemDetail}>
        <Ionicons name="location-outline" size={16} color="#64748b" />
        <Text style={styles.itemDetailText}>{item.location}</Text>
      </View>
      <View style={styles.itemDetail}>
        <Ionicons name="person-outline" size={16} color="#64748b" />
        <Text style={styles.itemDetailText}>{item.contact}</Text>
      </View>
      <TouchableOpacity
        style={[
          styles.statusToggle,
          item.status === "found" ? styles.statusToggleLost : styles.statusToggleFound,
        ]}
        onPress={() => handleToggleStatus(item)}
      >
        <Text style={styles.statusToggleText}>
          Mark as {item.status === "lost" ? "Found" : "Lost"}
        </Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" />
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        style={styles.keyboardAvoidingView}
      >
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Campus Lost & Found</Text>
          <Text style={styles.headerSubtitle}>Help items find their way home</Text>
        </View>

        <View style={styles.inputContainer}>
          <TextInput
            style={styles.input}
            placeholder="Title"
            value={title}
            onChangeText={setTitle}
          />
          <TextInput
            style={styles.input}
            placeholder="Location"
            value={location}
            onChangeText={setLocation}
          />
          <TextInput
            style={styles.input}
            placeholder="Contact"
            value={contact}
            onChangeText={setContact}
          />
          <View style={styles.statusContainer}>
            <TouchableOpacity
              style={[
                styles.statusButton,
                status === "lost" && styles.selectedStatusButton,
              ]}
              onPress={() => setStatus("lost")}
            >
              <Text
                style={[
                  styles.statusButtonText,
                  status === "lost" && styles.selectedStatusButtonText,
                ]}
              >
                Lost
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[
                styles.statusButton,
                status === "found" && styles.selectedStatusButton,
              ]}
              onPress={() => setStatus("found")}
            >
              <Text
                style={[
                  styles.statusButtonText,
                  status === "found" && styles.selectedStatusButtonText,
                ]}
              >
                Found
              </Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.addButton} onPress={handleAddItem}>
              <Ionicons name="add" size={22} color="#ffffff" />
              <Text style={styles.addButtonText}>Add</Text>
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.filterContainer}>
          {(["All", "lost", "found"] as FilterOption[]).map((option) => (
            <TouchableOpacity
              key={option}
              style={[
                styles.filterButton,
                filterOption === option && styles.selectedFilterButton,
              ]}
              onPress={() => setFilterOption(option)}
            >
              <Text
                style={[
                  styles.filterButtonText,
                  filterOption === option && styles.selectedFilterButtonText,
                ]}
              >
                {option === "All" ? "All" : option === "lost" ? "Lost" : "Found"}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {loading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#2563eb" />
          </View>
        ) : (
          <FlatList
            data={filteredItems}
            keyExtractor={(item) => item.id}
            renderItem={renderItem}
            contentContainerStyle={[
              styles.listContent,
              filteredItems.length === 0 && styles.emptyListContent,
            ]}
            ListEmptyComponent={
              <View style={styles.emptyContainer}>
                <Ionicons name="cube-outline" size={48} color="#94a3b8" />
                <Text style={styles.emptyTitle}>No items yet</Text>
                <Text style={styles.emptyText}>Add a lost or found item to get started.</Text>
              </View>
            }
          />
        )}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f8fafc",
  },
  keyboardAvoidingView: {
    flex: 1,
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 16,
  },
  headerTitle: {
    fontSize: 26,
    fontWeight: "700",
    color: "#0f172a",
  },
  headerSubtitle: {
    marginTop: 4,
    fontSize: 14,
    color: "#64748b",
  },
  inputContainer: {
    marginHorizontal: 16,
    padding: 12,
    borderRadius: 16,
    backgroundColor: "#ffffff",
    borderWidth: 1,
    borderColor: "#e2e8f0",
  },
  input: {
    height: 44,
    marginBottom: 8,
    paddingHorizontal: 12,
    borderRadius: 10,
    backgroundColor: "#f8fafc",
    borderWidth: 1,
    borderColor: "#e2e8f0",
    color: "#0f172a",
  },
  statusContainer: {
    flexDirection: "row",
    alignItems: "center",
  },
  statusButton: {
    height: 40,
    marginRight: 8,
    paddingHorizontal: 14,
    justifyContent: "center",
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#cbd5e1",
  },
  selectedStatusButton: {
    backgroundColor: "#2563eb",
    borderColor: "#2563eb",
  },
  statusButtonText: {
    color: "#475569",
    fontWeight: "600",
  },
  selectedStatusButtonText: {
    color: "#ffffff",
  },
  addButton: {
    height: 40,
    marginLeft: "auto",
    paddingHorizontal: 14,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 10,
    backgroundColor: "#2563eb",
  },
  addButtonText: {
    marginLeft: 4,
    color: "#ffffff",
    fontWeight: "700",
  },
  filterContainer: {
    flexDirection: "row",
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  filterButton: {
    marginRight: 8,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 999,
    backgroundColor: "#e2e8f0",
  },
  selectedFilterButton: {
    backgroundColor: "#0f172a",
  },
  filterButtonText: {
    color: "#475569",
    fontWeight: "600",
  },
  selectedFilterButtonText: {
    color: "#ffffff",
  },
  loadingContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  listContent: {
    paddingHorizontal: 16,
    paddingBottom: 24,
  },
  emptyListContent: {
    flexGrow: 1,
  },
  itemCard: {
    marginBottom: 12,
    padding: 14,
    borderRadius: 14,
    backgroundColor: "#ffffff",
    borderWidth: 1,
    borderColor: "#e2e8f0",
  },
  itemHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  itemTitleContainer: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
  },
  statusIndicator: {
    width: 10,
    height: 10,
    marginRight: 8,
    borderRadius: 5,
  },
  lostIndicator: {
    backgroundColor: "#ef4444",
  },
  foundIndicator: {
    backgroundColor: "#22c55e",
  },
  itemTitle: {
    flex: 1,
    fontSize: 17,
    fontWeight: "700",
    color: "#0f172a",
  },
  iconButton: {
    width: 36,
    height: 36,
    alignItems: "center",
    justifyContent: "center",
  },
  itemDetail: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 8,
  },
  itemDetailText: {
    marginLeft: 6,
    color: "#475569",
  },
  statusToggle: {
    height: 38,
    marginTop: 12,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 9,
  },
  statusToggleLost: {
    backgroundColor: "#fee2e2",
  },
  statusToggleFound: {
    backgroundColor: "#dcfce7",
  },
  statusToggleText: {
    color: "#334155",
    fontWeight: "700",
  },
  emptyContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  emptyTitle: {
    marginTop: 10,
    fontSize: 18,
    fontWeight: "700",
    color: "#334155",
  },
  emptyText: {
    marginTop: 4,
    color: "#64748b",
  },
});
